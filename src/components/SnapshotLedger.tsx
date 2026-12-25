"use client";

import { useMemo, useState } from "react";
import type { RoutingAttestationBundle } from "@/lib/types";

function rpkiClass(status: string) {
  if (status === "valid") return "status-valid";
  if (status === "invalid") return "status-invalid";
  return "status-unknown";
}

function dash(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "n/a";
  return String(value).replace(/\s+[\u2014\u2013-]\s+/g, ", ");
}

function peerRatio(seeing: number | null, total: number | null) {
  if (seeing == null || !total) return 0;
  return Math.max(0, Math.min(100, Math.round((seeing / total) * 100)));
}

export function SnapshotLedger({ bundle }: { bundle: RoutingAttestationBundle }) {
  const snap = bundle.snapshot;
  const [tab, setTab] = useState(bundle.proofs[0]?.endpoint ?? "network-info");
  const active = useMemo(
    () => bundle.proofs.find((proof) => proof.endpoint === tab) ?? bundle.proofs[0],
    [bundle.proofs, tab],
  );

  return (
    <div className="space-y-4 fade-up">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article className="panel p-5">
          <p className="metric-key uppercase tracking-[0.12em]">Prefix</p>
          <p className="metric-value mono mt-2">{dash(snap.resolvedPrefix)}</p>
        </article>
        <article className="panel p-5">
          <p className="metric-key uppercase tracking-[0.12em]">Origin ASN</p>
          <p className="metric-value mono mt-2">
            {snap.originatingAsns.map((asn) => `AS${asn}`).join(", ") || "n/a"}
          </p>
        </article>
        <article className="panel p-5">
          <p className="metric-key uppercase tracking-[0.12em]">RPKI validity</p>
          <p className={`metric-value mono mt-2 ${rpkiClass(snap.rpkiStatus)}`}>{snap.rpkiStatus}</p>
        </article>
        <article className="panel p-5">
          <p className="metric-key uppercase tracking-[0.12em]">RIS peers</p>
          {snap.visibilityV4Total ? (
            <>
              <p className="metric-value mono mt-2">
                IPv4 {dash(snap.visibilityV4Seeing)}/{dash(snap.visibilityV4Total)}
              </p>
              <div className="metric-bar mt-2">
                <span style={{ width: `${peerRatio(snap.visibilityV4Seeing, snap.visibilityV4Total)}%` }} />
              </div>
            </>
          ) : null}
          {snap.visibilityV6Total ? (
            <>
              <p className="metric-value mono mt-3">
                IPv6 {dash(snap.visibilityV6Seeing)}/{dash(snap.visibilityV6Total)}
              </p>
              <div className="metric-bar mt-2">
                <span style={{ width: `${peerRatio(snap.visibilityV6Seeing, snap.visibilityV6Total)}%` }} />
              </div>
            </>
          ) : null}
          {!snap.visibilityV4Total && !snap.visibilityV6Total ? (
            <p className="metric-value mono mt-2">n/a</p>
          ) : null}
        </article>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div>
            <p className="metric-key">Inspection detail</p>
            <p className="metric-value mono mt-1">{snap.query}</p>
          </div>
          <span className="rounded-full border border-[var(--line)] bg-white/80 px-3 py-1 text-sm font-semibold text-[var(--heading)]">
            {bundle.mode === "live" ? "Primus signed" : "Live RIPEstat preview"}
          </span>
        </div>
        {bundle.mode === "preview" ? (
          <p className="body-copy border-b border-[var(--line)] px-5 py-3">
            These answers come from live RIPEstat. Primus signatures switch on when the app credentials are configured.
          </p>
        ) : null}
        <dl className="grid gap-0 sm:grid-cols-2">
          {[
            ["Holder", dash(snap.holder ?? snap.asHolder)],
            ["Block", dash(snap.blockName)],
            ["Allocation", dash(snap.blockDescription)],
            ["Announced", snap.announced == null ? "n/a" : snap.announced ? "yes" : "no"],
            ["First seen", dash(snap.firstSeen)],
            ["Last seen", dash(snap.lastSeen)],
            ["Registry", dash(snap.regionalRegistry)],
            ["AS announced", snap.asAnnounced == null ? "n/a" : snap.asAnnounced ? "yes" : "no"],
          ].map(([label, value]) => (
            <div key={label} className="border-b border-[var(--line)] px-5 py-4">
              <dt className="metric-key uppercase tracking-[0.12em]">{label}</dt>
              <dd className="metric-value mono mt-1">{value}</dd>
            </div>
          ))}
        </dl>
        {snap.roas.length > 0 ? (
          <div className="border-b border-[var(--line)] px-5 py-4">
            <p className="metric-key uppercase tracking-[0.12em]">Matching ROAs</p>
            <ul className="mt-3 space-y-2">
              {snap.roas.map((roa) => (
                <li key={`${roa.prefix}-${roa.origin}-${roa.maxLength}`} className="metric-value mono">
                  {roa.prefix} · AS{roa.origin} · max /{roa.maxLength ?? "n/a"} · {roa.validity}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {snap.observedUpstreams.length > 0 ? (
          <div className="border-b border-[var(--line)] px-5 py-4">
            <p className="metric-key uppercase tracking-[0.12em]">Observed upstreams</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {snap.observedUpstreams.map((hop) => (
                <li key={hop.asn} className="metric-value mono rounded-full border border-[var(--line)] bg-white/80 px-3 py-1">
                  AS{hop.asn} · {hop.observations}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="px-5 py-4">
          <div className="detail-tabs">
            {bundle.proofs.map((proof) => (
              <button
                key={proof.endpoint}
                type="button"
                className={tab === proof.endpoint ? "detail-tab active" : "detail-tab"}
                onClick={() => setTab(proof.endpoint)}
              >
                {proof.endpoint}
              </button>
            ))}
          </div>
          {active ? (
            <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-bold text-[var(--heading)] sm:text-lg">{active.endpoint}</span>
                <span className="text-sm font-semibold text-[var(--heading)]">
                  {active.mode === "live" ? "Primus proxytls" : "live fetch"}
                </span>
              </div>
              <p className="metric-value mono mt-2 break-all">{active.url}</p>
              <p className="metric-value mono mt-1 break-all">sha256 {active.responseSha256}</p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
