import { useEffect, useState } from "react";
import { clearToken, fetchMe, getToken } from "./api.js";
import AuthScreen from "./AuthScreen.jsx";
import Dashboard from "./Dashboard.jsx";
import Profile from "./Profile.jsx";
import Analytics from "./Analytics.jsx";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [welcomeNote, setWelcomeNote] = useState(null);
  const [mainView, setMainView] = useState("dashboard");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) clearToken();
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthSuccess = (u, meta) => {
    setUser(u);
    if (meta?.justRegistered) {
      setWelcomeNote(
        "Your account is saved on the server. Next time, open Sign in and use the same email and password."
      );
    } else {
      setWelcomeNote(null);
    }
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setMainView("dashboard");
  };

  if (booting) {
    return (
      <div className="auth-page">
        <p className="boot-msg">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onSuccess={handleAuthSuccess} />;
  }

  if (mainView === "analytics") {
    return (
      <Analytics
        user={user}
        onLogout={handleLogout}
        onBack={() => setMainView("dashboard")}
      />
    );
  }

  if (mainView === "profile") {
    return (
      <Profile
        user={user}
        onBack={() => setMainView("dashboard")}
        onUserUpdate={setUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
      onOpenProfile={() => setMainView("profile")}
      onOpenAnalytics={() => setMainView("analytics")}
      welcomeNote={welcomeNote}
      onDismissWelcome={() => setWelcomeNote(null)}
    />
  );
}
