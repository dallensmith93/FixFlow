import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white text-flow-600 shadow-sm" : "text-ink-700 hover:bg-white/60"}`;

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="font-display text-lg font-semibold tracking-tight text-ink-950">
            Fix<span className="text-flow-600">Flow</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/app" end className={navClass}>
              Dashboard
            </NavLink>
            {user?.role === "tenant" && (
              <NavLink to="/app/requests" className={navClass}>
                Requests
              </NavLink>
            )}
            {(user?.role === "manager" || user?.role === "admin") && (
              <>
                <NavLink to="/app/operations" className={navClass}>
                  Operations
                </NavLink>
                <NavLink to="/app/notifications" className={navClass}>
                  Notifications
                </NavLink>
              </>
            )}
            {user?.role === "vendor" && (
              <NavLink to="/app/jobs" className={navClass}>
                Jobs
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3 text-sm text-ink-700">
            {user ? (
              <>
                <span className="hidden sm:inline">{user.full_name}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase text-ink-500">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-ink-700 hover:bg-slate-50"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="rounded-lg bg-flow-500 px-3 py-1.5 font-medium text-white hover:bg-flow-600">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
