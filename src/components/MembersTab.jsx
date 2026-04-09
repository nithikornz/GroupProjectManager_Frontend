import { useState } from "react";
import api from "../api/axios";

function MembersTab({ members, isOwner, projectId, onRefresh, setError, setSuccess }) {
  const [inviteEmail, setInviteEmail] = useState("");

  const handleInvite = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await api.post("/project-members", { project_id: parseInt(projectId), email: inviteEmail });
      setInviteEmail("");
      setSuccess("เพิ่มสมาชิกสำเร็จ");
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleRemoveMember = async (user_id) => {
    if (!confirm("ยืนยันการลบสมาชิกคนนี้ออกจากโปรเจกต์?")) return;
    try {
      await api.delete("/project-members", {
        data: { project_id: parseInt(projectId), user_id },
      });
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-lg font-semibold mb-4">สมาชิกในโปรเจกต์</h2>
      <div className="space-y-2 mb-6">
        {members.map((m) => (
          <div key={m.project_member_id} className="flex items-center justify-between border-b pb-2">
            <div>
              <p className="font-medium text-gray-800">{m.user_name}</p>
              <p className="text-sm text-gray-500">{m.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${m.role === "owner" ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"}`}>
                {m.role === "owner" ? "Owner" : "Member"}
              </span>
              {isOwner && m.role !== "owner" && (
                <button
                  onClick={() => handleRemoveMember(m.user_id)}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  ลบ
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isOwner && (
        <form onSubmit={handleInvite} className="flex gap-2">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="กรอก email เพื่อเพิ่มสมาชิก"
            required
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium">
            เพิ่ม
          </button>
        </form>
      )}
    </div>
  );
}

export default MembersTab;
