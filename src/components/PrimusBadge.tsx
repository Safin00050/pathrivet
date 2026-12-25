"use client";

import { useEffect, useState } from "react";
import type { StatusReport } from "@/lib/types";

export function PrimusBadge() {
  const [live, setLive] = useState(false);

  useEffect(() => {
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: StatusReport) =>
        setLive(Boolean(data.primus?.appIdConfigured && data.primus?.appSecretConfigured)),
      )
      .catch(() => setLive(false));
  }, []);

  return (
    <div className="primus-badge" title={live ? "Primus signing is active" : "Built for Primus zkTLS"}>
      {/* Original Primus mark, never recolored. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/primus-github-avatar.png" alt="Primus" width={22} height={22} />
      <span>{live ? "Live on Primus" : "Built for Primus"}</span>
      {live ? (
        <span className="tick" aria-hidden="true">
          <svg viewBox="0 0 12 12" fill="none">
            <path
              d="M2.4 6.2 4.7 8.4 9.6 3.4"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : null}
    </div>
  );
}
