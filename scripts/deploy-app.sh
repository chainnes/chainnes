#!/usr/bin/env bash
# Deploy the Chainnes app to Cloudflare Pages project chainnes-app.
# Creates the D1 database if it is missing, writes the real database id into
# app/wrangler.jsonc for this deploy, applies migrations, then uploads Pages.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "::error::Missing repo secret CLOUDFLARE_API_TOKEN on chainnes/chainnes. Add it in GitHub Settings → Secrets and variables → Actions."
  exit 1
fi
if [ -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]; then
  echo "::error::Missing repo secret CLOUDFLARE_ACCOUNT_ID on chainnes/chainnes. Expected account 078c2c1d4c92050dc70ab1eea3b62941."
  exit 1
fi

echo "Ensuring D1 database chainnes-app exists"
INFO_JSON=""
if ! INFO_JSON="$(npx wrangler d1 info chainnes-app --json 2>/tmp/d1-info.err)"; then
  echo "D1 database chainnes-app was not found. Creating it."
  npx wrangler d1 create chainnes-app --location apac --update-config=false
  INFO_JSON="$(npx wrangler d1 info chainnes-app --json)"
fi

DB_ID="$(node -e '
  const info = JSON.parse(process.argv[1]);
  const id = info.uuid || info.database_id || info.id || (info.result && (info.result.uuid || info.result.database_id));
  if (!id) {
    console.error("Could not read D1 database id from wrangler output");
    process.exit(1);
  }
  process.stdout.write(id);
' "$INFO_JSON")"

echo "Using D1 database id ${DB_ID}"

node -e '
  const fs = require("fs");
  const path = "app/wrangler.jsonc";
  const id = process.argv[1];
  let text = fs.readFileSync(path, "utf8");
  if (!/"database_id"\s*:/.test(text)) {
    console.error("app/wrangler.jsonc is missing database_id");
    process.exit(1);
  }
  text = text.replace(/"database_id"\s*:\s*"[^"]+"/, `"database_id": "${id}"`);
  fs.writeFileSync(path, text);
' "$DB_ID"

echo "Applying D1 migrations"
npx wrangler d1 migrations apply chainnes-app --remote --config app/wrangler.jsonc

echo "Deploying Pages project chainnes-app"
cd "$ROOT/app"
npx wrangler pages deploy public --project-name chainnes-app --branch main --commit-dirty=true
