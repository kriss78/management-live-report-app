import { useState } from "react";
import api from "../api/axios";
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
// Define the standard period options for the report
const reportPeriods = [
  "pending", "daily", "weekly", "monthly", "annual"
];

export default function SubmitReport() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  // Default department state to the first valid option
  const [department, setDepartment] = useState("depatments[0]");
  // Default period to the first option or empty string if N/A is allowed
  const [period, setPeriod] = useState("reportPeriods[0]");
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!file) return setMsg("Attach a file first.");
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("department", department);
    formData.append("period", period);
    formData.append("file", file);
    try {
      const { data } = await api.post("/reports", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMsg("Report submitted successfully.");
      setTitle("");
      setDescription("");
      setDepartment("departments[0]");
      setPeriod("");
      setFile(null);
      // Manually clear the file input field (optional, for better UX)
      document.getElementById('file-input').value = '';
    } catch (err) {
      setMsg(err.response?.data?.msg || "Failed to upload.");
    } finally {
      setLoading(false);
    }
  };
    return (
            <div style={{ padding: "2rem", maxWidth: 600, margin: "auto" }}>
                <h2>Submit New Report</h2>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    
                    <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Title"
                        required
                    />
                    
                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Description"
                        rows={3}
                    />
                    
                    {/* NEW: Department Dropdown */}
                    <select
                        name="department"
                        value={department}
                        onChange={e => setDepartment(e.target.value)}
                        required
                    >
                        {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                    
                    <select
                    name="period"
                    value={period}
                    onChange={e => setPeriod(e.target.value)}
                    required
                    >
                      <option value="" disabled>Select Report Period</option>
                        {reportPeriods.map(p => (
                          <option key={p} value={p}>{p}</option>
                          ))}
                    </select>
                    
                    <input 
                        type="file" 
                        id="file-input" // Added ID for clearing the field
                        onChange={e => setFile(e.target.files[0])} 
                        required 
                    />
                    
                    <button disabled={loading}>{loading ? "Uploading..." : "Submit Report"}</button>
                </form>
                {msg && <p style={{ marginTop: "1rem", color: msg.includes("successfully") ? 'green' : 'red' }}>{msg}</p>}
            </div>
        );
}
