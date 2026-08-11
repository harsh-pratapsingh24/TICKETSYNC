export default function AuthError({ message }) {
  if (!message) return null;
  return (
    <div className="auth-error" role="alert">
      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>error</span>
      <span>{message}</span>
    </div>
  );
}
