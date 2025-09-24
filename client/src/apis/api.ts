import axios from "axios";

export interface Task {
  id: number;
  taskName: string;
  completed: boolean;
  priority: string;
}

const API_URL = "http://localhost:3001/tasks";

export const fetchTasksApi = async (): Promise<Task[]> => {
  const res = await axios.get<Task[]>(API_URL);
  return res.data;
};

export const addTaskApi = async (task: Omit<Task, "id">): Promise<Task> => {
  const res = await axios.post<Task>(API_URL, task);
  return res.data;
};

export const updateTaskApi = async (
  id: number,
  updates: Partial<Task>
): Promise<Task> => {
  const res = await axios.put<Task>(`${API_URL}/${id}`, updates);
  return res.data;
};

export const deleteTaskApi = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
