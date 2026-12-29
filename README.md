# PharmaCare — Pharmacy E-Commerce Platform

A working foundation for a Kenyan pharmacy e-commerce platform, built entirely on
Cloudflare's stack so it deploys with no separate servers to manage:

- **Frontend** — React + TypeScript + Tailwind, deployed to **Cloudflare Pages**
- **Backend** — Hono API running on **Cloudflare Workers**
- **Database** — **Cloudflare D1** (SQLite at the edge): medicines, categories, users, orders, prescriptions
- **File storage** — **Cloudflare R2**: uploaded prescription images/PDFs
- **Auth** — JWT, PBKDF2 password hashing (Web Crypto, no native deps)
- **Payments** — order flow wired up, with an M-Pesa Daraja STK-push stub ready
  for your real credentials (`backend/src/mpesa.ts`)

## What's actually implemented

The original brief listed several hundred features (AI symptom checkers, telemedicine
video calls, multi-branch SaaS, native mobile apps, etc.). That's a multi-team,
multi-year product — no single build produces all of it responsibly. What's here is a
real, deployable MVP covering the core commerce and compliance loop, architected so
every other feature on your list has an obvious home to be added later:

**Built now:**
- Product catalog with categories, search, product detail pages
- Cart, checkout, and order history
- Prescription upload (to R2) + pharmacist approval queue
- Customer / Pharmacist / Admin dashboards with role-based access
- JWT auth (register/login), M-Pesa order flow scaffolding
- Admin: revenue/orders/customers stats, low-stock alerts, order status management

**Scaffolded for you to extend:** AI features, telemedicine, multi-branch inventory,
loyalty/marketing automation, native apps, and everything else in the "Advanced
Features" list — each maps cleanly onto a new route in `backend/src/index.ts` and a
new table in `migrations/`.

## Project structure

```
pharmacare/
├── backend/            Cloudflare Worker API (Hono)
│   ├── src/index.ts    All API routes
│   ├── src/auth.ts     JWT + password hashing
│   ├── src/mpesa.ts    M-Pesa Daraja stub
│   ├── migrations/     D1 schema + seed data
│   └── wrangler.toml
└── frontend/            React app (Cloudflare Pages)
    ├── src/pages/       Home, Shop, Product, Cart, Checkout, Dashboards…
    ├── src/context/     Auth + Cart state
    └── wrangler.toml not needed — deployed via `wrangler pages deploy`
```

## Local review only

Use Node.js 22 (current LTS), and do not connect production credentials.

```bash
cd backend
npm ci
npx tsc --noEmit
npm test
npm run build       # Wrangler dry run, never deploys
npm run db:migrate:local  # local D1 only, synthetic fixtures
```

```bash
cd frontend
npm ci
npm test
npm run build
```

Production rollout is explicitly blocked until the actual Cloudflare target, schema,
migration ledger, backup/restore, privacy controls and clinical workflows have
been reviewed. Do not connect this review branch to auto-deployments. No real
payment or shipping provider is enabled by this release.

## Regulatory note

This is a technical scaffold, not legal advice. Before going live in Kenya, confirm
your platform's compliance with the Pharmacy and Poisons Board (PPB) requirements
for online pharmacies, prescription verification, and controlled substances.

### Security review release (not deployed)
- Apply numbered migrations through an audited migration ledger; confirm which historical D1 migrations actually ran before any rollout. Rehearse a backup/restore and migration against synthetic data. Never execute 0006/0007 ALTER statements twice manually.
- Migration 0003 now ignores duplicate primary IDs only, preserving existing seed rows. Migration 0007 adds independent manual-review evidence; legacy automatically verified pharmacies remain untrusted until reviewed. Admin verification endpoints are restricted to admins; an admin must independently verify the PPB license and record the evidence before setting verified=true.
- Pharmacy-authored listings require a prescription by default; only authorized staff can classify them otherwise. Prescription checkout is paused (even with an approved, owner-scoped prescription) pending medicine- and quantity-specific pharmacist approval implementation. Uploaded files still require private storage and a reviewed pharmacist access/retention process.
- Seller order detail and list intentionally omit customer addresses, names and prescription information. Pending order requests do not take payments or initiate delivery. No live payment or fulfilment is enabled; payment references are preferences only.
- Do not merge or deploy until the Cloudflare target variant, production schema and migration ledger have been independently reconciled and the health-data/privacy review is complete.

### Separate Cloudflare static Worker target: phamacare
The root `wrangler.jsonc` config belongs to the separate static-only Worker,
`phamacare` (not the `pharmacare-api` backend and not Pages). It serves only the
compiled `frontend/dist` directory, with SPA fallback. It has no D1, R2 or API
binding. The custom build refuses to proceed unless `VITE_API_URL` is set to an
explicit HTTPS origin. Only configure the reviewed backend after its schema,
licenses and privacy checks have been approved; this branch is not a deployment.

For a local, credential-free synthetic build/dry run only:

```bash
npm --prefix backend ci
npm --prefix frontend ci
VITE_API_URL=https://api.example.invalid WRANGLER_SEND_METRICS=false   backend/node_modules/.bin/wrangler deploy --dry-run --config wrangler.jsonc
```

The example.invalid URL deliberately does not resolve and is not a live service.
