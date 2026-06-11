import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  User,
} from "lucide-react";
import { cn } from "../../lib/utils";

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Tasks", to: "/tasks", icon: ClipboardList },
  { label: "Chat", to: "/chat", icon: MessageSquare },
  { label: "Profile", to: "/profile", icon: User },
];

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

const Sidebar = ({ open, onClose }: SidebarProps) => {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-200 bg-white/95 p-5 shadow-xl shadow-slate-900/5 transition-all duration-300 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:static md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
      )}
    >
      <div className="flex items-center justify-between pb-6">
        <div>
          <p className="text-lg font-semibold">TaskFlow</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A clean workspace for teams.
          </p>
        </div>
        <button
          className="rounded-2xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-900 dark:hover:text-slate-100 md:hidden"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition",
                  isActive
                    ? "bg-violet-500 text-white shadow-lg shadow-violet-500/10"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white",
                )
              }
              onClick={onClose}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-10 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <p className="font-semibold text-slate-900 dark:text-slate-100">
          Design with focus
        </p>
        <p className="mt-2 leading-6">
          Track your tasks, collaborate in chat, and keep your workflow centered
          around productivity.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
