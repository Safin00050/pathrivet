"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SnapshotLedger } from "@/components/SnapshotLedger";
import type { RoutingAttestationBundle } from "@/lib/types";

type VerifyResult = {
  ok: boolean;
  reason: string;
  receipt: { id: string; bundle: RoutingAttestationBundle } | null;
  primus: { checked: boolean; verified: boolean | null; detail: string };
  error?: string;
};

function VerifyForm() {
  const params = useSearchParams();
  const [input, setInput] = useState(params.get("receipt") ?? "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);

  useEffect(() => {
    const preset = params.get("receipt");
    if (preset) {
      setInput(preset);
      return;
    }
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    const fromHash = hash ? new URLSearchParams(hash).get("receipt") : null;
    if (fromHash) setInput(fromHash);
  }, [params]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receipt: input }),
      });
      const data = (await response.json()) as VerifyResult;
      setResult(data);
    } catch {
      setResult({
        ok: false,
        reason: "Verifier could not be reached.",
        receipt: null,
        primus: { checked: false, verified: null, detail: "No result." },
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="fade-up">
        <p className="text-sm font-semibold text-[var(--mint)] sm:text-base">Verify</p>
        <h1 className="display mt-3 text-4xl font-extrabold tracking-tight text-[var(--heading)] sm:text-5xl">Check a Pathrivet receipt</h1>
        <p className="hero-sub mt-4 max-w-2xl">
          Paste a receipt link or the downloaded JSON. The signature is checked first. A
          one-character change is enough to reject it. Primus signatures are checked when the
          receipt was issued with live credentials.
        </p>
      </section>
      <form className="panel space-y-4 p-5" onSubmit={(event) => void onSubmit(event)}>
        <textarea
          className="field mono min-h-36"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="https://…/r/…?p=… or receipt JSON"
          aria-label="Receipt URL or JSON"
        />
        <button className="btn btn-mint text-base font-semibold sm:text-lg" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Verify receipt"}
        </button>
      </form>
      {result ? (
        <div className={`panel p-5 ${result.ok ? "border-[var(--mint)]/40" : "border-[var(--danger)]/40"}`}>
          <p className={`text-xl font-bold sm:text-2xl ${result.ok ? "status-valid" : "status-bad"}`}>
            {result.ok ? "Receipt accepted" : "Receipt rejected"}
          </p>
          <p className="body-copy mt-2">{result.reason || result.error}</p>
          <p className="body-copy mt-2">{result.primus.detail}</p>
        </div>
      ) : null}
      {result?.ok && result.receipt ? <SnapshotLedger bundle={result.receipt.bundle} /> : null}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="body-copy">Loading verifier…</p>}>
      <VerifyForm />
    </Suspense>
  );
}
