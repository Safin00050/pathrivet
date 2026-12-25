import { NextResponse } from "next/server";
import { allowRequest, clientKey } from "@/lib/rate-limit";
import { issueReceipt, readPendingToken, readReceiptParam } from "@/lib/receipt";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!allowRequest(`receipts:${clientKey(request)}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many receipt requests. Wait a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send a JSON body." }, { status: 400 });
  }

  const payload = body as { pendingToken?: unknown };
  if (typeof payload.pendingToken !== "string" || !payload.pendingToken) {
    return NextResponse.json(
      {
        ok: false,
        error: "A signed pendingToken from the lookup is required.",
      },
      { status: 400 },
    );
  }

  try {
    const bundle = readPendingToken(payload.pendingToken);
    const issued = issueReceipt(bundle);
    return NextResponse.json({
      ok: true,
      id: issued.receipt.id,
      path: issued.path,
      param: issued.param,
      receipt: issued.receipt,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Pending lookup token failed the signature check." },
      { status: 400 },
    );
  }
}

export async function GET(request: Request) {
  const param = new URL(request.url).searchParams.get("p");
  if (!param) {
    return NextResponse.json(
      { ok: false, error: "Missing receipt parameter." },
      { status: 400 },
    );
  }
  try {
    const receipt = readReceiptParam(param);
    return NextResponse.json({ ok: true, receipt });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Receipt signature check failed." },
      { status: 400 },
    );
  }
}
