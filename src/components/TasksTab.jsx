import { useState } from "react";
import api from "../api/axios";

const statusLabel = { todo: "To Do", in_progress: "In Progress", completed: "Completed" };
const statusColor = { todo: "bg-gray-100 text-gray-600", in_progress: "bg-yellow-100 text-yellow-600", completed: "bg-green-100 text-green-600" };
const priorityColor = { low: "text-green-500", medium: "text-yellow-500", high: "text-red-500" };
const reviewColor = { pending: "text-gray-500", approved: "text-green-600", rejected: "text-red-500" };

function TasksTab({ tasks, members, progress, isOwner, user, projectId, onRefresh, setError, setSuccess, onSelectTask }) {
  const [newTask, setNewTask] = useState({ title: "", description: "", priority: "medium", due_date: "", assigned_to: "" });
  const [newNote, setNewNote] = useState({});
  const [newFiles, setNewFiles] = useState({});
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await api.post("/tasks", {
        project_id: parseInt(projectId),
        assigned_to: parseInt(newTask.assigned_to),
        title: newTask.title,
        description: newTask.description,
        priority: newTask.priority,
        due_date: newTask.due_date || null,
      });
      setNewTask({ title: "", description: "", priority: "medium", due_date: "", assigned_to: "" });
      setSuccess("สร้าง Task สำเร็จ");
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDeleteTask = async (task_id) => {
    if (!confirm("ยืนยันการลบ Task นี้? progress ทั้งหมดจะถูกลบด้วย")) return;
    try {
      await api.delete(`/tasks/${task_id}`, { data: { project_id: parseInt(projectId) } });
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleStatusChange = async (task_id, status) => {
    try {
      await api.put(`/tasks/${task_id}/status`, { status });
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleAddProgress = async (task_id) => {
    const note = newNote[task_id];
    if (!note) return;
    try {
      const formData = new FormData();
      formData.append("task_id", task_id);
      formData.append("note", note);
      (newFiles[task_id] || []).forEach((file) => formData.append("files", file));

      await api.post("/progress", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setNewNote((prev) => ({ ...prev, [task_id]: "" }));
      setNewFiles((prev) => ({ ...prev, [task_id]: [] }));
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const sortedTasks = [...tasks]
    .filter((t) => !filterStatus || t.status === filterStatus)
    .filter((t) => !filterPriority || t.priority === filterPriority)
    .sort((a, b) => {
      const order = { in_progress: 0, todo: 1, completed: 2 };
      return order[a.status] - order[b.status];
    });

  return (
    <div className="space-y-4">
      {isOwner && (
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-lg font-semibold mb-4">สร้าง Task ใหม่</h2>
          <form onSubmit={handleCreateTask} className="space-y-3">
            <input
              type="text"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ชื่อ Task"
              required
            />
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="รายละเอียด"
              rows={2}
            />
            <div className="flex gap-2">
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                type="date"
                value={newTask.due_date}
                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newTask.assigned_to}
                onChange={(e) => setNewTask({ ...newTask, assigned_to: e.target.value })}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">มอบหมายให้...</option>
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>{m.user_name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium">
              สร้าง Task
            </button>
          </form>
        </div>
      )}

      <div className="flex gap-2 mb-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center text-gray-500 mt-8">ยังไม่มี Task</div>
      ) : (
        sortedTasks.map((task) => {
          const latestProgress = progress.filter((p) => p.task_id === task.task_id).slice(-1)[0];

          return (
            <div key={task.task_id} className="bg-white p-5 rounded-xl shadow-md">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3
                    className="font-semibold text-gray-800 cursor-pointer hover:text-blue-600 transition"
                    onClick={() => onSelectTask(task)}
                  >
                    {task.title}
                  </h3>
                  <p className="text-sm text-gray-500">{task.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColor[task.status]}`}>
                    {statusLabel[task.status]}
                  </span>
                  {isOwner && task.status !== "completed" && (
                    <button
                      onClick={() => handleDeleteTask(task.task_id)}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      ลบ
                    </button>
                  )}
                </div>
              </div>

              {task.assigned_to === user.user_id && task.status !== "completed" && (
                <div className="flex gap-2 mb-3">
                  {["todo", "in_progress"].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(task.task_id, s)}
                      className={`text-xs px-3 py-1 rounded-full border transition ${task.status === s
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300 text-gray-600 hover:bg-gray-100"
                        }`}
                    >
                      {statusLabel[s]}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-4 text-xs text-gray-500 mb-3">
                <span>มอบหมาย: <strong>{task.assigned_user_name}</strong></span>
                <span className={priorityColor[task.priority]}>Priority: {task.priority}</span>
                {task.due_date && <span>Due: {new Date(task.due_date).toLocaleDateString("th-TH")}</span>}
                <span>Created: {new Date(task.created_at).toLocaleDateString("th-TH")}</span>
              </div>

              {isOwner && task.status !== "completed" && (
                <div className="mb-3">
                  <button
                    onClick={() => handleStatusChange(task.task_id, "completed")}
                    className="text-xs px-3 py-1 rounded-full border transition border-green-400 text-green-600 hover:bg-green-50"
                  >
                    ✓ Complete Task
                  </button>
                </div>
              )}

              {latestProgress && (
                <div className="bg-gray-50 rounded-lg px-3 py-2 mb-3 text-xs text-gray-600">
                  <span className="font-medium">Progress ล่าสุด: </span>
                  {latestProgress.note}
                  <span className={`ml-2 font-medium ${reviewColor[latestProgress.review_status]}`}>
                    ({latestProgress.review_status})
                  </span>
                </div>
              )}

              {task.assigned_to === user.user_id && task.status !== "completed" && (
                <div className="flex flex-col gap-2 mt-2">
                  <input
                    type="text"
                    value={newNote[task.task_id] || ""}
                    onChange={(e) => setNewNote((prev) => ({ ...prev, [task.task_id]: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="บันทึกความคืบหน้า..."
                  />
                  <label className="cursor-pointer inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200 transition text-sm w-fit">
                    📎 แนบไฟล์
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => setNewFiles((prev) => ({ ...prev, [task.task_id]: Array.from(e.target.files) }))}
                      className="hidden"
                    />
                  </label>
                  {newFiles[task.task_id]?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {newFiles[task.task_id].map((file, index) => (
                        <div key={index} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-lg">
                          <span>{file.name.endsWith(".pdf") ? "📄" : "🖼️"} {file.name}</span>
                          <button
                            onClick={() => setNewFiles((prev) => ({
                              ...prev,
                              [task.task_id]: prev[task.task_id].filter((_, i) => i !== index),
                            }))}
                            className="text-red-400 hover:text-red-600 ml-1 font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => handleAddProgress(task.task_id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition text-sm w-fit"
                  >
                    บันทึก
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default TasksTab;
