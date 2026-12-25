import { createHash } from "node:crypto";

// Preview isolates do not share process memory. A stable key keeps pending
// tokens and receipt links verifiable when PATHRIVET_TOKEN_SECRET is unset.
const PREVIEW_TOKEN_SECRET = createHash("sha256")
  .update("pathrivet.preview.receipt.hmac.v1")
  .digest("base64url");

export function primusCredentials(): {
  appId: string | null;
  appSecret: string | null;
  live: boolean;
} {
  const appId = process.env.PATHRIVET_PRIMUS_APP_ID?.trim() || null;
  const appSecret = process.env.PATHRIVET_PRIMUS_APP_SECRET?.trim() || null;
  return {
    appId,
    appSecret,
    live: Boolean(appId && appSecret),
  };
}

export function tokenSecret(): string {
  const configured = process.env.PATHRIVET_TOKEN_SECRET?.trim();
  if (configured) {
    if (configured.length < 32) {
      throw new Error("The receipt signing secret must be at least 32 characters.");
    }
    return configured;
  }
  return PREVIEW_TOKEN_SECRET;
}
