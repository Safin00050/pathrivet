import { NextResponse } from "next/server";
import { pingRipestat } from "@/lib/ripe";
import { primusCredentials } from "@/lib/secrets";
import type { StatusReport } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const creds = primusCredentials();
  const ripestat = await pingRipestat();
  const report: StatusReport = {
    ripestat: {
      reachable: ripestat.reachable,
      latencyMs: ripestat.latencyMs,
      checkedAt: new Date().toISOString(),
    },
    primus: {
      appIdConfigured: Boolean(creds.appId),
      appSecretConfigured: Boolean(creds.appSecret),
      liveSigning: creds.live,
    },
    mode: creds.live ? "live" : "preview",
  };
  return NextResponse.json(report);
}
