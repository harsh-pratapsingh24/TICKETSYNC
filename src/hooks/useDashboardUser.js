import { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";

/** Map Firebase user into the shape dashboards expect. */
export function useDashboardUser(fallbackUser, roleLabel = "User") {
  const { currentUser } = useAuth();
  const { users } = useDemo();

  return useMemo(() => {
    const fallback = fallbackUser ?? users.user;

    if (!currentUser) return { ...fallback, role: roleLabel };

    return {
      id: currentUser.uid,
      name: currentUser.displayName || currentUser.email?.split("@")[0] || roleLabel,
      email: currentUser.email || "",
      mobile: fallback?.mobile || "",
      role: roleLabel,
    };
  }, [currentUser, fallbackUser, roleLabel, users.user]);
}
