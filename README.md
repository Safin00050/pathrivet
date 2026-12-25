# Pathrivet

Pathrivet inspects a live BGP route, shows who announces it, and keeps a receipt you can share or verify later. It reads public RIPEstat JSON and does not use a database. The receipt payload travels in the link.

## What it does

- Accepts an IPv4 or IPv6 address, or a CIDR prefix.
- Runs four checks, separately or together:
  - Prefix and ASN (`network-info`, `prefix-overview`)
  - RPKI ROA validation (`rpki-validation`)
  - RIS peer visibility (`routing-status`: RIS peers seeing the prefix, totals, first seen and last seen)
  - AS holder (`as-overview`)
- Issues a self-contained receipt at `/r/[id]#p=...`. The signed payload sits in the link fragment, so even a full audit receipt stays within browser and server URL limits.
- Verifies that receipt at `/verify`. A one-character change fails the signature check.

## Primus zkTLS

Attestations use `@primuslabs/zktls-core-sdk` in `proxytls` mode. Each RIPEstat URL is attested on its own. The results are combined into one routing bundle.

When `PATHRIVET_PRIMUS_APP_ID` and `PATHRIVET_PRIMUS_APP_SECRET` are unset, Pathrivet still fetches live RIPEstat JSON and marks the bundle `mode: "preview"`. The header badge reads **Built for Primus**. Receipt links and `/verify` work in that mode. When both values are set, every endpoint is attested with Primus, the badge switches to **Live on Primus**, and there is no preview fallback.

## Environment

Copy `.env.example` and set:

| Name | Purpose |
| --- | --- |
| `PATHRIVET_PRIMUS_APP_ID` | Primus application id |
| `PATHRIVET_PRIMUS_APP_SECRET` | Primus application secret |
| `PATHRIVET_TOKEN_SECRET` | HMAC secret for pending lookups and receipt links |

If `PATHRIVET_TOKEN_SECRET` is unset, preview mode signs pending lookups and receipt links with a stable key so separate server processes can still verify them. Set a unique value of at least 32 characters in any deployed environment. When that value is set, Pathrivet always uses it.

## Local run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy on Vercel

1. Import this repository into Vercel.
2. Keep the default Next.js build settings (`npm run build`).
3. Add `PATHRIVET_TOKEN_SECRET` and, when you are ready for live Primus signing, `PATHRIVET_PRIMUS_APP_ID` and `PATHRIVET_PRIMUS_APP_SECRET`.
4. Deploy. `/api/attest` is configured with `maxDuration = 300`, and `next.config.ts` traces the Primus zkTLS runtime files into the serverless bundle.

## API

- `POST /api/attest` — run one or more checks and return a bundle plus a signed `pendingToken`
- `POST /api/receipts` — turn a `pendingToken` into a shareable receipt link
- `POST /api/verify` — check a receipt URL or receipt JSON
- `GET /api/status` — RIPEstat reachability and whether Primus credentials are configured
