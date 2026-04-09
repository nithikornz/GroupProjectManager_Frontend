import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects");
      setProjects(data);
    } catch (err) {
      setError("ไม่สามารถโหลดโปรเจกต์ได้");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/projects", { project_name: projectName, description });
      setProjectName("");
      setDescription("");
      setShowForm(false);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDelete = async (project_id) => {
    if (!confirm("ยืนยันการลบโปรเจกต์นี้? ข้อมูลทั้งหมดจะถูกลบด้วย")) return;
    try {
      await api.delete(`/projects/${project_id}`, {
        data: { project_id }
      });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">โปรเจกต์ของฉัน</h1>
          {user.system_role !== "admin" && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              + สร้างโปรเจกต์
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-100 text-red-600 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h2 className="text-lg font-semibold mb-4">สร้างโปรเจกต์ใหม่</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชื่อโปรเจกต์
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="กรอกชื่อโปรเจกต์"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  รายละเอียด
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="กรอกรายละเอียดโปรเจกต์"
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                >
                  สร้าง
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        )}

        {projects.length === 0 ? (
          <div className="text-center text-gray-500 mt-12">
            ยังไม่มีโปรเจกต์ กดสร้างโปรเจกต์ใหม่ได้เลย
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => (
              <div
                key={project.project_id}
                onClick={() => navigate(`/projects/${project.project_id}`)}
                className="bg-white p-5 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {project.project_name}
                  </h2>
                  <span className={`text-xs px-2 py-1 rounded-full ${project.my_role === "owner"
                    ? "bg-blue-100 text-blue-600"
                    : "bg-gray-100 text-gray-600"
                    }`}>
                    {project.my_role === "owner" ? "Owner" : "Member"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  {project.description || "ไม่มีรายละเอียด"}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <div className="mt-2">
                    <p className="text-xs text-gray-400">Created by {project.creator_name}</p>
                    <p className="text-xs text-gray-400">{new Date(project.created_at).toLocaleDateString("th-TH")}</p>
                  </div>
                  {project.my_role === "owner" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(project.project_id);
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      ลบ
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;