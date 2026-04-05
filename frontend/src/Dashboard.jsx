import { useCallback, useMemo, useState, useEffect, useRef } from "react";
import { predict } from "./api.js";
import { DISEASES } from "./featureSchemas.js";

function emptyValues(features) {
  return features.reduce((acc, f) => {
    acc[f.key] = "";
    return acc;
  }, {});
}

export default function Dashboard({
  user,
  onLogout,
  onOpenProfile,
  welcomeNote,
  onDismissWelcome,
  onOpenAnalytics,
}) {
  const [activeId, setActiveId] = useState(DISEASES[0].id);
  const disease = useMemo(
    () => DISEASES.find((d) => d.id === activeId) || DISEASES[0],
    [activeId],
  );

  const [values, setValues] = useState(() => emptyValues(DISEASES[0].features));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const userActionsRef = useRef(null);

  const switchDisease = useCallback((id) => {
    const next = DISEASES.find((d) => d.id === id);
    if (!next) return;
    setActiveId(id);
    setValues(emptyValues(next.features));
    setResult(null);
    setError(null);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userActionsRef.current && !userActionsRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileOpen]);

  const onChange = (key, v) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    setError(null);
    setResult(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const features = {};
    for (const f of disease.features) {
      const raw = values[f.key];
      if (raw === "" || raw === null || raw === undefined) {
        setLoading(false);
        setError(`Please fill all fields (${f.label} is empty).`);
        return;
      }
      const num = Number(raw);
      if (Number.isNaN(num)) {
        setLoading(false);
        setError(`${f.label} must be a number.`);
        return;
      }
      const minV = f.min ?? 0;
      if (num < minV) {
        setLoading(false);
        setError(`${f.label} cannot be negative (minimum ${minV}).`);
        return;
      }
      features[f.key] = num;
    }

    try {
      const out = await predict(disease.endpoint, features);
      setResult(out);
    } catch (err) {
      setError(err.message || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  const confidencePct =
    result && typeof result.confidence === "number"
      ? Math.min(100, Math.max(0, result.confidence * 100)).toFixed(1)
      : null;
  const confidenceLabel =
    confidencePct !== null
      ? Number(confidencePct) < 50
        ? "Low"
        : Number(confidencePct) < 75
          ? "Moderate"
          : "High"
      : null;
  const estimatedRiskPct =
    result && typeof result.probabilityPositive === "number"
      ? Math.min(100, Math.max(0, result.probabilityPositive * 100)).toFixed(1)
      : null;

  const getInitials = (nameOrEmail) => {
    const v = (nameOrEmail || "").trim();
    if (!v) return "U";
    const parts = v.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    const local = v.split("@")[0];
    return (local.slice(0, 2) || v.slice(0, 2)).toUpperCase();
  };

  const Icon = ({ id }) => {
    const common = {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
    };
    if (id === "diabetes_mellitus") {
      return (
        <svg {...common} aria-hidden>
          <path
            d="M12 2s6 6.5 6 10a6 6 0 11-12 0c0-3.5 6-10 6-10z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="14" r="1.5" />
        </svg>
      );
    }
    if (id === "hypertension") {
      return (
        <svg {...common} aria-hidden>
          <path
            d="M3 12h6l2 3 4-6 2 3h4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (id === "heart_disease") {
      return (
        <svg {...common} aria-hidden>
          <path
            d="M20.8 6.6a5 5 0 00-7.1 0L12 8.3l-1.7-1.7a5 5 0 00-7.1 7.1L12 21l8.8-8.3a5 5 0 000-6.1z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (id === "anemia") {
      return (
        <svg {...common} aria-hidden>
          <path
            d="M12 3s5 5 5 8a5 5 0 11-10 0c0-3 5-8 5-8z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    return (
      <svg {...common} aria-hidden>
        <circle
          cx="12"
          cy="12"
          r="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <h1 className="brand-title">CareAI</h1>
            <p className="brand-sub">Clinical decision support preview</p>
          </div>
        </div>

        <nav className="nav" aria-label="Disease selection">
          <button
            type="button"
            className="nav-item"
            onClick={onOpenAnalytics}
          >
            <span className="nav-icon" aria-hidden>
              📊
            </span>
            <span className="nav-label">Analytics</span>
          </button>
          {DISEASES.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`nav-item ${d.id === activeId ? "active" : ""}`}
              onClick={() => switchDisease(d.id)}
            >
              <span className="nav-icon" aria-hidden>
                <Icon id={d.id} />
              </span>
              <span className="nav-label">{d.label}</span>
            </button>
          ))}
        </nav>

        <p className="disclaimer">
          This tool provides AI-assisted screening results and is not a medical
          diagnosis.
        </p>

        <div className="user-bar">
          <div className="user-top">
            <div className="user-avatar-wrapper">
              <div className="user-avatar-fallback" aria-hidden>
                {getInitials(user.display_name || user.email)}
              </div>
              <span className="user-status online" aria-hidden />
            </div>

            <button
              type="button"
              className="user-info-toggle"
              onClick={() => setProfileOpen((s) => !s)}
              aria-expanded={profileOpen}
            >
              <span className="user-email" title={user.email}>
                {user.display_name ? (
                  <>
                    <span className="user-display">{user.display_name}</span>
                    <span className="user-email-sub">{user.email}</span>
                  </>
                ) : (
                  <span className="user-display">{user.email}</span>
                )}
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="caret"
                aria-hidden
              >
                <path
                  d="M6 9l6 6 6-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              className="user-actions"
              aria-hidden={!profileOpen}
              ref={userActionsRef}
            >
              <button
                type="button"
                className="btn btn-small"
                onClick={onOpenProfile}
              >
                Profile
              </button>
              <button
                type="button"
                className="btn btn-small"
                onClick={onLogout}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        {welcomeNote && (
          <div className="banner info" role="status">
            <p className="welcome-text">{welcomeNote}</p>
            <button
              type="button"
              className="btn btn-small dismiss-welcome"
              onClick={onDismissWelcome}
            >
              Dismiss
            </button>
          </div>
        )}

        <header className="main-header">
          <h2>{disease.label}</h2>
          <p className="muted">{disease.description}</p>
        </header>

        <form className="card form-card" onSubmit={onSubmit}>
          <div className="grid">
            {disease.features.map((f) => (
              <label key={f.key} className="field">
                <span className="field-label">{f.label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={f.min ?? 0}
                  step={f.step || "any"}
                  placeholder={f.placeholder ?? ""}
                  value={values[f.key]}
                  onChange={(ev) => onChange(f.key, ev.target.value)}
                  disabled={loading}
                />
              </label>
            ))}
          </div>

          <div className="actions">
            <button type="submit" className="btn primary" disabled={loading}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                style={{ marginRight: 8 }}
                aria-hidden
              >
                <path
                  d="M3 17v1a3 3 0 003 3h12a3 3 0 003-3V7a3 3 0 00-3-3H8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 10l5 5 5-10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {loading ? "Running model…" : "Predict"}
            </button>
          </div>
        </form>

        {error && (
          <div className="banner error" role="alert">
            {error}
          </div>
        )}

        {result !== null && !error && (
          <div
            className={`banner success ${result.prediction === 1 ? "warn" : ""}`}
          >
            <p className="result-simple">
              <strong>Result:</strong>{" "}
              {result.prediction === 0
                ? "Low risk detected"
                : "High risk detected"}
            </p>

            {confidencePct !== null && (
              <>
                <p className="result-confidence">
                  <strong>Confidence:</strong> {confidenceLabel} (
                  {confidencePct}%)
                </p>

                {estimatedRiskPct !== null && (
                  <p className="result-estimated">
                    <strong>Estimated risk:</strong> {estimatedRiskPct}%
                  </p>
                )}
              </>
            )}

            <p className="result-checkup-note">
              This is an AI-generated screening score, not a diagnosis. Please
              visit a doctor or clinic for a proper check-up and any tests you
              may need.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
