import { supabase } from "../config/supabase";

const normalizeUser = (user) => {
  if (!user) return null;
  return {
    ...user,
    uid: user.id,
    displayName:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "",
    photoURL: user.user_metadata?.avatar_url || null,
  };
};

const friendlyAuthError = (error) => {
  const message = (error?.message || "").toLowerCase();
  if (message.includes("invalid login credentials")) return "Invalid email or password.";
  if (message.includes("user already registered")) return "An account with this email already exists.";
  if (message.includes("password")) return "Password should be at least 6 characters.";
  if (message.includes("network") || message.includes("fetch")) return "Network error. Check your connection.";
  return error?.message || "Authentication failed. Please try again.";
};

const withAuthError = async (action) => {
  try {
    return await action();
  } catch (error) {
    throw new Error(friendlyAuthError(error));
  }
};

export const getIdToken = async (forceRefresh = false) => {
  if (forceRefresh) {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    return data.session?.access_token ?? null;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session?.access_token ?? null;
};

export const loginWithEmail = async (email, password) =>
  withAuthError(async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return { user: normalizeUser(data.user), idToken: data.session?.access_token ?? null };
  });

export const loginWithGoogle = async () =>
  withAuthError(async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/login.html`,
        skipBrowserRedirect: true,
      },
    });
    if (error) throw error;
    if (data?.url) window.location.assign(data.url);
    return { user: null, idToken: null, redirected: true };
  });

export const registerWithEmail = async ({ fullName, email, password }) =>
  withAuthError(async () => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim(), name: fullName.trim() } },
    });
    if (error) throw error;
    return { user: normalizeUser(data.user), idToken: data.session?.access_token ?? null };
  });

export const sendResetEmail = async (email) =>
  withAuthError(async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login.html`,
    });
    if (error) throw error;
  });

export const logoutUser = async () =>
  withAuthError(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  });

export const subscribeToAuthChanges = (callback) => {
  supabase.auth.getSession().then(({ data }) => {
    callback(normalizeUser(data.session?.user ?? null), data.session ?? null);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(normalizeUser(session?.user ?? null), session);
  });

  return () => subscription.unsubscribe();
};
