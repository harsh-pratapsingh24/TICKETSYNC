import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AuthError from "./AuthError";
import AuthSuccess from "./AuthSuccess";
import GoogleSignInButton from "./GoogleSignInButton";
import { useAuth } from "../context/AuthContext";

const emptySignup = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

/** Login + signup UI embedded inside the user dashboard when not authenticated. */
export default function UserAuthPanel() {
  const { login, loginWithGoogle, register, forgotPassword } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [mode, setMode] = useState(searchParams.get("mode") === "signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signup, setSignup] = useState(emptySignup);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [remember, setRemember] = useState(false);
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

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
    if (nextMode === "signup") setSearchParams({ mode: "signup" }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await login(email, password);
      void remember;
      setSearchParams({}, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (signup.password !== signup.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (signup.password.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }

    setBusy(true);
    try {
      await register({
        fullName: signup.fullName,
        email: signup.email,
        password: signup.password,
      });
      setSearchParams({}, { replace: true });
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
      setSearchParams({}, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");
    const targetEmail = mode === "signup" ? signup.email : email;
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

  const updateSignup = (event) => {
    setSignup((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  if (mode === "signup") {
    return (
      <div className="auth-card">
        <div style={{ marginBottom: 28 }}>
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Join TicketSync with your college email.</p>
        </div>

        <AuthError message={error} />
        <AuthSuccess message={success} />

        <form onSubmit={handleSignup} className="auth-form">
          <div className="auth-field">
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">person</span>
              <input className="auth-input" id="fullName" name="fullName" type="text" placeholder="Your full name" value={signup.fullName} onChange={updateSignup} required />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signupEmail">College Email</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">mail</span>
              <input className="auth-input" id="signupEmail" name="email" type="email" placeholder="name@college.edu.in" value={signup.email} onChange={updateSignup} required />
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="signupPassword">Password</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">lock</span>
              <input className="auth-input auth-input-password" id="signupPassword" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={signup.password} onChange={updateSignup} required />
              <button type="button" className="toggle-pass" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password visibility">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{showPassword ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <div className="auth-input-wrap">
              <span className="material-symbols-outlined auth-input-icon">lock</span>
              <input className="auth-input auth-input-password" id="confirmPassword" name="confirmPassword" type={showConfirm ? "text" : "password"} placeholder="••••••••" value={signup.confirmPassword} onChange={updateSignup} required />
              <button type="button" className="toggle-pass" onClick={() => setShowConfirm((value) => !value)} aria-label="Toggle confirm password visibility">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{showConfirm ? "visibility_off" : "visibility"}</span>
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

        <div className="auth-divider"><span>or</span></div>
        <GoogleSignInButton onClick={handleGoogle} disabled={busy} busy={googleBusy} />

        <div className="auth-footer-link">
          <p>
            Already have an account?
            <button type="button" className="auth-inline-link" onClick={() => switchMode("login")}>Sign In</button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      {showMobileBrand && (
        <div className="mobile-brand" style={{ display: "flex" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: "'FILL' 1" }}>confirmation_number</span>
          <span style={{ fontSize: 18, fontWeight: 800 }}>TicketSync</span>
        </div>
      )}

      <div style={{ marginBottom: 28 }}>
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Sign in to access your TicketSync dashboard.</p>
      </div>

      <AuthError message={error} />
      <AuthSuccess message={success} />

      <form onSubmit={handleLogin} className="auth-form">
        <div className="auth-field">
          <label className="form-label" htmlFor="email">Institutional Email</label>
          <div className="auth-input-wrap">
            <span className="material-symbols-outlined auth-input-icon">mail</span>
            <input className="auth-input" id="email" type="email" placeholder="name@college.edu.in" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label className="form-label" htmlFor="password">Password</label>
            <button type="button" className="auth-link-btn" onClick={handleForgotPassword}>Forgot Password?</button>
          </div>
          <div className="auth-input-wrap">
            <span className="material-symbols-outlined auth-input-icon">lock</span>
            <input className="auth-input auth-input-password" id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="toggle-pass" onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password visibility">
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{showPassword ? "visibility_off" : "visibility"}</span>
            </button>
          </div>
        </div>

        <div className="auth-remember">
          <input type="checkbox" id="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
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

      <div className="auth-divider"><span>or</span></div>
      <GoogleSignInButton onClick={handleGoogle} disabled={busy} busy={googleBusy} />

      <div className="auth-footer-link">
        <p>
          Don&apos;t have an account?
          <button type="button" className="auth-inline-link" onClick={() => switchMode("signup")}>Create Account</button>
        </p>
      </div>
    </div>
  );
}
