import { assertSameOrigin, error, json, readJson } from "../_lib/http.js";
import { userFromRequest } from "../_lib/session.js";
import { rateLimit } from "../_lib/limits.js";
import { estimateEco, estimateTokens } from "../../shared/eco.js";

const MODEL = "@cf/ibm-granite/granite-4.0-h-micro";

export async function onRequestPost({ request, env }) {
  if (!assertSameOrigin(request)) return error("Bad origin", 403);
  const user = await userFromRequest(env.DB, request);
  if (!user) return error("Log in required.", 401);
  if (await rateLimit(env.DB, `ai:${user.id}`, 20, 15 * 60 * 1000)) {
    return error("Too many summaries. Try again later.", 429);
  }
  let body;
  try {
    body = await readJson(request, 8000);
  } catch {
    return error("Invalid request");
  }
  const prompt = String(body.prompt || "").trim().slice(0, 1800);
  if (!prompt) return error("Nothing to summarize.");

  if (env.AI) {
    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: "Write two short sentences. No warnings that claim to be official." },
          { role: "user", content: prompt }
        ]
      });
      const text = String(result.response || result.result || "").trim();
      const inputTokens = Number(result.usage?.prompt_tokens) || estimateTokens(prompt);
      const outputTokens = Number(result.usage?.completion_tokens) || estimateTokens(text);
      return json({
        summary: text || localSummary(prompt),
        source: "workers-ai",
        model: MODEL,
        inputTokens,
        outputTokens,
        eco: estimateEco({ model: "workers-ai", inputTokens, outputTokens, calls: 1 })
      });
    } catch {
      // Fall through to the local brief when the binding is missing or the model fails.
    }
  }

  const summary = localSummary(prompt);
  return json({
    summary,
    source: "local",
    model: "local",
    inputTokens: 0,
    outputTokens: 0,
    eco: estimateEco({ model: "workers-ai", inputTokens: 0, outputTokens: 0, calls: 0 })
  });
}

function localSummary(prompt) {
  return prompt.split("\n").filter(Boolean).slice(0, 3).join(" ");
}
