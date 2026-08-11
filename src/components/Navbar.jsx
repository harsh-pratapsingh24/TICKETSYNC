import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";

export default function Navbar({ user, admin = false }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useDemo();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = currentUser?.displayName || user?.name || "User";
  const displayRole = user?.role || "User";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="relative z-20 bg-white py-4 shadow-sm dark:bg-slate-800">
      <div className="container-shell flex items-center justify-between">
        <Link to="/user" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700 text-xl font-bold text-white">T</span>
          <span className="text-2xl font-bold text-gray-900 dark:text-white">TicketSync{admin ? " Admin" : ""}</span>
        </Link>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-xl text-brand-700 dark:border-slate-600 dark:bg-slate-700 dark:text-amber-300" aria-label="Toggle dark mode">
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <div className="relative">
            <button onClick={() => setOpen((value) => !value)} className="flex items-center gap-2 text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">{initial}</span>
              <span className="hidden sm:block">
                <span className="block text-sm font-medium text-gray-900 dark:text-white">{displayName}</span>
                <span className="block text-xs text-gray-500 dark:text-slate-400">{displayRole}</span>
              </span>
            </button>
            {open && (
              <div className="absolute right-0 top-12 w-40 rounded-lg border border-gray-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <div className="space-y-1">
                  <Link to="/user" className="block rounded px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700">User view</Link>
                  <Link to="/staff" className="block rounded px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700">Staff view</Link>
                  <Link to="/admin" className="block rounded px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700">Admin view</Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
