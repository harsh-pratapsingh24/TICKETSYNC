export default function AuthSuccess({ message }) {
  if (!message) return null;
  return (
    <div className="auth-success" role="status">
      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>check_circle</span>
      <span>{message}</span>
    </div>
  );
}
