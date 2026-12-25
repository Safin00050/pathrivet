const LINKS = [
  { href: "https://github.com/primus-labs", src: "/social/github.svg", label: "GitHub" },
  { href: "https://medium.com/@primuslabs", src: "/social/medium.svg", label: "Medium" },
  { href: "https://discord.com/invite/pdrNxRrApX", src: "/social/discord.svg", label: "Discord" },
  { href: "https://x.com/primus_labs", src: "/social/x.svg", label: "X" },
];

export function JoinWithUs() {
  return (
    <section className="mx-auto w-[min(1280px,calc(100%-32px))] pb-12">
      <div className="panel flex flex-col gap-6 px-7 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="display text-3xl font-extrabold tracking-tight text-[var(--heading)] sm:text-4xl">Join with us</p>
          <p className="body-copy mt-3 max-w-2xl">
            Primus Labs builds the zkTLS layer Pathrivet uses when a live HTTPS answer needs a later proof.
            Follow the project, read the notes, or join the community channels.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="join-logo"
              aria-label={link.label}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={link.src} alt="" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
