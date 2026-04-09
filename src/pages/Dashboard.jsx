import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

function Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const COLORS = [
    "bg-blue-500",
    "bg-green-500",
    "bg-orange-500",
    "bg-purple-500",
    "bg-red-500",
    "bg-yellow-500",
    "bg-pink-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-cyan-500",
  ];

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get(`/dashboard/${id}`);
        setMembers(data);
      } catch (err) {
        setError("ไม่สามารถโหลดข้อมูลได้");
      }
    };
    fetchDashboard();
  }, [id]);

  const totalScore = members.reduce((sum, m) => sum + Number(m.score), 0);

  const getPercent = (score) => {
    if (totalScore === 0) return 0;
    return ((Number(score) / totalScore) * 100).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Project Dashboard</h1>
          <button
            onClick={() => navigate(`/projects/${id}`)}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
          >
            ← กลับ
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-600 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-lg font-semibold mb-2">การมีส่วนร่วมของสมาชิก</h2>
          <p className="text-sm text-gray-500 mb-6">คะแนนรวมทั้งโปรเจกต์ {totalScore} คะแนน</p>

          {members.length === 0 ? (
            <p className="text-gray-500 text-sm">ยังไม่มีข้อมูล</p>
          ) : (
            <div className="space-y-6">
              {members.map((m, index) => (
                <div key={m.user_id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-500 w-5">
                        {index + 1}.
                      </span>
                      <span className="font-medium text-gray-800">{m.user_name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{m.score} คะแนน</span>
                      <span className="text-sm font-semibold text-blue-600 w-12 text-right">
                        {getPercent(m.score)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
                    <div
                      className={`${COLORS[index % COLORS.length]} h-3 rounded-full transition-all duration-500`}
                      style={{ width: `${getPercent(m.score)}%` }}
                    />
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500 ml-7">
                    <span>Task ทั้งหมด <strong>{m.total_tasks}</strong></span>
                    <span className="text-green-600">Completed <strong>{m.completed_tasks}</strong></span>
                    <span className="text-yellow-600">In Progress <strong>{m.in_progress_tasks}</strong></span>
                    <span className="text-gray-400">To Do <strong>{m.todo_tasks}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;