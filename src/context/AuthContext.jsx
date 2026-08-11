import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getIdToken,
  loginWithEmail,
  loginWithGoogle as signInWithGoogle,
  logoutUser,
  registerWithEmail,
  sendResetEmail,
  subscribeToAuthChanges,
} from "../services/authService";
import { DEFAULT_ROLE } from "../utils/roles";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [idToken, setIdToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Step 1: Subscribe to Supabase auth state
    const unsubscribe = subscribeToAuthChanges(async (user, session) => {
      // Step 2: Cache user + access token
      setCurrentUser(user);
      if (user) {
        setIdToken(session?.access_token ?? (await getIdToken()));
        setRole(DEFAULT_ROLE);
      } else {
        setIdToken(null);
        setRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo(() => ({
    currentUser,
    idToken,
    role,
    loading,
    async login(email, password) {
      const result = await loginWithEmail(email, password);
      setRole(DEFAULT_ROLE);
      return result;
    },
    async loginWithGoogle() {
      const result = await signInWithGoogle();
      if (!result.redirected) setRole(DEFAULT_ROLE);
      return result;
    },
    async register({ fullName, email, password }) {
      const result = await registerWithEmail({ fullName, email, password });
      setRole(DEFAULT_ROLE);
      return result;
    },
    async logout() {
      await logoutUser();
      setRole(null);
      setIdToken(null);
    },
    async forgotPassword(email) {
      await sendResetEmail(email);
    },
    async refreshIdToken() {
      const token = await getIdToken(true);
      setIdToken(token);
      return token;
    },
  }), [currentUser, idToken, role, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
