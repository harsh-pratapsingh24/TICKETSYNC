import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthError from "../components/AuthError";
import AuthShell from "../components/AuthShell";
import AuthSuccess from "../components/AuthSuccess";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../context/AuthContext";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

export default function LoginPage() {
  const { login, loginWithGoogle, forgotPassword, loading } = useAuth();
  const navigate = useNavigate();
  useAuthRedirect();

  const [tab, setTab] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [adminRemember, setAdminRemember] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [showMobileBrand, setShowMobileBrand] = useState(false);

  useEffect(() => {
    const update = () => setShowMobileBrand(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const goHome = (target = tab) => {
    navigate(target === "admin" ? "/admin" : "/user", { replace: true });
  };

  const handleUserSignIn = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await login(email, password);
      void remember;
      goHome("user");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSignIn = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await login(adminEmail, adminPassword);
      void adminRemember;
      goHome("admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setSuccess("");
    setGoogleBusy(true);
    try {
      await loginWithGoogle();
      goHome(tab);
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleForgotPassword = async (targetEmail) => {
    setError("");
    setSuccess("");
    if (!targetEmail.trim()) {
      setError("Enter your email above, then click Forgot Password.");
      return;
    }
    try {
      await forgotPassword(targetEmail);
      setSuccess("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <span className="material-symbols-outlined auth-spin">progress_activity</span>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <AuthShell>
      <div className="auth-toggle-wrapper">
        <button
          type="button"
          className={`toggle-btn${tab === "user" ? " active" : ""}`}
          onClick={() => { setTab("user"); setError(""); setSuccess(""); }}
        >
          User Sign In
        </button>
        <button
          type="button"
          className={`toggle-btn${tab === "admin" ? " active" : ""}`}
          onClick={() => { setTab("admin"); setError(""); setSuccess(""); }}
        >
          Admin Sign In
        </button>
      </div>

      {tab === "user" && (
        <div className="auth-card">
          {showMobileBrand && (
            <div className="mobile-brand" style={{ display: "flex" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: "'FILL' 1" }}>
                confirmation_number
              </span>
              <span style={{ fontSize: 18, fontWeight: 800 }}>TicketSync</span>
            </div>
          )}

          <div style={{ marginBottom: 28 }}>
            <h2 className="auth-title">Welcome Back</h2>
            <p className="auth-subtitle">Sign in to your TicketSync workspace.</p>
          </div>

          <AuthError message={error} />
          <AuthSuccess message={success} />

          <form onSubmit={handleUserSignIn} className="auth-form">
            <div className="auth-field">
              <label className="form-label" htmlFor="email">Institutional Email</label>
              <div className="auth-input-wrap">
                <span className="material-symbols-outlined auth-input-icon">mail</span>
                <input
                  className="auth-input"
                  id="email"
                  type="email"
                  placeholder="name@college.edu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label className="form-label" htmlFor="password">Password</label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => handleForgotPassword(email)}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="auth-input-wrap">
                <span className="material-symbols-outlined auth-input-icon">lock</span>
                <input
                  className="auth-input auth-input-password"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pass"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label="Toggle password visibility"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="auth-remember">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <label htmlFor="remember">Keep me signed in</label>
            </div>

            <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={busy || googleBusy}>
              {busy ? (
                <>
                  <span className="material-symbols-outlined auth-spin" style={{ fontSize: 18 }}>progress_activity</span>
                  Signing In…
                </>
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <GoogleSignInButton onClick={handleGoogle} disabled={busy} busy={googleBusy} />

          <div className="auth-footer-link">
            <p>
              Don&apos;t have an account?
              <Link to="/signup">Create Account</Link>
            </p>
          </div>
        </div>
      )}

      {tab === "admin" && (
        <div className="auth-card">
          <div>
            <h2 className="auth-title auth-title-sm">Admin Sign In</h2>
            <p className="auth-subtitle">Sign in to your admin dashboard.</p>
          </div>

          <AuthError message={error} />
          <AuthSuccess message={success} />

          <form onSubmit={handleAdminSignIn} className="auth-form" style={{ marginTop: 20 }}>
            <div className="auth-field">
              <label className="form-label" htmlFor="adminEmail">Institutional Email</label>
              <div className="auth-input-wrap">
                <span className="material-symbols-outlined auth-input-icon">mail</span>
                <input
                  className="auth-input"
                  id="adminEmail"
                  type="email"
                  placeholder="admin@gmail.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label className="form-label" htmlFor="adminPassword">Password</label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => handleForgotPassword(adminEmail)}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="auth-input-wrap">
                <span className="material-symbols-outlined auth-input-icon">lock</span>
                <input
                  className="auth-input auth-input-password"
                  id="adminPassword"
                  type={showAdminPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-pass"
                  onClick={() => setShowAdminPassword((value) => !value)}
                  aria-label="Toggle password visibility"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    {showAdminPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="auth-remember">
              <input
                type="checkbox"
                id="adminRemember"
                checked={adminRemember}
                onChange={(e) => setAdminRemember(e.target.checked)}
              />
              <label htmlFor="adminRemember">Keep me signed in</label>
            </div>

            <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="material-symbols-outlined auth-spin" style={{ fontSize: 18 }}>progress_activity</span>
                  Signing In…
                </>
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <GoogleSignInButton onClick={handleGoogle} disabled={busy} busy={googleBusy} />

          <div className="auth-admin-footer">
            <div className="auth-admin-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms</a>
              <a href="#">Support</a>
            </div>
            <p>© 2024 TicketSync. Enterprise-grade institutional compliance.</p>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
