import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { roleHomePath } from "../utils/roles";

/** Redirect authenticated users away from login/signup to their role home. */
export function useAuthRedirect() {
  const { currentUser, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && currentUser) {
      navigate(roleHomePath(role), { replace: true });
    }
  }, [currentUser, role, loading, navigate]);
}
