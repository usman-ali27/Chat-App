import { useContext } from "react";
import { User, ShieldCheck, CreditCard, Settings2 } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";

const Profile = () => {
  const { user } = useContext(AuthContext)!;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-3xl bg-violet-500 text-2xl font-semibold text-white shadow-lg shadow-violet-500/20">
              {user?.name ? user.name.charAt(0) : "U"}
            </div>
            <div>
              <p className="text-xl font-semibold">{user?.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {user?.email}
              </p>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            Keep your profile details up to date and use this page as your
            personal workspace hub. Your account settings and notification
            preferences live here.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 text-violet-600">
                <User size={18} />
                <p className="font-semibold">Account</p>
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Manage your name, email, and core account details.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3 text-emerald-600">
                <ShieldCheck size={18} />
                <p className="font-semibold">Security</p>
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Your current account is protected, and sessions are monitored
                securely.
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Preferences
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Customize the way TaskFlow helps you stay organized.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <Settings2 className="h-5 w-5 text-violet-600" />
                <div>
                  <p className="font-semibold">Dark mode ready</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Switch themes from the top bar whenever you want.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-sky-600" />
                <div>
                  <p className="font-semibold">Subscription</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    You’re currently on the free plan, with upgrade options
                    available soon.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-semibold">Profile summary</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your personal details and role in the workspace.
            </p>
          </div>
          <Badge variant="success">Active</Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Name
            </p>
            <p className="mt-3 font-semibold">{user?.name}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Email
            </p>
            <p className="mt-3 font-semibold">{user?.email}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Member since
            </p>
            <p className="mt-3 font-semibold">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Unknown"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Profile;
