import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Helper function to check for multiple roles (reusable logic)
const hasRole = (userRole, requiredRoles) => {
    return requiredRoles.includes(userRole);
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const role = user?.role; // Get the user's current role

  // Define the base style for all links
  const linkStyle = { color: "#fff", marginLeft: "1rem", textDecoration: "none" };

  return (
    <nav
      style={{
        padding: "1rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#423f3fff",
        color: "#fff",
      }}
    >
      <div>
        {/* Dashboard (Default authenticated view)*/}
        <Link to="/dashboard" style={{ color: "#fff", textDecoration: "none" }}>
          Dashboard
        </Link>

        {/*Submit Report (Accessible to ALL users)*/}
        {/*user && ( // All logged-in users need this
          <Link to="/submit" style={linkStyle}>
            Submit Report
          </Link>
        )*/}

                {/*Submit Report (Accessible to ALL users)*/}
        {user && ( // All logged-in users need this
          <Link to="/dashboard/my-reports" style={linkStyle}>
            My Reports
          </Link>
        )}

        {/*Review Panel (RBAC: Reviewers and Managers)*/}
        {hasRole(role, ["reviewer", "manager"]) && (
          <Link to="/review" style={linkStyle}>
            Review Panel
          </Link>
        )}

        {/* Admin Panel (role-based access controlRBAC: Manager only - your existing code)
         
         {user?.role === "manager" && ( */ }
        {hasRole(role, ["manager"]) && (
          <Link
            to="/admin" style={linkStyle}
            //style={{ color: "#fff", marginLeft: "1rem", textDecoration: "none" }}
          >
            Admin
          </Link>
        )}
      </div>
        {/* right side */}
      {user && (
        <button
          onClick={logout}
          style={{
            background: "transparent",
            border: "1px solid #fff",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      )}
    </nav>
  );
}
