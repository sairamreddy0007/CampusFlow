import { NavLink } from "react-router-dom";
import {
  AlertOctagon,
  BarChart3,
  ClipboardList,
  FilePlus2,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_BY_ROLE = {
  student: [
    { to: "/student", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/student/new", label: "New Request", icon: FilePlus2 },
    { to: "/student/requests", label: "My Requests", icon: ClipboardList },
  ],
  admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/admin/requests", label: "All Requests", icon: FolderKanban },
    { to: "/admin/escalations", label: "Escalations", icon: AlertOctagon },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  ],
  staff: [
    { to: "/staff", label: "Workbench", icon: LayoutDashboard, end: true },
    { to: "/staff/queue", label: "Assigned Queue", icon: Layers },
  ],
};

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  const content = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-accent text-white shadow-md shadow-brand-600/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              CampusFlow
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-indigo-300/80">
              Smart Campus Ops
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role indicator pill */}
      <div className="px-4 pt-5 pb-2">
        <div className="rounded-xl border border-slate-800 bg-navy-800/70 px-3.5 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Workspace Role
          </p>
          <p className="mt-0.5 text-sm font-semibold capitalize text-white">
            {user?.role === "staff"
              ? "Department / Hostel Staff"
              : user?.role || "Guest"}
          </p>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-3">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-gradient-to-r from-brand-600/90 to-brand-accent/90 text-white shadow-sm"
                  : "text-slate-300 hover:bg-navy-800 hover:text-white"
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user footer */}
      <div className="border-t border-slate-800/80 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300 ring-1 ring-indigo-500/40">
            {user?.full_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.full_name || "User"}
            </p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-navy-800 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{content}</aside>
        </div>
      )}
    </>
  );
}
