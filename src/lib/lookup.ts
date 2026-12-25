import { attestSingleUrl } from "./primus";
import {
  applyAsOverview,
  applyLookingGlass,
  applyNetworkInfo,
  applyPrefixOverview,
  applyRpki,
  applyRoutingStatus,
  dataOf,
  emptySnapshot,
  fetchRipe,
} from "./ripe";
import { ripeUrl } from "./resource";
import { primusCredentials } from "./secrets";
import type {
  CheckId,
  EndpointId,
  EndpointProof,
  ParsedResource,
  RoutingAttestationBundle,
  RoutingSnapshot,
} from "./types";

const PREVIEW_NOTICE =
  "Preview mode is reading live RIPEstat JSON. Primus signing starts automatically once PATHRIVET_PRIMUS_APP_ID and PATHRIVET_PRIMUS_APP_SECRET are set.";

async function collectPreview(
  endpoint: EndpointId,
  params: Record<string, string>,
  apply: (snapshot: RoutingSnapshot, data: Record<string, unknown> | undefined) => void,
  snapshot: RoutingSnapshot,
  proofs: EndpointProof[],
  large = false,
): Promise<Record<string, unknown> | undefined> {
  void large;
  const fetched = await fetchRipe(endpoint, params);
  proofs.push(fetched.proof);
  const data = dataOf(fetched.json);
  apply(snapshot, data);
  return data;
}

async function collectLive(
  endpoint: EndpointId,
  params: Record<string, string>,
  apply: (snapshot: RoutingSnapshot, data: Record<string, unknown> | undefined) => void,
  snapshot: RoutingSnapshot,
  proofs: EndpointProof[],
  large = false,
): Promise<Record<string, unknown> | undefined> {
  const url = ripeUrl(endpoint, params);
  const attested = await attestSingleUrl({ endpoint, url, large });
  proofs.push(attested.proof);
  const data =
    attested.revealed.data && typeof attested.revealed.data === "object"
      ? (attested.revealed.data as Record<string, unknown>)
      : undefined;
  apply(snapshot, data);
  return data;
}

export async function runLookup(
  resource: ParsedResource,
  checks: CheckId[],
): Promise<RoutingAttestationBundle> {
  const live = primusCredentials().live;
  const snapshot = emptySnapshot(resource.input);
  const proofs: EndpointProof[] = [];
  const collect = live ? collectLive : collectPreview;

  const needsIdentity =
    checks.includes("network") ||
    checks.includes("rpki") ||
    checks.includes("visibility") ||
    checks.includes("holder");

  if (needsIdentity) {
    if (!resource.isPrefix) {
      await collect(
        "network-info",
        { resource: resource.lookup },
        applyNetworkInfo,
        snapshot,
        proofs,
      );
    }
    const prefix = snapshot.resolvedPrefix ?? (resource.isPrefix ? resource.lookup : null);
    if (!prefix) {
      throw new Error("RIPEstat did not return an announced prefix for that address.");
    }
    await collect(
      "prefix-overview",
      { resource: prefix },
      applyPrefixOverview,
      snapshot,
      proofs,
    );
  }

  const prefix = snapshot.resolvedPrefix;
  const asn = snapshot.originatingAsns[0] ?? null;

  if (checks.includes("rpki")) {
    if (!prefix || !asn) {
      throw new Error("RPKI validation needs a resolved prefix and originating ASN.");
    }
    await collect(
      "rpki-validation",
      { resource: asn, prefix },
      applyRpki,
      snapshot,
      proofs,
    );
  }

  if (checks.includes("visibility")) {
    if (!prefix) {
      throw new Error("Routing visibility needs a resolved prefix.");
    }
    await collect(
      "routing-status",
      { resource: prefix },
      applyRoutingStatus,
      snapshot,
      proofs,
    );
    try {
      await collect(
        "looking-glass",
        { resource: prefix },
        applyLookingGlass,
        snapshot,
        proofs,
        true,
      );
    } catch (error) {
      if (live) throw error;
      snapshot.observedUpstreams = [];
    }
  }

  if (checks.includes("holder")) {
    if (!asn) {
      throw new Error("AS holder lookup needs an originating ASN.");
    }
    await collect(
      "as-overview",
      { resource: `AS${asn}` },
      applyAsOverview,
      snapshot,
      proofs,
    );
  }

  return {
    version: 1,
    mode: live ? "live" : "preview",
    issuedAt: new Date().toISOString(),
    query: resource.input,
    checks,
    snapshot,
    proofs,
    previewNotice: live ? null : PREVIEW_NOTICE,
  };
}
