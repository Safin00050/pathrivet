import type { RoutingAttestationBundle } from "@/lib/types";

function rpkiTone(status: string | undefined) {
  if (status === "valid") return "status-valid";
  if (status === "invalid") return "status-invalid";
  return "status-unknown";
}

export function RouteTopology({
  query,
  bundle,
  busy,
}: {
  query: string;
  bundle: RoutingAttestationBundle | null;
  busy: boolean;
}) {
  const snap = bundle?.snapshot;
  const steps = [
    { label: "Query", value: snap?.query ?? query ?? "Waiting" },
    {
      label: "Origin ASN",
      value: snap?.originatingAsns.length
        ? snap.originatingAsns.map((asn) => `AS${asn}`).join(", ")
        : "n/a",
    },
    { label: "RPKI ROA", value: snap ? snap.rpkiStatus : "n/a" },
    {
      label: "RIS peers",
      value:
        snap?.visibilityV4Seeing != null
          ? `${snap.visibilityV4Seeing}/${snap.visibilityV4Total ?? "n/a"} IPv4`
          : snap?.visibilityV6Seeing != null
            ? `${snap.visibilityV6Seeing}/${snap.visibilityV6Total ?? "n/a"} IPv6`
            : "n/a",
    },
  ];

  return (
    <aside className="panel fade-up p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xl font-bold text-[var(--heading)] sm:text-2xl">Route path</p>
        <span className={`signal-dot ${bundle ? "ready" : ""}`} aria-hidden="true" />
      </div>
      <ol className="mt-6 space-y-5">
        {steps.map((step, index) => (
          <li key={step.label} className="flex gap-3">
            <div className="flex w-5 flex-col items-center">
              <span
                className={`mt-1 h-2.5 w-2.5 rounded-full ${bundle ? "bg-[var(--mint)]" : "bg-[var(--violet)]"}`}
              />
              {index < steps.length - 1 ? (
                <span className="mt-1 w-px flex-1 bg-[rgba(109,40,217,0.22)]" />
              ) : null}
            </div>
            <div className="pb-2">
              <p className="metric-key uppercase tracking-[0.12em]">{step.label}</p>
              <p
                className={`metric-value mono mt-1 ${step.label === "RPKI ROA" ? rpkiTone(snap?.rpkiStatus) : ""}`}
              >
                {busy && !bundle ? "Reading…" : step.value}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="body-copy mt-3">
        {bundle
          ? snap?.holder ?? snap?.asHolder ?? "Holder not returned for this scope."
          : "Run an inspection to fill this path."}
      </p>
    </aside>
  );
}
