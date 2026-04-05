import { useState } from "react";
import { getRememberedEmail, login, register } from "./api.js";

export default function AuthScreen({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState(() => getRememberedEmail());
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggleMode = () => {
    setMode((m) => (m === "login" ? "signup" : "login"));
    setError(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user =
        mode === "login" ? await login(email, password) : await register(email, password);
      onSuccess(user, { justRegistered: mode !== "login" });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="brand auth-brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1 className="brand-title">CareAI</h1>
            <p className="brand-sub">{mode === "login" ? "Sign in" : "Create an account"}</p>
          </div>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <label className="field">
            <span className="field-label">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              disabled={loading}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Password</span>
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              disabled={loading}
              minLength={mode === "signup" ? 8 : undefined}
              required
            />
          </label>

          {mode === "signup" && (
            <p className="auth-hint">
              Your email and a hashed password are stored in the server database so you can sign in
              again anytime.
            </p>
          )}

          {error && (
            <div className="banner error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn primary auth-submit" disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? (
            <>
              No account?{" "}
              <button type="button" className="link-btn" onClick={toggleMode}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button type="button" className="link-btn" onClick={toggleMode}>
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
