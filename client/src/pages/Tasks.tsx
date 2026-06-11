import { useCallback, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/button";
import {
  taskFormSchema,
  type TaskFormValues,
} from "../validators/taskValidator";
import TaskList from "../components/TaskList";
import { useDebounce } from "../hooks/useDebounce";
import { useIntersection } from "../hooks/useIntersection";
import {
  useInfiniteTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "../queries/task.queries";

type Task = {
  _id: string;
  title: string;
  description?: string;
  attachment?: File;
  completed: boolean;
  priority: "Low" | "Medium" | "High";
};

const filterOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
] as const;

const Tasks = () => {
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof filterOptions)[number]["value"]>("all");

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteTasks(debouncedSearchTerm, statusFilter);

  const tasks: Task[] =
    data?.pages.flatMap((page: { data: Task[] }) => page.data) ?? [];

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const loadMoreRef = useIntersection(loadMore);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "Medium",
    },
  });

  const onSubmit = async (formData: TaskFormValues) => {
    if (editingTaskId) {
      await updateTask.mutateAsync({ id: editingTaskId, data: formData });
    } else {
      await createTask.mutateAsync(formData);
    }

    reset();
    setEditingTaskId(null);
  };

  const toggleComplete = async (task: Task) => {
    await updateTask.mutateAsync({
      id: task._id,
      data: { completed: !task.completed },
    });
  };

  const handleDelete = async (id: string) => {
    await deleteTask.mutateAsync(id);
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task._id);
    setValue("title", task.title);
    setValue("description", task.description ?? "");
    setValue("priority", task.priority);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    reset();
  };

  const badgeLabel = useMemo(() => {
    if (statusFilter === "completed") return "Completed tasks";
    if (statusFilter === "pending") return "Pending tasks";
    return "All tasks";
  }, [statusFilter]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.filter((task) => !task.completed).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-violet-600">
                Task manager
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100">
                Create, filter, and close tasks faster.
              </h1>
            </div>
            <Badge>{badgeLabel}</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Total tasks
              </p>
              <p className="mt-3 text-3xl font-semibold">{tasks.length}</p>
            </div>
            <div className="grid gap-4">
              <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Completed
                </p>
                <p className="mt-3 text-2xl font-semibold text-emerald-600">
                  {completedCount}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Pending
                </p>
                <p className="mt-3 text-2xl font-semibold text-amber-600">
                  {pendingCount}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-6">
          <div>
            <p className="text-lg font-semibold">Task creator</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Use the form to add or update tasks quickly.
            </p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-3">
              <Input {...register("title")} placeholder="Task title" />
              {errors.title && (
                <p className="text-sm text-rose-500">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-3">
              <Input
                {...register("description")}
                placeholder="Task description"
              />
              {errors.description && (
                <p className="text-sm text-rose-500">
                  {errors.description.message}
                </p>
              )}
            </div>
            {/* 📎 NEW FILE UPLOAD INPUT FIELD */}
  <div className="space-y-2">
    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
      Add Task Attachment (Optional)
    </label>
    <input
      type="file"
      {...register("attachment")}
      className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-slate-800 dark:file:text-slate-200"
    />
  </div>
            <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
              <label className="flex flex-col gap-2 text-sm text-slate-600 dark:text-slate-300">
                Priority
                <select
                  {...register("priority")}
                  className="rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm transition focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-violet-400"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>
              <div className="flex items-end gap-3">
                <Button type="submit" className="w-full">
                  {editingTaskId ? "Update task" : "Add task"}
                </Button>
                {editingTaskId && (
                  <Button
                    variant="outline"
                    onClick={cancelEditing}
                    className="w-full"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Card>
      </div>

      <Card className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-lg font-semibold">Task list</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Search, filter, and manage your active workflow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search tasks..."
              className="min-w-60"
            />
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={statusFilter === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No tasks match your current search or filter.
          </div>
        ) : (
          <ul className="space-y-4">
            {tasks.map((task) => (
              <TaskList
                key={task._id}
                task={task}
                handleDelete={handleDelete}
                startEditing={startEditing}
                toggleComplete={toggleComplete}
              />
            ))}
          </ul>
        )}

        <div
          ref={loadMoreRef}
          className="flex items-center justify-center py-4 text-sm text-slate-500 dark:text-slate-400"
        >
          {isFetchingNextPage
            ? "Loading more tasks..."
            : !hasNextPage && tasks.length > 0
              ? "No more tasks available"
              : null}
        </div>
      </Card>
    </div>
  );
};

export default Tasks;
