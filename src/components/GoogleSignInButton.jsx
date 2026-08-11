import GoogleIcon from "./GoogleIcon";

export default function GoogleSignInButton({ onClick, disabled, busy }) {
  return (
    <button
      type="button"
      className="btn-google"
      onClick={onClick}
      disabled={disabled || busy}
    >
      {busy ? (
        <>
          <span className="material-symbols-outlined auth-spin" style={{ fontSize: 18 }}>progress_activity</span>
          Connecting…
        </>
      ) : (
        <>
          <GoogleIcon />
          Continue with Google
        </>
      )}
    </button>
  );
}
