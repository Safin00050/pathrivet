import { NextResponse } from "next/server";
import { allowRequest, clientKey } from "@/lib/rate-limit";
import { verifyReceiptInput } from "@/lib/receipt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allowRequest(`verify:${clientKey(request)}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many verification attempts. Wait a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  const payload = body as { receipt?: unknown };
  if (typeof payload.receipt !== "string" || payload.receipt.length > 200_000) {
    return NextResponse.json(
      { ok: false, error: "Paste a receipt URL or receipt JSON." },
      { status: 400 },
    );
  }

  const result = await verifyReceiptInput(payload.receipt);
  return NextResponse.json(result);
}
