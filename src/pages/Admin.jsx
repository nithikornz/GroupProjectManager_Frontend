import { useState, useEffect } from "react";
import api from "../api/axios";

function Admin() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState("users");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data);
    } catch (err) {
      setError("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
    }
  };

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/admin/projects");
      setProjects(data);
    } catch (err) {
      setError("ไม่สามารถโหลดข้อมูลโปรเจกต์ได้");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchProjects();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!confirm("ยืนยันการลบผู้ใช้นี้?")) return;
    setError(""); setSuccess("");
    try {
      await api.delete(`/admin/users/${id}`);
      setSuccess("ลบผู้ใช้สำเร็จ");
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDeleteProject = async (id) => {
    if (!confirm("ยืนยันการลบโปรเจกต์นี้?")) return;
    setError(""); setSuccess("");
    try {
      await api.delete(`/admin/projects/${id}`);
      setSuccess("ลบโปรเจกต์สำเร็จ");
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Panel</h1>

        {error && (
          <div className="bg-red-100 text-red-600 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 text-green-600 px-4 py-2 rounded mb-4 text-sm">
            {success}
          </div>
        )}

        <div className="flex gap-2 mb-6">
          {["users", "projects"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab === "users" ? "Users" : "Projects"}
            </button>
          ))}
        </div>

        {activeTab === "users" && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">ชื่อ</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.user_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{u.user_id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{u.user_name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        u.system_role === "admin"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {u.system_role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.system_role !== "admin" && (
                        <button
                          onClick={() => handleDeleteUser(u.user_id)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium"
                        >
                          ลบ
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "projects" && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">ชื่อโปรเจกต์</th>
                  <th className="px-4 py-3 text-left">รายละเอียด</th>
                  <th className="px-4 py-3 text-left">วันที่สร้าง</th>
                  <th className="px-4 py-3 text-left">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {projects.map((p) => (
                  <tr key={p.project_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{p.project_id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{p.project_name}</td>
                    <td className="px-4 py-3 text-gray-600">{p.description || "-"}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(p.created_at).toLocaleDateString("th-TH")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDeleteProject(p.project_id)}
                        className="text-red-500 hover:text-red-700 text-xs font-medium"
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;