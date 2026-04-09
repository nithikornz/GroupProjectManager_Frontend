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

function TaskProgressModal({ task, progress, onClose }) {
  const taskProgress = [...progress]
    .filter((p) => p.task_id === task.task_id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: "rgba(0,0,0,0.3)" }}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{task.title}</h2>
            <p className="text-xs text-gray-500 mt-1">{task.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Progress ทั้งหมด</h3>
          {taskProgress.length === 0 ? (
            <p className="text-sm text-gray-500">ยังไม่มี Progress</p>
          ) : (
            <div className="space-y-3">
              {taskProgress.map((p) => (
                <div key={p.update_id} className="border-b pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.user_name}</p>
                      <p className="text-sm text-gray-700 mt-1">{p.note}</p>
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
                    <span className={`text-xs font-medium ml-2 shrink-0 ${reviewColor[p.review_status]}`}>
                      {p.review_status}
                    </span>
                  </div>
                  {p.review_note && (
                    <p className="text-xs text-gray-500 mt-1">💬 {p.review_note}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskProgressModal;
