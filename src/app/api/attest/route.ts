import { NextResponse } from "next/server";
import { runLookup } from "@/lib/lookup";
import { allowRequest, clientKey } from "@/lib/rate-limit";
import { issuePendingToken } from "@/lib/receipt";
import { normalizeChecks, parseResource } from "@/lib/resource";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  if (!allowRequest(`attest:${clientKey(request)}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many lookups from this address. Wait a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  try {
    const payload = body as { resource?: unknown; checks?: unknown };
    const resource = parseResource(payload.resource);
    const checks = normalizeChecks(payload.checks);
    const bundle = await runLookup(resource, checks);
    const pendingToken = issuePendingToken(bundle);
    return NextResponse.json({ ok: true, bundle, pendingToken });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Lookup failed.";
    const status = message.startsWith("Enter") || message.startsWith("Only") || message.startsWith("Unknown")
      ? 400
      : 502;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
