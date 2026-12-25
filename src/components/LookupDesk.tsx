"use client";

import { useEffect, useMemo, useState } from "react";
import { RouteTopology } from "./RouteTopology";
import { SnapshotLedger } from "./SnapshotLedger";
import type { CheckId, RoutingAttestationBundle } from "@/lib/types";

const SAMPLES = ["1.1.1.1", "8.8.8.8", "9.9.9.9", "140.82.112.4", "208.80.154.224"];

const SCOPES: { id: "all" | CheckId; label: string }[] = [
  { id: "all", label: "Full Audit" },
  { id: "rpki", label: "RPKI ROA" },
  { id: "network", label: "Prefix & ASN" },
  { id: "visibility", label: "RIS Peers" },
  { id: "holder", label: "AS Holder" },
];

type LookupResponse = {
  ok: boolean;
  error?: string;
  bundle?: RoutingAttestationBundle;
  pendingToken?: string;
};

type ReceiptResponse = {
  ok: boolean;
  error?: string;
  path?: string;
};

export function LookupDesk() {
  const [resource, setResource] = useState("1.1.1.1");
  const [scope, setScope] = useState<"all" | CheckId>("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<RoutingAttestationBundle | null>(null);
  const [receiptPath, setReceiptPath] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const receiptUrl = useMemo(() => {
    if (!receiptPath || typeof window === "undefined") return receiptPath;
    return `${window.location.origin}${receiptPath}`;
  }, [receiptPath]);

  async function inspect(nextResource = resource, nextScope = scope) {
    setBusy(true);
    setError(null);
    setReceiptError(null);
    setReceiptPath(null);
    setCopied(false);
    try {
      const response = await fetch("/api/attest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource: nextResource,
          checks: nextScope === "all" ? "all" : [nextScope],
        }),
      });
      const data = (await response.json()) as LookupResponse;
      if (!response.ok || !data.ok || !data.bundle || !data.pendingToken) {
        throw new Error(data.error || "Inspection failed.");
      }
      setBundle(data.bundle);
      try {
        const receiptResponse = await fetch("/api/receipts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pendingToken: data.pendingToken }),
        });
        let receipt: ReceiptResponse;
        try {
          receipt = (await receiptResponse.json()) as ReceiptResponse;
        } catch {
          throw new Error("The receipt service returned an unreadable response.");
        }
        if (!receiptResponse.ok || !receipt.ok || !receipt.path) {
          throw new Error(receipt.error || "Could not create a shareable receipt link.");
        }
        setReceiptPath(receipt.path);
      } catch (receiptErr) {
        setReceiptError(
          receiptErr instanceof Error
            ? receiptErr.message
            : "Could not create a shareable receipt link.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inspection failed.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const onInspect = (event: Event) => {
      const detail = (event as CustomEvent<{ resource?: string }>).detail;
      const next = detail?.resource?.trim();
      if (!next) return;
      setResource(next);
      document.getElementById("inspector")?.scrollIntoView({ behavior: "smooth", block: "start" });
      void inspect(next, "all");
    };
    window.addEventListener("pathrivet-inspect", onInspect);
    return () => window.removeEventListener("pathrivet-inspect", onInspect);
    // inspect closes over the latest scope through the explicit "all" argument.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function copyLink() {
    if (!receiptUrl) return;
    await navigator.clipboard.writeText(receiptUrl);
    setCopied(true);
  }

  return (
    <div className="space-y-8">
      <section id="inspector" className="scroll-mt-28 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="fade-up">
          <p className="text-sm font-semibold text-[var(--mint)] sm:text-base">Live route inspection</p>
          <h1 className="display mt-4 max-w-4xl text-5xl font-extrabold tracking-tight text-[var(--heading)] sm:text-6xl lg:text-7xl">
            Prove who truly owns an internet route.
          </h1>
          <p className="hero-sub mt-6 max-w-2xl">
            Enter any IP address or network block. Pathrivet checks live global routing tables
            and RPKI security records across RIPEstat, then locks the result into a cryptographic
            Primus zkTLS receipt anyone can verify later.
          </p>
          <form
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              void inspect();
            }}
          >
            <input
              className="field mono text-base font-semibold sm:text-lg"
              value={resource}
              onChange={(event) => setResource(event.target.value)}
              placeholder="1.1.1.1 or 1.1.1.0/24"
              aria-label="IP address or CIDR prefix"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="btn btn-mint sm:min-w-44 text-base font-semibold sm:text-lg" type="submit" disabled={busy}>
              {busy ? "Inspecting…" : "Inspect Route"}
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            {SAMPLES.map((sample) => (
              <button
                key={sample}
                type="button"
                className="chip mono text-sm font-semibold sm:text-base"
                onClick={() => {
                  setResource(sample);
                  void inspect(sample, scope);
                }}
              >
                {sample}
              </button>
            ))}
          </div>
          <div className="scope-bar mt-6" role="tablist" aria-label="Inspection scope">
            {SCOPES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={scope === item.id ? "scope-pill active" : "scope-pill"}
                onClick={() => setScope(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <RouteTopology query={resource} bundle={bundle} busy={busy} />
      </section>

      {error ? (
        <p className="rounded-2xl border border-[var(--danger)]/40 bg-[rgba(255,255,255,0.9)] px-5 py-4 text-base font-semibold text-[var(--danger)] sm:text-[17px]">
          {error}
        </p>
      ) : null}

      {receiptError ? (
        <p className="rounded-2xl border border-[var(--danger)]/40 bg-[rgba(255,255,255,0.9)] px-5 py-4 text-base font-semibold text-[var(--danger)] sm:text-[17px]" role="alert">
          Receipt link failed: {receiptError}
        </p>
      ) : null}

      {bundle ? (
        <div className="space-y-4">
          <SnapshotLedger bundle={bundle} />
          <div className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="body-copy">
              {receiptPath
                ? "This inspection is ready to share."
                : receiptError
                  ? "The snapshot is ready, but the shareable receipt link could not be created."
                  : "The snapshot is ready. A receipt link will appear here once it is signed."}
            </p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-mint" type="button" onClick={() => void copyLink()} disabled={!receiptPath}>
                {copied ? "Copied" : "Copy Receipt Link"}
              </button>
              {receiptPath ? (
                <a className="btn btn-ghost" href={receiptPath}>
                  Open Receipt
                </a>
              ) : null}
              {receiptPath ? (
                <a
                  className="btn btn-ghost"
                  href={`/verify#receipt=${encodeURIComponent(receiptUrl ?? receiptPath)}`}
                >
                  Verify Now
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
