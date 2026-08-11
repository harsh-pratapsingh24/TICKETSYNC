import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import AdminDashboard from "./pages/AdminDashboard";
import LoginPage from "./pages/LoginPage";
import RaiseComplaint from "./pages/RaiseComplaint";
import SignupPage from "./pages/SignupPage";
import StaffDashboard from "./pages/StaffDashboard";
import { roleHomePath } from "./utils/roles";

function StudentDashboardRedirect() {
  useEffect(() => {
    window.location.replace("/dashboard.html");
  }, []);

  return (
    <div className="auth-loading">
      <span className="material-symbols-outlined auth-spin">progress_activity</span>
      <p>Loading…</p>
    </div>
  );
}

function HomeRedirect() {
  const { currentUser, role, loading } = useAuth();
  if (loading) {
    return (
      <div className="auth-loading">
        <span className="material-symbols-outlined auth-spin">progress_activity</span>
        <p>Loading…</p>
      </div>
    );
  }
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={roleHomePath(role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/raise-complaint" element={<RaiseComplaint />} />

      <Route
        path="/user"
        element={(
          <ProtectedRoute>
            <StudentDashboardRedirect />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/staff"
        element={(
          <ProtectedRoute>
            <StaffDashboard />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/admin"
        element={(
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        )}
      />

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
