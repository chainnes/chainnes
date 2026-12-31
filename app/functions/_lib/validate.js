export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

export function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

export function cleanTitle(value) {
  const title = String(value || "").trim().replace(/\s+/g, " ");
  if (!title || title.length > 80) return null;
  return title;
}

export function cleanStoryData(data) {
  if (!data || typeof data !== "object") return null;
  const json = JSON.stringify(data);
  if (json.length > 180000) return null;
  return json;
}
