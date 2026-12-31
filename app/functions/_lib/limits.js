import { monthKey, planFor } from "../../shared/pricing.js";
import { newId } from "./crypto.js";

export async function usageCount(db, userId) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS n FROM usage_events WHERE user_id = ? AND month_key = ?"
  ).bind(userId, monthKey()).first();
  return row ? row.n : 0;
}

export async function assertPublishQuota(db, user) {
  const plan = planFor(user.plan);
  if (plan.publishOrExportPerMonth == null) return null;
  const used = await usageCount(db, user.id);
  if (used >= plan.publishOrExportPerMonth) {
    return `Free includes ${plan.publishOrExportPerMonth} publish or HTML export each month.`;
  }
  return null;
}

export async function recordUsage(db, userId, kind, storyId) {
  await db.prepare(
    "INSERT INTO usage_events (id, user_id, month_key, kind, story_id, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(newId(), userId, monthKey(), kind, storyId || null, new Date().toISOString()).run();
}

export async function rateLimit(db, key, limit, windowMs) {
  const now = Date.now();
  const row = await db.prepare("SELECT count, window_start FROM auth_attempts WHERE key = ?").bind(key).first();
  if (!row || now - Date.parse(row.window_start) > windowMs) {
    await db.prepare(
      "INSERT INTO auth_attempts (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start"
    ).bind(key, new Date(now).toISOString()).run();
    return false;
  }
  if (row.count >= limit) return true;
  await db.prepare("UPDATE auth_attempts SET count = count + 1 WHERE key = ?").bind(key).run();
  return false;
}
