import { json } from "../_lib/http.js";

export async function onRequestGet({ env }) {
  return json({
    email: Boolean(env.RESEND_API_KEY),
    ai: Boolean(env.AI)
  });
}
