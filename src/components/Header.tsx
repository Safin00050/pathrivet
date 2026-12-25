"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PrimusBadge } from "./PrimusBadge";
import { readIdentity, type DeskIdentity } from "@/lib/identity";

const TABS = [
  { href: "/", label: "Inspector" },
  { href: "/verify", label: "Verify" },
  { href: "/login", label: "Account" },
];

export function Header() {
  const pathname = usePathname();
  const [identity, setIdentity] = useState<DeskIdentity | null>(null);

  useEffect(() => {
    const sync = () => setIdentity(readIdentity());
    sync();
    window.addEventListener("pathrivet-identity", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pathrivet-identity", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-bar">
        <Link href="/" className="brand-lockup">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={34} height={34} />
          <span>Pathrivet</span>
        </Link>
        <nav className="tab-pills" aria-label="Primary">
          {TABS.map((tab) => {
            const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <Link key={tab.href} href={tab.href} className={active ? "tab-pill active" : "tab-pill"}>
                {tab.href === "/login" && identity ? identity.label : tab.label}
              </Link>
            );
          })}
        </nav>
        <PrimusBadge />
      </div>
    </header>
  );
}
