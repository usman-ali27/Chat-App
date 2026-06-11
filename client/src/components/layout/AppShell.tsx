import { useContext, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Bell, Menu, Moon, Sun, LogOut } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { getSocket } from "../../services/socketService";
import Sidebar from "./Sidebar";
import { Button } from "../ui/button";
import { Avatar } from "../ui/Avatar";
import { cn } from "../../lib/utils";

const initialNotifications = [
  {
    id: "1",
    title: "Welcome to TaskFlow",
    description: "Your workspace is ready. Start creating tasks.",
    time: "Just now",
    read: false,
  },
  {
    id: "2",
    title: "Real-time updates enabled",
    description: "Tasks and activity sync automatically.",
    time: "20 min ago",
    read: true,
  },
];

const AppShell = () => {
  const { user, logout } = useContext(AuthContext)!;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    const storedTheme = localStorage.getItem("taskflow-theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const activeTheme = storedTheme ? storedTheme === "dark" : prefersDark;
    setDarkMode(activeTheme);
    document.documentElement.classList.toggle("dark", activeTheme);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const createHandler = (task: any) => {
      setNotifications((prev) => [
        {
          id: `${task._id}-created`,
          title: "New task added",
          description: task.title,
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    };

    const updateHandler = (task: any) => {
      setNotifications((prev) => [
        {
          id: `${task._id}-updated`,
          title: "Task updated",
          description: task.title,
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    };

    const deleteHandler = (payload: any) => {
      setNotifications((prev) => [
        {
          id: `${payload.id}-deleted`,
          title: "Task deleted",
          description: "A task was removed from your list.",
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    };

    const userHandler = (payload: any) => {
      setNotifications((prev) => [
        {
          id: `user-${payload.user?._id ?? payload.user?.id}-joined`,
          title: "New user registered",
          description: payload.message,
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    };

    socket.on("taskCreated", createHandler);
    socket.on("taskUpdated", updateHandler);
    socket.on("taskDeleted", deleteHandler);
    socket.on("newUserRegistered", userHandler);

    return () => {
      socket.off("taskCreated", createHandler);
      socket.off("taskUpdated", updateHandler);
      socket.off("taskDeleted", deleteHandler);
      socket.off("newUserRegistered", userHandler);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem("taskflow-theme", nextMode ? "dark" : "light");
    document.documentElement.classList.toggle("dark", nextMode);
  };

  const handleLogout = async () => {
    await logout();
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <div className="relative md:flex">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex-1">
          <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
            <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu size={18} />
                </Button>
                <div>
                  <p className="text-sm font-semibold">
                    Welcome back, {user?.name?.split(" ")[0]}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Manage tasks, chat live, and keep notifications flowing.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowNotifications((value) => !value)}
                  >
                    <Bell size={18} />
                    {unreadCount > 0 && (
                      <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-violet-500 ring-2 ring-white dark:ring-slate-950" />
                    )}
                  </Button>

                  {showNotifications && (
                    <div className="absolute right-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-950">
                      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-semibold">Notifications</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Recent updates from your workspace.
                          </p>
                        </div>
                        <button
                          className="text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                          onClick={markAllRead}
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-72 space-y-2 overflow-y-auto px-4 py-3">
                        {notifications.length === 0 ? (
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            No notifications yet.
                          </p>
                        ) : (
                          notifications.slice(0, 6).map((item) => (
                            <div
                              key={item.id}
                              className={cn(
                                "rounded-3xl border p-3 text-sm dark:border-slate-800",
                                item.read
                                  ? "bg-slate-50 dark:bg-slate-900"
                                  : "bg-slate-100 dark:bg-slate-800",
                              )}
                            >
                              <p className="font-semibold">{item.title}</p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {item.description}
                              </p>
                              <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                {item.time}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Button variant="ghost" size="icon" onClick={toggleTheme}>
                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                </Button>

                <div className="hidden items-center gap-3 rounded-3xl bg-slate-100 px-3 py-2 dark:bg-slate-900 md:flex">
                  <Avatar name={user?.name ?? "User"} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <Button variant="outline" size="icon" onClick={handleLogout}>
                  <LogOut size={16} />
                </Button>
              </div>
            </div>
          </div>

          <main className="px-4 pb-8 pt-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AppShell;
