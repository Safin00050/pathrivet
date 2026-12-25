import { FaqAccordion } from "./FaqAccordion";
import { FamousNetworks } from "./FamousNetworks";

const METRICS = [
  {
    value: "5",
    label: "Live RIPEstat Endpoints",
    detail: "Prefix, ASN, RPKI ROA, RIS visibility, and holder data, read from the public HTTPS APIs.",
  },
  {
    value: "320+",
    label: "Global RIS Peers",
    detail: "Worldwide BGP route collectors checked live, so you can see how widely a prefix is observed.",
  },
  {
    value: "1",
    label: "1-Character Tamper Rejection",
    detail: "Edit a single byte in a receipt and /verify rejects it instantly.",
  },
  {
    value: "0",
    label: "Zero Gas, Zero Database",
    detail: "Pure HTTPS zkTLS plus self-contained HMAC receipts. Nothing is stored on a chain or in a database.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Pick a Network",
    body: "Enter any IPv4, IPv6, or CIDR prefix, or click a famous network such as Cloudflare or GitHub.",
  },
  {
    n: "2",
    title: "Query Live Routing Tables",
    body: "Pathrivet fetches real-time BGP, ASN, RPKI, and peer visibility data from RIPEstat’s public HTTPS endpoints.",
  },
  {
    n: "3",
    title: "Bind with Primus zkTLS",
    body: "Each HTTPS response gets its own cryptographic attestation through @primuslabs/zktls-core-sdk in proxytls mode.",
  },
  {
    n: "4",
    title: "Share & Verify Anywhere",
    body: "Generate a permanent /r/[id] receipt link that any auditor, client, or engineer can drop into /verify.",
  },
];

const CHECKS = [
  {
    title: "Network & Origin ASN",
    body: "Confirms which organization, such as Cloudflare AS13335 or Google AS15169, is actually announcing that IP block. The receipt keeps the covering prefix, origin ASN, and holder name.",
  },
  {
    title: "RPKI ROA Security State",
    body: "Confirms whether the route passes cryptographic Route Origin Authorization as valid, invalid, or unknown, and lists the matching ROAs with prefix, origin, and max length.",
  },
  {
    title: "Global RIS Peer Visibility",
    body: "Shows how many of RIPE’s global IPv4 and IPv6 route collectors currently observe the route, plus first-seen and last-seen timestamps from the live routing status.",
  },
  {
    title: "Cryptographic Receipt Integrity",
    body: "Combines HMAC-SHA256 signing and Primus attestations so nobody can alter a number, ASN, or status after the fact. A one-character edit fails verification.",
  },
];

const USE_CASES = [
  {
    title: "BGP Hijack & Incident Reports",
    body: "Lock down tamper-proof evidence of an unauthorized route announcement before the attacker withdraws it. The receipt records what the global tables showed at that moment.",
  },
  {
    title: "Cloud & Infrastructure Compliance",
    body: "Prove to auditors and enterprise customers that production IP blocks maintain valid RPKI protection, with the origin ASN and ROA state attached to the same record.",
  },
  {
    title: "ISP & Hosting SLA Disputes",
    body: "Document exact peer visibility drops or routing changes with a third-party verifiable receipt instead of local logs that only one side can see.",
  },
  {
    title: "Security Research & Bug Bounties",
    body: "Attach a cryptographic routing snapshot to vulnerability disclosures so triage teams can verify the claim in one click on /verify.",
  },
];

export function HomeSections() {
  return (
    <div className="home-sections">
      <section className="home-section" id="why">
        <p className="section-kicker">Why routing proof matters</p>
        <h2 className="section-title">Screenshots cannot freeze a moving address book.</h2>
        <p className="section-lead">
          The internet’s address book changes every minute. A BGP hijack is when a network
          announces addresses it does not own. A route leak is when a path is passed on to
          networks that should never have received it. Screenshots can be edited in seconds,
          so teams need cryptographic proof of what global routing tables actually showed at
          an exact moment.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {METRICS.map((metric) => (
            <article key={metric.label} className="panel metric-card">
              <p className="display text-5xl font-bold tracking-tight text-[var(--mint)]">{metric.value}</p>
              <h3 className="mt-4 text-xl font-bold text-[var(--heading)] sm:text-2xl">{metric.label}</h3>
              <p className="body-copy mt-3">{metric.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="how">
        <p className="section-kicker">How Pathrivet works</p>
        <h2 className="section-title">Four steps from a live lookup to a receipt anyone can check.</h2>
        <p className="section-lead">
          You do not need to run a router or read a packet capture. Pathrivet asks the public
          routing view, binds each answer, and hands you a link.
        </p>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => (
            <li key={step.n} className="panel step-card">
              <span className="step-badge">{step.n}</span>
              <h3 className="display mt-5 text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">{step.title}</h3>
              <p className="body-copy mt-3">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section" id="checks">
        <p className="section-kicker">What every proof checks</p>
        <h2 className="section-title">Each receipt answers four plain questions.</h2>
        <p className="section-lead">
          Who announces the block, whether that announcement is authorized, how widely the
          world can see it, and whether the saved record is still intact.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {CHECKS.map((check) => (
            <article key={check.title} className="panel deep-card">
              <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">{check.title}</h3>
              <p className="body-copy mt-4">{check.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="uses">
        <p className="section-kicker">Who uses Pathrivet</p>
        <h2 className="section-title">Real-world use cases</h2>
        <p className="section-lead">
          The same receipt works for an incident desk, an auditor, a hosting dispute, or a
          research write-up. The reader does not need your local tools.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {USE_CASES.map((item) => (
            <article key={item.title} className="panel deep-card">
              <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">{item.title}</h3>
              <p className="body-copy mt-4">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="networks">
        <p className="section-kicker">Try famous networks live</p>
        <h2 className="section-title">Start with a network everyone already knows.</h2>
        <p className="section-lead">
          Click a card to jump back to the inspector, fill that address, and run a live check.
        </p>
        <div className="mt-10">
          <FamousNetworks />
        </div>
      </section>

      <section className="home-section" id="architecture">
        <p className="section-kicker">Built on Primus zkTLS</p>
        <h2 className="section-title">A technical architecture reviewers can follow.</h2>
        <p className="section-lead">
          Pathrivet is a routing proof desk, not a wallet app. The cryptography sits on
          ordinary HTTPS, and the receipt travels in the link.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <article className="panel deep-card">
            <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">Single-URL proxytls attestations</h3>
            <p className="body-copy mt-4">
              Each RIPEstat endpoint is attested on its own through Primus proxytls. The
              results are combined into one RoutingAttestationBundle that carries the snapshot
              and every endpoint proof.
            </p>
          </article>
          <article className="panel deep-card">
            <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">Stateless HMAC receipts</h3>
            <p className="body-copy mt-4">
              A receipt lives at /r/[id]?p=... as a compressed, HMAC-signed payload. There is
              no database. Anyone with the link can open the saved inspection later.
            </p>
          </article>
          <article className="panel deep-card">
            <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">Standard HTTPS, no chain fees</h3>
            <p className="body-copy mt-4">
              The service runs on serverless Node.js and public HTTPS APIs. There is no
              blockchain transaction, no ETH, and no Sepolia step between the lookup and the
              receipt.
            </p>
          </article>
          <article className="panel deep-card">
            <h3 className="display text-xl font-bold tracking-tight text-[var(--heading)] sm:text-2xl">Independent verification</h3>
            <p className="body-copy mt-4">
              Open /verify and paste a receipt URL or the downloaded JSON. The HMAC is checked
              first. Live Primus signatures are checked when the receipt was issued with both
              Primus credentials configured.
            </p>
          </article>
        </div>
      </section>

      <section className="home-section" id="faq">
        <p className="section-kicker">Frequently asked questions</p>
        <h2 className="section-title">Straight answers before you run a lookup.</h2>
        <p className="section-lead">
          These are the questions visitors and reviewers usually ask first.
        </p>
        <div className="mt-10">
          <FaqAccordion />
        </div>
      </section>
    </div>
  );
}
