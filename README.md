# Chainnes Studio

Build with intelligence. Automate with purpose.

Chainnes is a solarpunk creative tech studio. This repo holds two sites:

- `public/` is the marketing site for [chainnes.com](https://chainnes.com).
- `app/` is Chainnes Studio for [app.chainnes.com](https://app.chainnes.com).

## Local

```bash
npm install
npm run dev
npm run db:local
npm run dev:app
```

## Prices and limits

Edit `shared/pricing.js`, then run `npm run sync-config`.

## Deploy

The marketing site keeps the existing `chainnes` deploy on `main`.

The app is a separate Cloudflare Pages project named `chainnes-app`. Bind D1 database `chainnes-app` as `DB`, apply `app/migrations`, and attach `app.chainnes.com`.

See `docs/` for setup, architecture, and the walkthrough.
