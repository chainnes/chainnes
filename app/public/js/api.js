async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function requireUser() {
  const data = await api("/api/auth/me");
  if (!data.user) {
    location.href = "/login/";
    return null;
  }
  return data;
}
