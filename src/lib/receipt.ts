import {
  decodeReceiptParam,
  encodeReceiptParam,
  receiptIdFor,
  signObject,
  verifySignedObject,
} from "./hmac";
import { verifyPrimusRecord } from "./primus";
import { primusCredentials } from "./secrets";
import type { RoutingAttestationBundle, SignedReceipt } from "./types";

type ReceiptBody = Omit<SignedReceipt, "signature">;

export function issuePendingToken(bundle: RoutingAttestationBundle): string {
  return signObject("pending", bundle);
}

export function readPendingToken(token: string): RoutingAttestationBundle {
  const bundle = verifySignedObject<RoutingAttestationBundle>("pending", token);
  if (!bundle || bundle.version !== 1 || !bundle.snapshot || !Array.isArray(bundle.proofs)) {
    throw new Error("Pending lookup token is incomplete.");
  }
  return bundle;
}

export function issueReceipt(bundle: RoutingAttestationBundle): {
  receipt: SignedReceipt;
  param: string;
  path: string;
} {
  const body: ReceiptBody = {
    version: 1,
    id: receiptIdFor({
      query: bundle.query,
      issuedAt: bundle.issuedAt,
      proofs: bundle.proofs.map((proof) => proof.responseSha256),
    }),
    issuedAt: new Date().toISOString(),
    bundle,
  };
  const param = encodeReceiptParam(body);
  const receipt: SignedReceipt = {
    ...body,
    signature: param.slice(param.lastIndexOf(".") + 1),
  };
  return {
    receipt,
    param,
    path: `/r/${body.id}#p=${encodeURIComponent(param)}`,
  };
}

export function readReceiptParam(param: string): ReceiptBody {
  const body = decodeReceiptParam<ReceiptBody>(param);
  if (!body || body.version !== 1 || !body.id || !body.bundle) {
    throw new Error("Receipt is incomplete.");
  }
  return body;
}

export function extractReceiptParam(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Paste a receipt URL or receipt JSON.");

  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as {
      param?: string;
      path?: string;
      url?: string;
      receipt?: { param?: string };
    };
    if (typeof parsed.param === "string") return parsed.param;
    if (typeof parsed.receipt?.param === "string") return parsed.receipt.param;
    const nested = parsed.path ?? parsed.url;
    if (typeof nested === "string") return extractReceiptParam(nested);
    throw new Error("Receipt JSON does not contain a signed parameter.");
  }

  try {
    const url = new URL(trimmed, "https://pathrivet.local");
    const param = url.searchParams.get("p");
    if (param) return param;
    // Large receipts carry the signed payload in the fragment so the link
    // stays within HTTP header limits.
    const hash = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
    if (hash) {
      const fromHash = new URLSearchParams(hash).get("p");
      if (fromHash) return fromHash;
    }
  } catch {
    // Fall through to raw parameter handling.
  }

  if (trimmed.includes(".")) return trimmed;
  throw new Error("Could not find a signed receipt parameter.");
}

export async function verifyReceiptInput(input: string): Promise<{
  ok: boolean;
  reason: string;
  receipt: ReceiptBody | null;
  primus: {
    checked: boolean;
    verified: boolean | null;
    detail: string;
  };
}> {
  let param: string;
  try {
    param = extractReceiptParam(input);
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : "Receipt could not be read.",
      receipt: null,
      primus: { checked: false, verified: null, detail: "No receipt loaded." },
    };
  }

  let body: ReceiptBody;
  try {
    body = readReceiptParam(param);
  } catch {
    return {
      ok: false,
      reason: "HMAC integrity check failed. The receipt was altered or is incomplete.",
      receipt: null,
      primus: { checked: false, verified: null, detail: "Integrity check failed." },
    };
  }

  const live = body.bundle.mode === "live";
  if (!live) {
    return {
      ok: true,
      reason: "Receipt HMAC is intact. This snapshot was captured in preview mode from live RIPEstat JSON.",
      receipt: body,
      primus: {
        checked: false,
        verified: null,
        detail:
          "Primus signatures are not present on preview receipts. Live signing starts automatically once PATHRIVET_PRIMUS_APP_ID and PATHRIVET_PRIMUS_APP_SECRET are set.",
      },
    };
  }

  if (!primusCredentials().live) {
    return {
      ok: false,
      reason:
        "This receipt claims live Primus signatures, but this server cannot verify them until Primus credentials are configured.",
      receipt: body,
      primus: {
        checked: false,
        verified: null,
        detail: "Primus credentials are not configured on this server.",
      },
    };
  }

  for (const proof of body.bundle.proofs) {
    if (!proof.attestation) {
      return {
        ok: false,
        reason: `Live receipt is missing a Primus attestation for ${proof.endpoint}.`,
        receipt: body,
        primus: {
          checked: true,
          verified: false,
          detail: `Missing attestation for ${proof.endpoint}.`,
        },
      };
    }
    const verified = await verifyPrimusRecord(proof.attestation);
    if (!verified) {
      return {
        ok: false,
        reason: `Primus signature check failed for ${proof.endpoint}.`,
        receipt: body,
        primus: {
          checked: true,
          verified: false,
          detail: `Primus rejected ${proof.endpoint}.`,
        },
      };
    }
  }

  return {
    ok: true,
    reason: "Receipt HMAC is intact and every Primus attestation verified.",
    receipt: body,
    primus: {
      checked: true,
      verified: true,
      detail: "All Primus zkTLS signatures verified.",
    },
  };
}
