import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Navbar from "./components/Navbar";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!token) return <Navigate to="/login" />;
  if (user.system_role === "admin") return <Navigate to="/admin" />;
  return children;
};

const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" />;
  if (user.system_role !== "admin") return <Navigate to="/projects" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/projects" element={<PrivateRoute><Navbar /><Projects /></PrivateRoute>} />
        <Route path="/projects/:id" element={<PrivateRoute><Navbar /><ProjectDetail /></PrivateRoute>} />
        <Route path="/dashboard/:id" element={<PrivateRoute><Navbar /><Dashboard /></PrivateRoute>} />
        <Route path="/admin" element={<AdminRoute><Navbar /><Admin /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;