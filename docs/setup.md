# Setup

## What already exists

The marketing deploy is the existing `chainnes` project.

## App deploy

The Pages project `chainnes-app` and custom domain `app.chainnes.com` are created in Cloudflare account `078c2c1d4c92050dc70ab1eea3b62941`.

On every push to `main`, `.github/workflows/deploy-app.yml` runs `scripts/deploy-app.sh`. That script:

1. Fails if `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` is missing from the repo Actions secrets
2. Creates D1 database `chainnes-app` if it does not exist
3. Writes the real D1 id into `app/wrangler.jsonc` for the deploy
4. Applies `app/migrations`
5. Runs `wrangler pages deploy` to project `chainnes-app`, which binds D1 as `DB` and Workers AI as `AI`

Optional Pages secrets: `RESEND_API_KEY` and `RESEND_FROM` for email alerts.

## Local app

```bash
npm install
npm run db:local
npm run dev:app
```
