export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--line)] bg-[rgba(255,255,255,0.9)] backdrop-blur-xl">
      <div className="mx-auto flex w-[min(1280px,calc(100%-32px))] flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="body-copy">
          Pathrivet keeps a signed record of a live routing lookup.
        </p>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/primus-github-avatar.png"
            alt="Primus Labs"
            width={28}
            height={28}
            className="rounded-md"
          />
          <span className="text-base font-semibold text-[var(--heading)]">Primus Labs</span>
        </div>
      </div>
    </footer>
  );
}
