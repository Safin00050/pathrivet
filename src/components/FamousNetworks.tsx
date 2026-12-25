"use client";

const NETWORKS = [
  {
    ip: "1.1.1.1",
    name: "Cloudflare",
    asn: "AS13335",
    blurb: "A widely used resolver with a well-documented origin. Use it to see a valid RPKI result and a dense RIS peer view.",
  },
  {
    ip: "8.8.8.8",
    name: "Google DNS",
    asn: "AS15169",
    blurb: "Google’s public DNS address. The inspection shows the covering prefix, holder, and whether the origin is authorized.",
  },
  {
    ip: "140.82.112.4",
    name: "GitHub",
    asn: "AS36459",
    blurb: "A production web address. Useful when you want to document who currently announces a real application endpoint.",
  },
  {
    ip: "9.9.9.9",
    name: "Quad9",
    asn: "AS19281",
    blurb: "Another public resolver. Compare its origin, RPKI state, and collector visibility with the other cards in one click.",
  },
];

export function FamousNetworks() {
  function run(ip: string) {
    window.dispatchEvent(new CustomEvent("pathrivet-inspect", { detail: { resource: ip } }));
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {NETWORKS.map((network) => (
        <button
          key={network.ip}
          type="button"
          className="network-card"
          onClick={() => run(network.ip)}
        >
          <p className="text-sm font-semibold text-[var(--mint)] sm:text-base">{network.name}</p>
          <p className="display mt-2 text-3xl font-extrabold tracking-tight text-[var(--heading)]">{network.ip}</p>
          <p className="mono mt-2 text-base font-semibold text-[var(--violet)] sm:text-lg">{network.asn}</p>
          <p className="body-copy mt-4">{network.blurb}</p>
          <p className="mt-5 text-base font-semibold text-[var(--heading)]">Inspect this network</p>
        </button>
      ))}
    </div>
  );
}
