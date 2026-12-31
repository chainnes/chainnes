import { json } from "../../_lib/http.js";
import { userFromRequest } from "../../_lib/session.js";
import { usageCount } from "../../_lib/limits.js";
import { planFor } from "../../../shared/pricing.js";

export async function onRequestGet({ request, env }) {
  const user = await userFromRequest(env.DB, request);
  if (!user) return json({ user: null });
  const used = await usageCount(env.DB, user.id);
  const plan = planFor(user.plan);
  return json({
    user,
    usage: {
      used,
      limit: plan.publishOrExportPerMonth
    }
  });
}
