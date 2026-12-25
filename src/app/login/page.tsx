"use client";

import { useEffect, useState } from "react";
import { readIdentity, writeIdentity, type DeskIdentity } from "@/lib/identity";

type EthereumProvider = {
  request: (args: { method: string }) => Promise<string[]>;
  isMetaMask?: boolean;
  isRabby?: boolean;
  isCoinbaseWallet?: boolean;
  isTrust?: boolean;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
    bitkeep?: { ethereum?: EthereumProvider };
    coinbaseWalletExtension?: EthereumProvider;
  }
}

const WALLETS = [
  {
    id: "metamask",
    name: "MetaMask",
    icon: "/wallets/metamask.svg",
    download: "https://metamask.io/download/",
    provider: () => (window.ethereum?.isMetaMask ? window.ethereum : null),
  },
  {
    id: "rabby",
    name: "Rabby",
    icon: "/wallets/rabby.svg",
    download: "https://rabby.io/",
    provider: () => (window.ethereum?.isRabby ? window.ethereum : null),
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    icon: "/wallets/coinbase.png",
    download: "https://www.coinbase.com/wallet/downloads",
    provider: () =>
      window.coinbaseWalletExtension ??
      (window.ethereum?.isCoinbaseWallet ? window.ethereum : null),
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    icon: "/wallets/bitget.png",
    download: "https://web3.bitget.com/en/wallet-download",
    provider: () => window.bitkeep?.ethereum ?? null,
  },
  {
    id: "trust",
    name: "Trust Wallet",
    icon: "/wallets/trust.png",
    download: "https://trustwallet.com/download",
    provider: () => (window.ethereum?.isTrust ? window.ethereum : null),
  },
];

export default function LoginPage() {
  const [identity, setIdentity] = useState<DeskIdentity | null>(null);
  const [discord, setDiscord] = useState("");
  const [gmail, setGmail] = useState("");
  const [handle, setHandle] = useState("");
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    setIdentity(readIdentity());
  }, []);

  function save(next: DeskIdentity) {
    writeIdentity(next);
    setIdentity(next);
    setNote(`${next.label} is now attached to this browser.`);
  }

  async function connectWallet(wallet: (typeof WALLETS)[number]) {
    const provider = wallet.provider();
    if (!provider) {
      window.open(wallet.download, "_blank", "noopener,noreferrer");
      setNote(`${wallet.name} is not installed here. The official download page is open.`);
      return;
    }
    try {
      const accounts = await provider.request({ method: "eth_requestAccounts" });
      const account = accounts[0];
      if (!account) throw new Error("No account returned.");
      save({
        kind: "wallet",
        label: wallet.name,
        value: account,
      });
    } catch {
      setNote(`${wallet.name} did not return an account.`);
    }
  }

  function connectDiscord(event: React.FormEvent) {
    event.preventDefault();
    const value = discord.trim();
    if (!/^[\w.]{2,32}$/.test(value) && !/^\d{15,22}$/.test(value)) {
      setNote("Enter a Discord UID or username.");
      return;
    }
    save({ kind: "discord", label: "Discord", value });
  }

  function connectGmail(event: React.FormEvent) {
    event.preventDefault();
    const value = gmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setNote("Enter a full email address.");
      return;
    }
    save({ kind: "gmail", label: "Gmail", value });
  }

  function connectX(event: React.FormEvent) {
    event.preventDefault();
    const value = handle.trim().replace(/^@/, "");
    if (!/^[A-Za-z0-9_]{1,15}$/.test(value)) {
      setNote("Enter an X handle.");
      return;
    }
    save({ kind: "x", label: "X", value: `@${value}` });
  }

  return (
    <div className="space-y-6">
      <section className="fade-up">
        <p className="text-sm font-semibold text-[var(--mint)] sm:text-base">Account</p>
        <h1 className="display mt-3 text-4xl font-extrabold tracking-tight text-[var(--heading)] sm:text-5xl">Keep a name on this session</h1>
        <p className="hero-sub mt-4 max-w-2xl">
          Sign-in only labels the inspector in this browser. Route lookups and receipts stay
          available without it. Wallet buttons use the official apps when they are installed,
          and otherwise open the download page.
        </p>
      </section>

      {identity ? (
        <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="body-copy">
            Connected as <span className="mono font-semibold">{identity.value}</span> via {identity.label}
          </p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              writeIdentity(null);
              setIdentity(null);
              setNote("Account label cleared.");
            }}
          >
            Clear
          </button>
        </div>
      ) : null}

      <section className="panel p-5">
        <h2 className="display text-xl font-bold text-[var(--heading)] sm:text-2xl">Connect Wallet</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {WALLETS.map((wallet) => (
            <button
              key={wallet.id}
              type="button"
              className="wallet-btn"
              onClick={() => void connectWallet(wallet)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={wallet.icon} alt="" />
              <span>{wallet.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <form className="panel space-y-3 p-5" onSubmit={connectDiscord}>
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/social/discord.svg" alt="" width={22} height={22} />
            <h2 className="text-xl font-bold text-[var(--heading)] sm:text-2xl">Discord</h2>
          </div>
          <input
            className="field"
            value={discord}
            onChange={(event) => setDiscord(event.target.value)}
            placeholder="UID or username"
            aria-label="Discord UID or username"
          />
          <button className="btn btn-ghost w-full" type="submit">
            Connect Discord
          </button>
        </form>
        <form className="panel space-y-3 p-5" onSubmit={connectGmail}>
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/social/gmail.svg" alt="" width={22} height={22} />
            <h2 className="text-xl font-bold text-[var(--heading)] sm:text-2xl">Gmail</h2>
          </div>
          <input
            className="field"
            value={gmail}
            onChange={(event) => setGmail(event.target.value)}
            placeholder="name@gmail.com"
            aria-label="Gmail address"
          />
          <button className="btn btn-ghost w-full" type="submit">
            Connect Gmail
          </button>
        </form>
        <form className="panel space-y-3 p-5" onSubmit={connectX}>
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/social/x.svg" alt="" width={22} height={22} />
            <h2 className="text-xl font-bold text-[var(--heading)] sm:text-2xl">X handle</h2>
          </div>
          <input
            className="field"
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="@handle"
            aria-label="X handle"
          />
          <button className="btn btn-ghost w-full" type="submit">
            Connect X
          </button>
        </form>
      </section>
      {note ? <p className="body-copy">{note}</p> : null}
    </div>
  );
}
