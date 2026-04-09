import { useNavigate, Link } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex items-center justify-between shadow-md">
      <Link to="/projects" className="text-xl font-bold tracking-wide">
        Group Project Manager
      </Link>

      <div className="flex items-center gap-4">
        <span className="text-sm">{user.user_name}</span>
        <button
          onClick={handleLogout}
          className="bg-white text-blue-600 text-sm px-3 py-1 rounded-lg hover:bg-gray-100 transition font-medium"
        >
          ออกจากระบบ
        </button>
      </div>
    </nav>
  );
}

export default Navbar;