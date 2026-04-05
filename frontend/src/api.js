import { clearToken, getToken, setRememberedEmail, setToken } from "./authStorage.js";

const getBaseUrl = () => {
  const v = import.meta.env.VITE_API_URL;
  if (v && String(v).trim()) {
    return String(v).replace(/\/$/, "");
  }
  return "";
};

function authHeaders(extra = {}) {
  const t = getToken();
  return {
    ...extra,
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
  };
}

/**
 * Read body as text once, then parse JSON. Explains HTML / proxy mistakes clearly.
 */
async function readJsonResponse(res) {
  const raw = await res.text();
  const trimmed = raw.trim();
  if (!trimmed) {
    if (!res.ok) {
      throw new Error(
        "No response from API (HTTP " +
          res.status +
          "). Start Flask and keep it running: open a terminal, run " +
          "`cd CareAI\\\\backend` then `python app.py`, wait until you see \"Running on http://127.0.0.1:5000\". " +
          "In the browser open http://127.0.0.1:5000/health — it must show JSON. " +
          "Then use the Vite URL (npm run dev), not file://."
      );
    }
    return null;
  }

  const looksHtml =
    /^<!doctype html/i.test(trimmed) ||
    /^<html/i.test(trimmed) ||
    (res.headers.get("content-type") || "").toLowerCase().includes("text/html");

  if (looksHtml) {
    throw new Error(
      "The app received a web page instead of API data. Start Flask on port 5000, then use " +
        "`npm run dev` (or `npm run preview`) so /auth is proxied. Or set VITE_API_URL=http://127.0.0.1:5000 in .env and rebuild."
    );
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    throw new Error(
      `Server returned non-JSON (${res.status}): ${trimmed.slice(0, 160)}${trimmed.length > 160 ? "…" : ""}`
    );
  }
}

export { clearToken, getToken, setToken };
export { getRememberedEmail, setRememberedEmail } from "./authStorage.js";

export async function register(email, password) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await readJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!data?.token || !data?.user) {
    throw new Error("Invalid register response.");
  }
  setToken(data.token);
  setRememberedEmail(data.user.email);
  return data.user;
}

export async function login(email, password) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await readJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!data?.token || !data?.user) {
    throw new Error("Invalid login response.");
  }
  setToken(data.token);
  setRememberedEmail(data.user.email);
  return data.user;
}

export async function fetchMe() {
  const base = getBaseUrl();
  const res = await fetch(`${base}/auth/me`, {
    headers: authHeaders(),
  });
  const data = await readJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!data?.user) {
    throw new Error("Invalid profile response.");
  }
  setRememberedEmail(data.user.email);
  return data.user;
}

export async function updateProfile({ display_name, phone }) {
  const base = getBaseUrl();
  const res = await fetch(`${base}/auth/profile`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      display_name: display_name ?? "",
      phone: phone ?? "",
    }),
  });
  const data = await readJsonResponse(res);
  if (res.status === 401) {
    clearToken();
    throw new Error(data?.error || "Session expired. Please sign in again.");
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!data?.user) {
    throw new Error("Invalid profile response.");
  }
  return data.user;
}

/**
 * POST prediction — requires stored JWT (user must be logged in).
 */
export async function predict(endpoint, featuresObject) {
  const base = getBaseUrl();
  const url = `${base}${endpoint}`;
  const res = await fetch(url, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ features: featuresObject }),
  });

  const data = await readJsonResponse(res);

  if (res.status === 401) {
    clearToken();
    throw new Error(data?.error || "Session expired. Please sign in again.");
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.detail || `Request failed (${res.status})`);
  }

  if (typeof data.prediction !== "number" && typeof data.prediction !== "boolean") {
    throw new Error("Invalid response: missing prediction.");
  }

  const clamp01 = (p) =>
    typeof p === "number" && !Number.isNaN(p) ? Math.min(1, Math.max(0, p)) : null;

  return {
    prediction: Number(data.prediction),
    probabilityPositive: clamp01(data.probability_positive),
    confidence: clamp01(data.confidence),
  };
}
