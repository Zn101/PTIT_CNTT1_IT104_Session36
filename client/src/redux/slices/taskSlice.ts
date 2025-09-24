import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { type Task, fetchTasksApi, addTaskApi, updateTaskApi, deleteTaskApi } from "../../apis/api";

export const fetchTasks = createAsyncThunk<Task[]>("tasks/fetchTasks", async () => {
  return fetchTasksApi();
});

export const addTask = createAsyncThunk<Task, Omit<Task, "id">>(
  "tasks/addTask",
  async (task) => {
    return addTaskApi(task);
  }
);

export const updateTask = createAsyncThunk<Task, { id: number; updates: Partial<Task> }>(
  "tasks/updateTask",
  async ({ id, updates }) => {
    return updateTaskApi(id, updates);
  }
);

export const deleteTask = createAsyncThunk<number, number>(
  "tasks/deleteTask",
  async (id) => {
    await deleteTaskApi(id);
    return id;
  }
);

interface TaskState {
  tasks: Task[];
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  status: "idle",
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.status = "idle";
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || null;
      })
      .addCase(addTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.tasks.push(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action: PayloadAction<Task>) => {
        const index = state.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) state.tasks[index] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action: PayloadAction<number>) => {
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      });
  },
});

export default taskSlice.reducer;
