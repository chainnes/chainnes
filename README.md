# Chainnes

Build with intelligence. Automate with purpose.

Chainnes is a no-code app. Anyone can build small solarpunk tech tools by chaining blocks: data in, do something, result out.

- `public/` is the marketing site for [chainnes.com](https://chainnes.com).
- `app/` is the builder for [app.chainnes.com](https://app.chainnes.com).

## Local

```bash
npm install
npm run sync-config
npm run db:local
npm run dev
npm run dev:app
```

## Prices and limits

Edit `shared/pricing.js`, then run `npm run sync-config`.

## Data notes

Open-Meteo's free API is for non-commercial use. Chainnes does not block those calls. See [Open-Meteo terms](https://open-meteo.com/en/terms).

Eco cost numbers are estimates. See `docs/eco-cost.md`.

Email alerts send through Resend only when `RESEND_API_KEY` is set. Otherwise the email block stays hidden.

## Deploy

The marketing site keeps the existing `chainnes` deploy on `main`.

The app is Cloudflare Pages project `chainnes-app` at [app.chainnes.com](https://app.chainnes.com). Pushes to `main` deploy it through `.github/workflows/deploy-app.yml`. That workflow needs repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. It creates D1 `chainnes-app` if needed, binds `DB` and Workers AI `AI`, and applies migrations.

See `docs/` for setup, architecture, the walkthrough, and [ROADMAP.md](docs/ROADMAP.md).
