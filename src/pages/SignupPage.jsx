import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthError from "../components/AuthError";
import AuthShell from "../components/AuthShell";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../context/AuthContext";
import { useAuthRedirect } from "../hooks/useAuthRedirect";
import { roleHomePath } from "../utils/roles";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function SignupPage() {
  const { register, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();
  useAuthRedirect();

  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const goHome = () => navigate(roleHomePath(), { replace: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const pwd = form.password;
    const passwordOk =
      pwd.length >= 8 &&
      /[A-Z]/.test(pwd) &&
      /[0-9]/.test(pwd) &&
      /[^A-Za-z0-9]/.test(pwd);
    if (!passwordOk) {
      setError(
        "Password must have 8+ characters, one uppercase letter, one number, and one special character."
      );
      return;
    }

    setBusy(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
      });
      goHome();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleBusy(true);
    try {
      await loginWithGoogle();
      goHome();
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleBusy(false);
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
    <AuthShell backTo="/login">
      <div className="auth-card">
        <div style={{ marginBottom: 28 }}>
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Join TicketSync with your college email.</p>
        </div>

        <AuthError message={error} />

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">person</span>
              <input
                className="auth-input"
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Your full name"
                value={form.fullName}
                onChange={update}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signupEmail">College Email</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">mail</span>
              <input
                className="auth-input"
                id="signupEmail"
                name="email"
                type="email"
                placeholder="name@college.edu.in"
                value={form.email}
                onChange={update}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signupPassword">Password</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">lock</span>
              <input
                className="auth-input auth-input-password"
                id="signupPassword"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={update}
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

          <div className="auth-field">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">lock</span>
              <input
                className="auth-input auth-input-password"
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={update}
                required
              />
              <button
                type="button"
                className="toggle-pass"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label="Toggle confirm password visibility"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  {showConfirm ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={busy || googleBusy}>
            {busy ? (
              <>
                <span className="material-symbols-outlined auth-spin" style={{ fontSize: 18 }}>progress_activity</span>
                Creating Account…
              </>
            ) : (
              <>
                Create Account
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
            Already have an account?
            <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
