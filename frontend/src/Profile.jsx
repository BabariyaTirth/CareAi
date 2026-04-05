import { useEffect, useState, useRef } from "react";
import { fetchMe, updateProfile } from "./api.js";
import "./App.css";

export default function Profile({ user, onBack, onUserUpdate, onLogout }) {
  const [displayName, setDisplayName] = useState(user.display_name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const formRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (!cancelled) {
          setDisplayName(u.display_name || "");
          setPhone(u.phone || "");
        }
      })
      .catch(() => {
        /* keep form as-is */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const validatePhone = (phone) => {
    const phoneRegex = /^[+]?[\d\s\-()]{10,20}$/;
    if (phone && !phoneRegex.test(phone)) {
      setPhoneError("Please enter a valid phone number");
      return false;
    }
    setPhoneError("");
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!validatePhone(phone)) {
      return;
    }
    
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const u = await updateProfile({ display_name: displayName, phone });
      onUserUpdate(u);
      setSaved(true);
      // Auto-hide success message after 3 seconds
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || "Could not save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout profile-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1 className="brand-title">CareAI</h1>
            <p className="brand-sub">Your profile</p>
          </div>
        </div>
        <nav className="nav" aria-label="Profile navigation">
          <button type="button" className="nav-item active" disabled>
            Profile
          </button>
          <button type="button" className="nav-item" onClick={onBack}>
            ← Back to screening
          </button>
        </nav>
        <button type="button" className="btn btn-small profile-logout" onClick={onLogout}>
          Log out
        </button>
      </aside>

      <main className="main">
        <header className="main-header">
          <h2>Profile</h2>
          <p className="muted">
            Optional details for your session. We only store display name and phone in this demo
            database — not medical data.
          </p>
        </header>

        <form className="card form-card profile-form" onSubmit={onSubmit}>
          <label className="field">
            <span className="field-label">
              Email (read-only)
              <span className="field-icon" aria-hidden="true">🔒</span>
            </span>
            <input type="text" value={user.email} readOnly disabled className="input-readonly" />
          </label>
          <label className="field">
            <span className="field-label">Display name</span>
            <input
              type="text"
              autoComplete="name"
              maxLength={120}
              value={displayName}
              onChange={(ev) => setDisplayName(ev.target.value)}
              disabled={loading}
              placeholder="How we greet you in the app"
              required
            />
          </label>
          <label className={`field ${phoneError ? 'field-error' : ''}`}>
            <span className="field-label">Phone (optional)</span>
            <input
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={phone}
              onChange={(ev) => {
                setPhone(ev.target.value);
                validatePhone(ev.target.value);
              }}
              disabled={loading}
              placeholder="For your own reference only"
              className={phoneError ? 'input-error' : ''}
            />
            {phoneError && (
              <span className="field-error-message">{phoneError}</span>
            )}
          </label>

          {error && (
            <div className="banner error" role="alert">
              <span className="banner-icon">⚠️</span>
              {error}
            </div>
          )}
          {saved && !error && (
            <div className="banner success" role="status">
              <span className="banner-icon">✅</span>
              Profile saved successfully!
            </div>
          )}

          <div className="actions">
            <button type="submit" className="btn primary" disabled={loading || (phoneError !== '')}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true"></span>
                  Saving…
                </>
              ) : (
                <>
                  <span className="btn-icon" aria-hidden="true"></span>
                  Save profile
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
