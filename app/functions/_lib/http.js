export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });
}

export function error(message, status = 400) {
  return json({ error: message }, status);
}

export function clientIp(request) {
  return request.headers.get("cf-connecting-ip") || "local";
}

export function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const url = new URL(request.url);
  try {
    return new URL(origin).host === url.host;
  } catch {
    return false;
  }
}

export async function readJson(request, maxBytes = 200000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("Payload too large");
  if (!text) return {};
  return JSON.parse(text);
}
