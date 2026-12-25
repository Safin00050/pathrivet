"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ReceiptClientActions } from "@/components/ReceiptActions";
import { SnapshotLedger } from "@/components/SnapshotLedger";
import type { RoutingAttestationBundle } from "@/lib/types";

type LoadedReceipt = {
  id: string;
  bundle: RoutingAttestationBundle;
};

type VerifyResult = {
  ok: boolean;
  reason: string;
  receipt: LoadedReceipt | null;
};

function readParam(): string | null {
  const query = new URLSearchParams(window.location.search).get("p");
  if (query) return query;
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  if (!hash) return null;
  return new URLSearchParams(hash).get("p");
}

export function ReceiptLoader({ id }: { id: string }) {
  const [state, setState] = useState<
    | { kind: "loading" }
    | { kind: "missing" }
    | { kind: "rejected" }
    | { kind: "ready"; receipt: LoadedReceipt; param: string }
  >({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const param = readParam();
      if (!param) {
        if (!cancelled) setState({ kind: "missing" });
        return;
      }
      try {
        const response = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ receipt: param }),
        });
        const data = (await response.json()) as VerifyResult;
        if (cancelled) return;
        if (!data.ok || !data.receipt || data.receipt.id !== id) {
          setState({ kind: "rejected" });
          return;
        }
        setState({ kind: "ready", receipt: data.receipt, param });
      } catch {
        if (!cancelled) setState({ kind: "rejected" });
      }
    }
    void load();
    const onHash = () => {
      setState({ kind: "loading" });
      void load();
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", onHash);
    };
  }, [id]);

  if (state.kind === "loading") {
    return (
      <section className="panel p-6">
        <h1 className="display text-3xl font-extrabold text-[var(--heading)] sm:text-4xl">Opening receipt</h1>
        <p className="body-copy mt-3">Checking the signed receipt payload.</p>
      </section>
    );
  }

  if (state.kind === "missing") {
    return (
      <section className="panel p-6">
        <h1 className="display text-3xl font-extrabold text-[var(--heading)] sm:text-4xl">Receipt missing</h1>
        <p className="body-copy mt-3">This link does not include a signed receipt payload.</p>
      </section>
    );
  }

  if (state.kind === "rejected") {
    return (
      <section className="panel border-[var(--danger)]/40 p-6">
        <h1 className="display text-3xl font-extrabold text-[var(--danger)] sm:text-4xl">Receipt rejected</h1>
        <p className="body-copy mt-3">
          The signature check failed. Even a one-character change makes this receipt invalid.
        </p>
      </section>
    );
  }

  const path = `/r/${state.receipt.id}#p=${encodeURIComponent(state.param)}`;
  return (
    <div className="space-y-5">
      <section className="fade-up">
        <p className="text-sm font-semibold text-[var(--mint)] sm:text-base">Shareable receipt</p>
        <h1 className="display mt-3 text-4xl font-extrabold tracking-tight text-[var(--heading)] sm:text-5xl">Saved route inspection</h1>
        <p className="metric-value mono mt-3">{state.receipt.id}</p>
      </section>
      <SnapshotLedger bundle={state.receipt.bundle} />
      <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="body-copy">Share this inspection or check the signature again.</p>
        <div className="flex flex-wrap gap-2">
          <ReceiptClientActions
            path={path}
            json={JSON.stringify({ param: state.param, path, receipt: state.receipt }, null, 2)}
          />
          <Link className="btn btn-mint" href={`/verify#receipt=${encodeURIComponent(path)}`}>
            Verify Now
          </Link>
          <Link className="btn btn-ghost" href="/">
            New inspection
          </Link>
        </div>
      </div>
    </div>
  );
}
