import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/stores/index";
import { fetchTasks, addTask, deleteTask, updateTask } from "../redux/slices/taskSlice";
import type { Task } from "../redux/types/types";

export default function TaskManager() {
  const dispatch = useDispatch<AppDispatch>();
  const { tasks, status } = useSelector((state: RootState) => state.tasks);

  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("");
  const [errors, setErrors] = useState<{ taskName?: boolean; priority?: boolean }>({});
  const [editTaskId, setEditTaskId] = useState<number | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleAddOrUpdateTask = () => {
    const newErrors: { taskName?: boolean; priority?: boolean } = {};
    if (!taskName.trim()) newErrors.taskName = true;
    if (
      tasks.some(
        (t) =>
          t?.taskName?.toLowerCase() === taskName.trim().toLowerCase() &&
          t.id !== editTaskId
      )
    )
    newErrors.taskName = true;

    if (!priority) newErrors.priority = true;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      inputRef.current?.focus();
      return;
    }

    if (editTaskId !== null) {
      dispatch(updateTask({ id: editTaskId, updates: { taskName: taskName.trim(), priority } }));
    } else {
      dispatch(addTask({ taskName: taskName.trim(), completed: false, priority }));
    }

    setTaskName("");
    setPriority("");
    setErrors({});
    setEditTaskId(null);
    inputRef.current?.focus();
  };

  const handleEditClick = (task: Task) => {
    setTaskName(task.taskName);
    setPriority(task.priority);
    setEditTaskId(task.id);
    inputRef.current?.focus();
  };

  const handleConfirmDelete = () => {
    if (taskToDelete !== null) {
      dispatch(deleteTask(taskToDelete));
      setTaskToDelete(null);
    }
  };

  const handleToggleCompleted = (task: Task) => {
    dispatch(updateTask({
      id: task.id,
      updates: { 
        ...task,
        completed: !task.completed 
      }
    }));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "danger";
      case "Medium":
        return "warning text-dark";
      case "Low":
        return "success";
      default:
        return "secondary";
    }
  };

  return (
    <div style={{ position: "relative" }}>
      {status === "loading" && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(255,255,255,0.7)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      <div style={{ backgroundColor: "#f3f4f6", width: "600px" }} className="p-4 mx-auto">
        <h2 className="mb-4">📓 Task Manager</h2>

        <div className="bg-white rounded-3 shadow-sm p-3 mb-3 d-flex align-items-end gap-2">
          <input
            ref={inputRef}
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="Công việc mới"
            className={`form-control ${errors.taskName ? "border-danger" : ""}`}
            style={{ flex: 1 }}
          />

          <div style={{ position: "relative", width: "120px" }}>
            <label
              htmlFor="priority"
              style={{
                position: "absolute",
                top: "-0.6rem",
                left: "0.5rem",
                backgroundColor: "white",
                padding: "0 0.25rem",
                fontSize: "0.8rem",
                color: errors.priority ? "red" : "#6c757d",
              }}
            >
              Ưu tiên
            </label>
            <select
              id="priority"
              className={`form-select ${errors.priority ? "border-danger" : ""}`}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="">Chọn độ ưu tiên</option>
              <option value="High">Cao</option>
              <option value="Medium">Trung bình</option>
              <option value="Low">Thấp</option>
            </select>
          </div>

          <button
            className="btn text-white"
            style={{ backgroundColor: "#1976d2" }}
            onClick={handleAddOrUpdateTask}
          >
            {editTaskId !== null ? "Cập nhật" : "Thêm"}
          </button>
        </div>

        <div className="bg-white rounded-3 shadow-sm p-3 mb-3 d-flex align-items-end gap-3">
          <div className="d-flex gap-3">
            <div style={{ position: "relative", width: "145px" }}>
              <label
                htmlFor="statusFilter"
                style={{
                  position: "absolute",
                  top: "-0.6rem",
                  left: "0.5rem",
                  backgroundColor: "white",
                  padding: "0 0.25rem",
                  fontSize: "0.8rem",
                  color: "#6c757d",
                }}
              >
                Trạng thái
              </label>
              <select
                id="statusFilter"
                className="form-select px-2"
                style={{ width: "145px" }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Tất cả</option>
                <option value="completed">Hoàn thành</option>
                <option value="incomplete">Chưa hoàn thành</option>
              </select>
            </div>

            <div style={{ position: "relative", width: "145px" }}>
              <label
                htmlFor="priorityFilter"
                style={{
                  position: "absolute",
                  top: "-0.6rem",
                  left: "0.5rem",
                  backgroundColor: "white",
                  padding: "0 0.25rem",
                  fontSize: "0.8rem",
                  color: "#6c757d",
                }}
              >
                Ưu tiên
              </label>
              <select
                id="priorityFilter"
                className="form-select px-2"
                style={{ width: "145px" }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="">Tất cả</option>
                <option value="High">Cao</option>
                <option value="Medium">Trung bình</option>
                <option value="Low">Thấp</option>
              </select>
            </div>
          </div>

          <input
            type="text"
            placeholder="Tìm kiếm"
            className="form-control"
            style={{ flex: 1 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <div>
          {tasks
            .filter((task) => {
              if (statusFilter === "completed" && !task.completed) return false;
              if (statusFilter === "incomplete" && task.completed) return false;
              if (priorityFilter && task.priority !== priorityFilter) return false;
              if (searchText && !task.taskName.toLowerCase().includes(searchText.toLowerCase()))
                return false;
              return true;
            })
            .map((task) => (
              <div
                key={task.id}
                className="TaskItem bg-white rounded-3 shadow-sm p-3 mb-3 d-flex justify-content-between align-items-center"
              >
                <div className="d-flex align-items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleCompleted(task)}
                  />
                  <p className={`mb-0 ${task.completed ? "text-decoration-line-through" : ""}`}>
                    {task.taskName}
                  </p>
                  <p
                    className={`bg-${getPriorityColor(task.priority)} rounded-pill text-white px-3 py-1 mb-0`}
                  >
                    {task.priority}
                  </p>
                </div>
                <div className="Tool d-flex gap-2">
                  <button className="btn btn-light p-1" onClick={() => handleEditClick(task)}>
                    🖊️
                  </button>
                  <button className="btn btn-light p-1" onClick={() => setTaskToDelete(task.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {taskToDelete !== null && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Xác nhận xóa</h5>
                <button type="button" className="btn-close" onClick={() => setTaskToDelete(null)}></button>
              </div>
              <div className="modal-body">
                <p>Bạn có chắc muốn xóa công việc này không?</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setTaskToDelete(null)}>
                  Hủy
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
