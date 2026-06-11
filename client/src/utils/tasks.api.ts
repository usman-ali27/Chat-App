import axiosInstance from "./axiosInstance";
import type { TaskFormValues } from "../validators/taskValidator";

type GetTasksParams = {
  pageParam?: number;
  search?: string;
  status?: string;
};

export const getTasks = async ({
  pageParam = 1,
  search = "",
  status = "all",
}: GetTasksParams) => {
  const res = await axiosInstance.get("/tasks", {
    params: {
      page: pageParam,
      limit: 10,
      search,
      status,
    },
  });

  return res.data;
};

// 📎 UPDATED FOR FILE UPLOADS
export const createTask = async (data: TaskFormValues) => {
  // 1. Create the empty container
  const formData = new FormData();

  // 2. Pack the text properties inside it
  formData.append("title", data.title);
  formData.append("priority", data.priority);

  if (data.description) {
    formData.append("description", data.description);
  }

  // 3. If a file exists, pack the binary file into it
  if (data.attachment) {
    formData.append("attachment", data.attachment);
  }

  // 4. Send the container to the server instead of the raw object
  const res = await axiosInstance.post("/tasks", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.data;
};

type UpdateTaskPayload = {
  id: string;
  data: Partial<TaskFormValues> & { completed?: boolean };
};

// 📎 UPDATED FOR FILE UPLOADS
export const updateTask = async ({ id, data }: UpdateTaskPayload) => {
  const formData = new FormData();

  // We loop through whatever data fields are being updated and append them dynamically
  if (data.title) formData.append("title", data.title);
  if (data.priority) formData.append("priority", data.priority);
  if (data.description !== undefined)
    formData.append("description", data.description);

  // Booleans (true/false) must be converted to strings when appended to FormData
  if (data.completed !== undefined) {
    formData.append("completed", String(data.completed));
  }

  if (data.attachment) {
    formData.append("attachment", data.attachment);
  }

  const res = await axiosInstance.put(`/tasks/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.data;
};

export const deleteTask = async (id: string) => {
  await axiosInstance.delete(`/tasks/${id}`);
};
