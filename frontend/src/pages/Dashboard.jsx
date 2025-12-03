import { useAuth } from "../context/AuthContext.jsx";
//import { useContext } from "react";
// import { AuthContext } from "../context/AuthContext";
import { useNavigate, Outlet, Link } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "220px",
          background: "#222",
          color: "#fff",
          padding: "1rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h2 style={{ marginBottom: "2rem" }}>Dashboard</h2>
          <nav style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {/* role‑based and general routes */}
              {user.role === "admin" && (
            <Link to="/admin" style={{ color: "#fff", textDecoration: "none" }}>
                Go to Admin Panel
            </Link>
            )}
            <Link to="/dashboard" style={{ color: "#fff", textDecoration: "none" }}>Home</Link>
            <Link to="/dashboard/profile" style={{ color: "#fff", textDecoration: "none" }}>Profile</Link>
            <Link to="/review-panel" style={{ color: "#fff", textDecoration: "none" }}>Review Panel</Link>
            <Link to="/reports" style={{ color: "#fff", textDecoration: "none" }}>Reports</Link>

            <Link to="/dashboard/settings" style={{ color: "#fff", textDecoration: "none" }}>Settings</Link>
          </nav>
        </div>
        <button onClick={handleLogout} style={{ background: "#444", color: "#fff", border: "none", padding: ".5rem" }}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "2rem", background: "#f5f5f5" }}>
        <header style={{ marginBottom: "1rem", display: "flex", justifyContent: "space-between" }}>
          <h3>Welcome {user?.username.charAt(0).toUpperCase() + user.username.slice(1) || "User"}</h3>
        </header>

        <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "8px" }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}


/* My simplest Dash 
import { Outlet } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: "2rem" }}>
      <h2>Dashboard</h2>
      {user ? (
        <>
          <p>Welcome, 
            <strong>{user.username} <br></br></strong>
            Role : ({user.role})
          </p>
          <button onClick={logout}>
            Logout
          </button>
      <Outlet />
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

*/