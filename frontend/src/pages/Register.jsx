// src/pages/Register.jsx

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom"; // Import useNavigate and Link
import api from "../api/axios";

// CRITICAL: Full Department list from backend/models/User.js
const departments = [
    "Direction Générale",
    "IT",
    "Marketing",
    "Finance", 
    "Ressources Humaines",
    "Sécurité", 
    "House Keeping", 
    "Technique et maintenance",
    "Evenementiel",
    "Dépot Général",
    "contrôle et caisse",
    "Front-office",
    "Restaurant",
    "Bar",
    "Cuisine",
    "Patisserie"
];

export default function Register() {
    // State is now managed individually (matching Login.jsx style)
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState(departments[0]); // Default to the first option
    
    const [error, setError] = useState(""); // Used for backend error messages
    const [msg, setMsg] = useState(""); // Used for success messages
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate(); // Used for redirection after successful registration

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(""); // Clear previous errors
        setMsg(""); // Clear previous success messages
        
        // Data object to send to the backend
        const formData = { username, email, password, department };

        try {
            await api.post("/auth/register", formData);
            
            // On success: Display message and redirect to login
            setMsg("Registration successful! Redirecting to login...");
            
            // Navigate to login page after a short delay (optional, but good UX)
            setTimeout(() => {
                navigate("/login"); 
            }, 1500); 

        } catch (err) {
            console.error("Registration error:", err);
            // Set error message from the backend (e.g., "Email already in use")
            setError(err.response?.data?.msg || "Registration failed due to network error.");
        } finally {
            setLoading(false); 
        }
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
                    gap: "1rem", // Added gap for spacing inputs
                }}
            >
                <h2 style={{ textAlign: "center" }}>Create Account</h2>
                
                {/* Username */}
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    style={{ padding: ".5rem" }}
                />
                
                {/* Email */}
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: ".5rem" }}
                />
                
                {/* Password */}
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: ".5rem" }}
                />

                {/* Department Selection */}
                <select
                    name="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    style={{ padding: ".5rem" }}
                >
                    <option value="" disabled>Select Department</option>
                    {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                    ))}
                </select>
                
                {msg && <p style={{ color: "green", textAlign: 'center' }}>{msg}</p>}
                {error && <p style={{ color: "red", textAlign: 'center' }}>{error}</p>}
                
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        background: loading ? '#ccc' : '#333',
                        color: "#fff",
                        border: "none",
                        padding: ".6rem",
                        cursor: loading ? 'default' : 'pointer',
                    }}
                >
                    {loading ? "Registering..." : "Register"}
                </button>
                
                <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
                    Already have an account? 
                    <Link to="/login" style={{ color: "#333", textDecoration: "underline", marginLeft: '5px' }}>
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}