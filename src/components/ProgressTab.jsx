import { useState } from "react";
import api from "../api/axios";

const reviewColor = { pending: "text-gray-500", approved: "text-green-600", rejected: "text-red-500" };

const parseFiles = (file_url) => {
  try {
    if (!file_url) return [];
    const parsed = JSON.parse(file_url);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

function ProgressTab({ progress, tasks, isOwner, user, onRefresh, setError }) {
  const [reviewNote, setReviewNote] = useState({});

  const handleReview = async (update_id, action) => {
    try {
      await api.put(`/progress/${update_id}/${action}`, {
        review_note: reviewNote[update_id] || null,
      });
      setReviewNote((prev) => ({ ...prev, [update_id]: "" }));
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDeleteProgress = async (update_id) => {
    if (!confirm("ยืนยันการลบ progress นี้?")) return;
    try {
      await api.delete(`/progress/${update_id}`);
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const projectProgress = progress.filter((p) => tasks.some((t) => t.task_id === p.task_id));
  const sorted = [...projectProgress].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-lg font-semibold mb-4">ความคืบหน้าทั้งหมด</h2>
      {sorted.length === 0 ? (
        <p className="text-gray-500 text-sm">ยังไม่มีการอัปเดต</p>
      ) : (
        <div className="space-y-3">
          {sorted.map((p) => (
            <div key={p.update_id} className="border-b pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.user_name}</p>
                      <p className="text-xs text-gray-500">Task: {p.task_title}</p>
                      <p className="text-sm text-gray-700 mt-1">{p.note}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(p.created_at).toLocaleString("th-TH")}</p>
                    </div>
                    {p.user_id === user.user_id && p.review_status === "pending" && (
                      <button
                        onClick={() => handleDeleteProgress(p.update_id)}
                        className="text-xs text-red-500 hover:text-red-700 font-medium ml-2"
                      >
                        ลบ
                      </button>
                    )}
                  </div>
                  {parseFiles(p.file_url).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {parseFiles(p.file_url).map((url, index) => {
                        const filename = url.split("/").pop();
                        const displayName = filename.split("-").slice(1).join("-") || filename;
                        return (
                          <a
                            key={index}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
                          >
                            {filename.endsWith(".pdf") ? "📄" : "🖼️"} {displayName}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className={`text-xs font-medium ${reviewColor[p.review_status]}`}>
                    {p.review_status}
                  </p>
                  {p.review_note && (
                    <p className="text-xs text-gray-500 mt-1">💬 {p.review_note}</p>
                  )}
                  {isOwner && p.review_status === "pending" && (
                    <div className="flex flex-col gap-1 mt-1">
                      <input
                        type="text"
                        value={reviewNote[p.update_id] || ""}
                        onChange={(e) => setReviewNote((prev) => ({ ...prev, [p.update_id]: e.target.value }))}
                        className="border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="เหตุผล (ถ้ามี)..."
                      />
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleReview(p.update_id, "approve")}
                          className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReview(p.update_id, "reject")}
                          className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 transition"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProgressTab;
