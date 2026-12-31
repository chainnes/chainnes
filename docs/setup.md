# Setup

## What already exists

The marketing deploy is the existing `chainnes` project.

## What still needs creating

This environment cannot call the Cloudflare API, so these resources were not created here:

1. Pages project `chainnes-app`
2. D1 database `chainnes-app`
3. Pages binding: variable name `DB`, database `chainnes-app`
4. Workers AI binding: variable name `AI`
5. Optional secret `RESEND_API_KEY` and optional `RESEND_FROM` for email alerts
6. Custom domain `app.chainnes.com` on the `chainnes-app` project
7. Apply migrations: `npx wrangler d1 migrations apply chainnes-app --remote --config app/wrangler.jsonc`

After `wrangler d1 create chainnes-app`, put the real database id in `app/wrangler.jsonc`.

## Local app

```bash
npm install
npm run db:local
npm run dev:app
```
