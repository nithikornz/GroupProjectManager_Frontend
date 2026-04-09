import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import MembersTab from "../components/MembersTab";
import TasksTab from "../components/TasksTab";
import ProgressTab from "../components/ProgressTab";
import TaskProgressModal from "../components/TaskProgressModal";

function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState([]);
  const [activeTab, setActiveTab] = useState("tasks");
  const [isOwner, setIsOwner] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [showEditProject, setShowEditProject] = useState(false);
  const [editProjectName, setEditProjectName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const fetchAll = async () => {
    try {
      const [membersRes, tasksRes, progressRes, projectsRes] = await Promise.all([
        api.get(`/project-members?project_id=${id}`),
        api.get(`/tasks?project_id=${id}`),
        api.get(`/progress`),
        api.get(`/projects`),
      ]);
      setMembers(membersRes.data);
      setTasks(tasksRes.data);
      setProgress(progressRes.data);

      const currentProject = projectsRes.data.find((p) => p.project_id === parseInt(id));
      setProject(currentProject);

      const me = membersRes.data.find((m) => m.user_id === user.user_id);
      setIsOwner(me?.role === "owner");
    } catch {
      setError("ไม่สามารถโหลดข้อมูลได้");
    }
  };

  useEffect(() => {
    fetchAll();
  }, [id]);

  const handleEditProject = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await api.put(`/projects/${id}`, {
        project_name: editProjectName,
        description: editDescription,
        project_id: parseInt(id),
      });
      setSuccess("แก้ไขโปรเจกต์สำเร็จ");
      setShowEditProject(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {project ? project.project_name : "รายละเอียดโปรเจกต์"}
            </h1>
            {project?.description && (
              <p className="text-sm text-gray-500 mt-1">{project.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            {isOwner && (
              <button
                onClick={() => {
                  setEditProjectName(project?.project_name || "");
                  setEditDescription(project?.description || "");
                  setShowEditProject(!showEditProject);
                }}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
              >
                แก้ไข
              </button>
            )}
            <button
              onClick={() => navigate("/projects")}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
            >
              ← กลับ
            </button>
            <button
              onClick={() => navigate(`/dashboard/${id}`)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              ดู Dashboard
            </button>
          </div>
        </div>

        {error && <div className="bg-red-100 text-red-600 px-4 py-2 rounded mb-4 text-sm">{error}</div>}
        {success && <div className="bg-green-100 text-green-600 px-4 py-2 rounded mb-4 text-sm">{success}</div>}

        {showEditProject && (
          <div className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h2 className="text-lg font-semibold mb-4">แก้ไขโปรเจกต์</h2>
            <form onSubmit={handleEditProject} className="space-y-3">
              <input
                type="text"
                value={editProjectName}
                onChange={(e) => setEditProjectName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ชื่อโปรเจกต์"
                required
              />
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="รายละเอียด"
                rows={2}
              />
              <div className="flex gap-2">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium">
                  บันทึก
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditProject(false)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="flex gap-2 mb-6">
          {["tasks", "members", "progress"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-200"}`}
            >
              {tab === "tasks" ? "Tasks" : tab === "members" ? "Members" : "Progress"}
            </button>
          ))}
        </div>

        {activeTab === "members" && (
          <MembersTab
            members={members}
            isOwner={isOwner}
            projectId={id}
            onRefresh={fetchAll}
            setError={setError}
            setSuccess={setSuccess}
          />
        )}

        {activeTab === "tasks" && (
          <TasksTab
            tasks={tasks}
            members={members}
            progress={progress}
            isOwner={isOwner}
            user={user}
            projectId={id}
            onRefresh={fetchAll}
            setError={setError}
            setSuccess={setSuccess}
            onSelectTask={setSelectedTask}
          />
        )}

        {activeTab === "progress" && (
          <ProgressTab
            progress={progress}
            tasks={tasks}
            isOwner={isOwner}
            user={user}
            onRefresh={fetchAll}
            setError={setError}
          />
        )}

        {selectedTask && (
          <TaskProgressModal
            task={selectedTask}
            progress={progress}
            onClose={() => setSelectedTask(null)}
          />
        )}

      </div>
    </div>
  );
}

export default ProjectDetail;
