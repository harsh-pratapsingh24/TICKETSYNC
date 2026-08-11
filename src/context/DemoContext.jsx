import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const DemoContext = createContext(null);
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const normalizeId = (item) => item.id ? item : { ...item, id: item._id };
const normalizeUsers = (value) => Object.fromEntries(
  Object.entries(value).map(([role, user]) => [role, normalizeId(user)]),
);
const toDisplayRole = (value = "User") => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
const createProfile = (role, authUser = null) => ({
  id: authUser?.uid || `${role.toLowerCase()}-empty`,
  name: authUser?.displayName || authUser?.email?.split("@")[0] || "",
  email: authUser?.email || "",
  mobile: "",
  role,
});
const createEmptyUsers = (authUser = null, activeRole = "User") => ({
  user: activeRole === "User" ? createProfile(toDisplayRole(activeRole), authUser) : createProfile("User"),
  staff: activeRole === "Staff" ? createProfile(toDisplayRole(activeRole), authUser) : createProfile("Staff"),
  admin: activeRole === "Admin" ? createProfile(toDisplayRole(activeRole), authUser) : createProfile("Admin"),
});
const storageKey = (uid, suffix) => `ticketsync.${uid}.${suffix}`;

export function DemoProvider({ children }) {
  const { currentUser, role } = useAuth();
  const activeRole = toDisplayRole(role || "User");

  // Ensure we never keep a stale/reset user id after auth changes.
  // This makes sure request.userId matches the profile user used in dashboard filtering.

  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState(() => createEmptyUsers(null, activeRole));
  const [staff, setStaff] = useState([]);
  const [rules, setRules] = useState([]);
  const [theme, setTheme] = useState(() => {
    try {
      const shared = localStorage.getItem("theme");
      if (shared === "dark" || shared === "light") return shared;
      const legacy = read("ticketsync.theme", null);
      if (legacy === "dark" || legacy === "light") return legacy;
    } catch {
      // ignore
    }
    return "light";
  });
  const [loadedUid, setLoadedUid] = useState(null);

  useEffect(() => {
    // If auth momentarily flickers to null, do NOT wipe in-memory requests.
    // This prevents “Submit request doesn’t register” due to auth state reset.
    if (!currentUser) {
      setLoadedUid(null);
      return;
    }

    const baseKey = currentUser.uid;
    const savedUsers = read(storageKey(baseKey, "users"), null);

    setRequests(read(storageKey(baseKey, "requests"), []).map(normalizeId));
    setUsers(savedUsers ? normalizeUsers(savedUsers) : createEmptyUsers(currentUser, activeRole));
    setStaff(read(storageKey(baseKey, "staff"), []).map(normalizeId));
    setRules(read(storageKey(baseKey, "rules"), []));
    setLoadedUid(baseKey);
  }, [activeRole, currentUser]);

  useEffect(() => {
    if (!currentUser || loadedUid !== currentUser.uid) return;
    localStorage.setItem(storageKey(currentUser.uid, "requests"), JSON.stringify(requests));
  }, [currentUser, requests, loadedUid]);
  useEffect(() => {
    if (!currentUser || loadedUid !== currentUser.uid) return;
    localStorage.setItem(storageKey(currentUser.uid, "users"), JSON.stringify(users));
  }, [currentUser, users, loadedUid]);
  useEffect(() => {
    if (!currentUser || loadedUid !== currentUser.uid) return;
    localStorage.setItem(storageKey(currentUser.uid, "staff"), JSON.stringify(staff));
  }, [currentUser, staff, loadedUid]);
  useEffect(() => {
    if (!currentUser || loadedUid !== currentUser.uid) return;
    localStorage.setItem(storageKey(currentUser.uid, "rules"), JSON.stringify(rules));
  }, [currentUser, rules, loadedUid]);
  useEffect(() => {
    // Keep HTML pages (settings/dashboard) and React SPA on the same theme key
    localStorage.setItem("theme", theme);
    localStorage.setItem("ticketsync.theme", JSON.stringify(theme));
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const actions = useMemo(() => ({
    addRequest(values) {
      setRequests((current) => {
        const nextNumber = Math.max(0, ...current.map(({ reqId }) => Number(reqId.replace(/\D/g, "")))) + 1;
        const createdAt = new Date().toISOString();
        const allowedHours = { High: 24, Medium: 48, Low: 72 }[values.priority] || 48;
        const requesterId = currentUser?.uid || users.user.id;
        return [{
          id: crypto.randomUUID(), reqId: `REQ${String(nextNumber).padStart(3, "0")}`,
          userId: requesterId, status: "Open", slaStatus: "Within", assignedTo: null,
          createdAt, updatedAt: createdAt,
          deadline: new Date(Date.now() + allowedHours * 3_600_000).toISOString(),
          resolutionNotes: "", ...values,
        }, ...current];
      });
    },
    updateRequest(id, changes) {
      setRequests((current) => current.map((request) =>
        request.id === id ? { ...request, ...changes, updatedAt: new Date().toISOString() } : request));
    },
    removeRequest(id) {
      setRequests((current) => current.filter((request) => request.id !== id));
    },
    updateUser(role, changes) {
      setUsers((current) => ({ ...current, [role]: { ...current[role], ...changes } }));
    },
    saveRule(rule) {
      setRules((current) => {
        const exists = current.some((item) => item.category === rule.category && item.priority === rule.priority);
        return exists
          ? current.map((item) => item.category === rule.category && item.priority === rule.priority ? rule : item)
          : [...current, rule];
      });
    },
    toggleTheme() {
      setTheme((current) => current === "dark" ? "light" : "dark");
    },
  }), [currentUser, users.user.id]);

  return (
    <DemoContext.Provider value={{ requests, users, staff, rules, theme, ...actions }}>
      {children}
    </DemoContext.Provider>
  );
}

export const useDemo = () => useContext(DemoContext);

