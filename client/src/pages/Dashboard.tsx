import { Link } from "react-router-dom";
import { BarChart3, CheckCircle2, Sparkles, Clock3 } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/Badge";

const metrics = [
  { label: "Completed", value: "42", icon: CheckCircle2 },
  { label: "In progress", value: "9", icon: Clock3 },
  { label: "Weekly growth", value: "+18%", icon: BarChart3 },
];

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <Card className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.24em] text-violet-600">
              TaskFlow dashboard
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100">
              A focused workspace for your team.
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
              Keep every task, conversation, and notification in one modern
              place. Quickly jump into tasks, chat, and profile settings as your
              project grows.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/tasks">Create task</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/chat">Open chat</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[2rem] bg-violet-500 p-6 text-white shadow-xl shadow-violet-500/10">
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.24em] opacity-90">
              <Sparkles size={18} />
              Workspace overview
            </div>
            <p className="mt-5 text-3xl font-semibold">
              Fast, clean, and connected.
            </p>
            <p className="mt-3 text-sm leading-6 text-violet-100/90">
              A seamless dashboard experience tailored for your workflow.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {metric.label}
                      </p>
                      <p className="mt-1 text-2xl font-semibold">
                        {metric.value}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold">Today's focus</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Tasks and conversations that need your attention.
              </p>
            </div>
            <Badge variant="warning">In progress</Badge>
          </div>
          <div className="space-y-4">
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="font-semibold">Design review for new task page</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Add filters and improve layout for mobile.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="font-semibold">Chat updates for client sync</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Make the chat interface feel polished and responsive.
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-semibold">Quick actions</p>
            <Badge>Today</Badge>
          </div>
          <div className="grid gap-3">
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="font-semibold">Review task backlog</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Approve or reassign tasks before the day begins.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="font-semibold">Update profile settings</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Double-check your account details and preferences.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
