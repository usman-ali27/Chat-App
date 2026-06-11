type Task = {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: "Low" | "Medium" | "High";
};

type Props = {
  task: Task;
  toggleComplete: (task: Task) => void;
  startEditing: (task: Task) => void;
  handleDelete: (id: string) => void;
};

function TaskList({ task, toggleComplete, startEditing, handleDelete }: Props) {
  return (
    <li className="flex items-center justify-between p-3 border rounded mb-2">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleComplete(task)}
        />

        <div>
          <div className="font-semibold">{task.title}</div>
          <div className="text-sm text-gray-600">{task.description}</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">{task.priority}</span>

        <button onClick={() => startEditing(task)} className="text-blue-600">
          Edit
        </button>

        <button onClick={() => handleDelete(task._id)} className="text-red-600">
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskList;