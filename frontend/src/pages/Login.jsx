import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Start loading state
    setError("");

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      // Set the error message from the backend (400 response)
      setError(err.response?.data?.msg || "Login failed due to network error.");
    } finally {
      setLoading(false);
    }
    // NOTE: The second identical try...catch block was removed for clean code.
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f3f3f3",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: "2rem",
          borderRadius: "8px",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          width: "300px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ marginBottom: "1rem", padding: ".5rem" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ marginBottom: "1rem", padding: ".5rem" }}
        />
        
        {/* Forgot Password Link */}
        <p style={{ marginBottom: "1rem", textAlign: "right" }}>
          <Link
            to="/forgot-password"
            style={{
              fontSize: "0.9rem",
              color: "#333",
              textDecoration: "none",
            }}
          >
            Forgot Password?
          </Link>
        </p>
        
        {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
        
        <button
          type="submit"
          disabled={loading}
          style={{
            background: "#333",
            color: "#fff",
            border: "none",
            padding: ".6rem",
            cursor: "pointer",
            marginBottom: "1rem", // Added spacing
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        
        {/* Registration Link (Styled to be prominent) */}
        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
          Don't have an account? 
          <Link 
            to="/register" 
            style={{ 
              color: "#423f3fff", // Use your brand color for emphasis
              textDecoration: "underline", 
              marginLeft: '5px' 
            }}
          >
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}