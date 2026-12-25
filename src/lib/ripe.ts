import { sha256Hex } from "./hmac";
import { ripeUrl } from "./resource";
import type {
  EndpointId,
  EndpointProof,
  RoaEntry,
  RoutingSnapshot,
  UpstreamHop,
} from "./types";

const FETCH_TIMEOUT_MS = 18_000;
const FETCH_ATTEMPTS = 4;

type RipeEnvelope = {
  status?: string;
  status_code?: number;
  data?: Record<string, unknown>;
  messages?: unknown;
};

export type FetchedEndpoint = {
  endpoint: EndpointId;
  url: string;
  fetchedAt: string;
  httpStatus: number;
  bodyText: string;
  json: RipeEnvelope;
  proof: EndpointProof;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchRipeOnce(
  endpoint: EndpointId,
  url: string,
): Promise<FetchedEndpoint> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": "Pathrivet/0.1",
      },
      cache: "no-store",
      signal: controller.signal,
    });
    const bodyText = await response.text();
    let json: RipeEnvelope;
    try {
      json = JSON.parse(bodyText) as RipeEnvelope;
    } catch {
      throw new Error(`RIPEstat returned non-JSON for ${endpoint}.`);
    }
    if (!response.ok || json.status === "error") {
      throw new Error(`RIPEstat ${endpoint} lookup failed.`);
    }
    const fetchedAt = new Date().toISOString();
    return {
      endpoint,
      url,
      fetchedAt,
      httpStatus: response.status,
      bodyText,
      json,
      proof: {
        endpoint,
        url,
        fetchedAt,
        httpStatus: response.status,
        responseSha256: sha256Hex(bodyText),
        mode: "preview",
        attestation: null,
        primusVerified: null,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRipe(
  endpoint: EndpointId,
  params: Record<string, string>,
): Promise<FetchedEndpoint> {
  const url = ripeUrl(endpoint, params);
  let lastError: unknown;
  for (let attempt = 0; attempt < FETCH_ATTEMPTS; attempt += 1) {
    try {
      return await fetchRipeOnce(endpoint, url);
    } catch (error) {
      lastError = error;
      if (attempt === FETCH_ATTEMPTS - 1) break;
      await sleep(500 * 2 ** attempt);
    }
  }
  if (lastError instanceof Error && lastError.name === "AbortError") {
    throw new Error(`RIPEstat ${endpoint} timed out.`);
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`RIPEstat ${endpoint} lookup failed.`);
}

export async function pingRipestat(): Promise<{
  reachable: boolean;
  latencyMs: number | null;
}> {
  const started = Date.now();
  try {
    await fetchRipe("network-info", { resource: "1.1.1.1" });
    return { reachable: true, latencyMs: Date.now() - started };
  } catch {
    return { reachable: false, latencyMs: null };
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

export function emptySnapshot(query: string): RoutingSnapshot {
  return {
    query,
    resolvedPrefix: null,
    originatingAsns: [],
    blockName: null,
    blockDescription: null,
    holder: null,
    announced: null,
    rpkiStatus: "unavailable",
    roas: [],
    visibilityV4Seeing: null,
    visibilityV4Total: null,
    visibilityV6Seeing: null,
    visibilityV6Total: null,
    firstSeen: null,
    lastSeen: null,
    firstSeenOrigin: null,
    lastSeenOrigin: null,
    routeObjects: [],
    observedUpstreams: [],
    asHolder: null,
    asAnnounced: null,
    regionalRegistry: null,
    asBlock: null,
  };
}

export function applyNetworkInfo(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data) return;
  const prefix = asString(data.prefix);
  if (prefix) snapshot.resolvedPrefix = prefix;
  if (Array.isArray(data.asns)) {
    snapshot.originatingAsns = data.asns
      .map((asn) => asString(asn))
      .filter((asn): asn is string => Boolean(asn));
  }
}

export function applyPrefixOverview(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data) return;
  const resource = asString(data.resource);
  if (resource) snapshot.resolvedPrefix = resource;
  snapshot.announced = asBoolean(data.announced);
  const block = asRecord(data.block);
  if (block) {
    snapshot.blockName = asString(block.name);
    snapshot.blockDescription = asString(block.desc);
  }
  if (Array.isArray(data.asns)) {
    const asns: string[] = [];
    for (const entry of data.asns) {
      const rec = asRecord(entry);
      const asn = rec ? asString(rec.asn) : asString(entry);
      if (asn) asns.push(asn);
      if (rec && !snapshot.holder) snapshot.holder = asString(rec.holder);
    }
    if (asns.length) snapshot.originatingAsns = asns;
  }
}

export function applyRpki(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data) return;
  const status = asString(data.status);
  if (status === "valid" || status === "invalid" || status === "unknown") {
    snapshot.rpkiStatus = status;
  } else {
    snapshot.rpkiStatus = "unknown";
  }
  const roas: RoaEntry[] = [];
  if (Array.isArray(data.validating_roas)) {
    for (const entry of data.validating_roas) {
      const rec = asRecord(entry);
      if (!rec) continue;
      roas.push({
        origin: asString(rec.origin) ?? "",
        prefix: asString(rec.prefix) ?? "",
        maxLength: asNumber(rec.max_length),
        validity: asString(rec.validity) ?? "unknown",
      });
    }
  }
  snapshot.roas = roas;
}

export function applyRoutingStatus(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data) return;
  const visibility = asRecord(data.visibility);
  const v4 = visibility ? asRecord(visibility.v4) : null;
  const v6 = visibility ? asRecord(visibility.v6) : null;
  snapshot.visibilityV4Seeing = v4 ? asNumber(v4.ris_peers_seeing) : null;
  snapshot.visibilityV4Total = v4 ? asNumber(v4.total_ris_peers) : null;
  snapshot.visibilityV6Seeing = v6 ? asNumber(v6.ris_peers_seeing) : null;
  snapshot.visibilityV6Total = v6 ? asNumber(v6.total_ris_peers) : null;
  const first = asRecord(data.first_seen);
  const last = asRecord(data.last_seen);
  snapshot.firstSeen = first ? asString(first.time) : null;
  snapshot.lastSeen = last ? asString(last.time) : null;
  snapshot.firstSeenOrigin = first ? asString(first.origin) : null;
  snapshot.lastSeenOrigin = last ? asString(last.origin) : null;
  const objects = new Set<string>();
  if (Array.isArray(data.origins)) {
    for (const origin of data.origins) {
      const rec = asRecord(origin);
      if (!rec || !Array.isArray(rec.route_objects)) continue;
      for (const item of rec.route_objects) {
        const name = asString(item);
        if (name) objects.add(name);
      }
    }
  }
  snapshot.routeObjects = [...objects];
}

export function applyLookingGlass(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data || !Array.isArray(data.rrcs)) return;
  const counts = new Map<string, number>();
  for (const rrc of data.rrcs) {
    const rec = asRecord(rrc);
    if (!rec || !Array.isArray(rec.peers)) continue;
    for (const peer of rec.peers) {
      const peerRec = asRecord(peer);
      const path = peerRec ? asString(peerRec.as_path) : null;
      if (!path) continue;
      const hops = path.trim().split(/\s+/);
      if (hops.length < 2) continue;
      const upstream = hops[hops.length - 2];
      if (!/^\d+$/.test(upstream)) continue;
      counts.set(upstream, (counts.get(upstream) ?? 0) + 1);
    }
  }
  const ranked: UpstreamHop[] = [...counts.entries()]
    .map(([asn, observations]) => ({ asn, observations }))
    .sort((a, b) => b.observations - a.observations)
    .slice(0, 8);
  snapshot.observedUpstreams = ranked;
}

export function applyAsOverview(
  snapshot: RoutingSnapshot,
  data: Record<string, unknown> | undefined,
): void {
  if (!data) return;
  snapshot.asHolder = asString(data.holder);
  snapshot.asAnnounced = asBoolean(data.announced);
  const block = asRecord(data.block);
  if (block) {
    snapshot.regionalRegistry = asString(block.desc);
    snapshot.asBlock = asString(block.resource);
  }
  if (!snapshot.holder && snapshot.asHolder) snapshot.holder = snapshot.asHolder;
}

export function dataOf(json: RipeEnvelope): Record<string, unknown> | undefined {
  return json.data;
}
