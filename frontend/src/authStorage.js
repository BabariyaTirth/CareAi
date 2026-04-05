const TOKEN_KEY = "careai_token";
const LAST_EMAIL_KEY = "careai_last_email";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Remember last successful email so sign-in is faster next visit (server still verifies password). */
export function getRememberedEmail() {
  return localStorage.getItem(LAST_EMAIL_KEY) ?? "";
}

export function setRememberedEmail(email) {
  if (email != null && String(email).trim()) {
    localStorage.setItem(LAST_EMAIL_KEY, String(email).trim().toLowerCase());
  }
}
