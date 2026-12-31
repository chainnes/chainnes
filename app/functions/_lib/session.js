import { sha256, randomToken, newId } from "./crypto.js";

const COOKIE = "chainnes_session";
const MAX_AGE = 60 * 60 * 24 * 14;

export function cookieHeader(request, token, clear = false) {
  const host = new URL(request.url).hostname;
  const parts = [
    `${COOKIE}=${clear ? "" : token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    clear ? "Max-Age=0" : `Max-Age=${MAX_AGE}`
  ];
  if (host === "app.chainnes.com") parts.push("Domain=app.chainnes.com");
  if (new URL(request.url).protocol === "https:") parts.push("Secure");
  return parts.join("; ");
}

export function readSessionToken(request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)chainnes_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export async function createSession(db, userId) {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + MAX_AGE * 1000);
  await db.prepare(
    "INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(newId(), userId, await sha256(token), expires.toISOString(), now.toISOString()).run();
  return token;
}

export async function userFromRequest(db, request) {
  const token = readSessionToken(request);
  if (!token) return null;
  const row = await db.prepare(
    `SELECT users.id, users.email, users.plan
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = ? AND sessions.expires_at > ?`
  ).bind(await sha256(token), new Date().toISOString()).first();
  return row || null;
}

export async function destroySession(db, request) {
  const token = readSessionToken(request);
  if (!token) return;
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
}
