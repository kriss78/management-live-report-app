import { useState } from "react";
import api from "../api/axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); setError("");
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data.message || "Check your email for reset link");
    } catch (err) {
      setError(err.response?.data?.message || "Error sending reset email");
    }
  };

  return (
    <div style={{
      height: "100vh", display: "flex", justifyContent: "center",
      alignItems: "center", background: "#f3f3f3"
    }}>
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff", padding: "2rem", borderRadius: "8px",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)", width: "300px"
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>
          Forgot Password
        </h2>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: "100%", marginBottom: "1rem", padding: ".5rem" }}
        />
        <button
          type="submit"
          style={{
            width: "100%", background: "#333", color: "#fff",
            border: "none", padding: ".6rem", cursor: "pointer"
          }}
        >
          Send Reset Link
        </button>
        {message && <p style={{ color: "green" }}>{message}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
    </div>
  );
}
