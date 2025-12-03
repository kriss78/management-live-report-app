import { useEffect, useState } from "react";
import api from "../../api/axios"; // Adjust path as needed

export default function () {
  // 1. State Initialization
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. Data Fetching
  useEffect(() => {
    const fetchReports = async () => {
      try {
        // Use the correct endpoint for fetching reports submitted by the current user
        const { data } = await api.get("/reports/my-reports"); 
        setReports(data);
      } catch (err) {
        console.error("Failed to load user reports:", err);
        // Display a general error message to the user if needed
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  // 3. Loading State Render
  if (loading) return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: '1.5rem' }}>My Reports Overview</h2>
      <p style={{ textAlign: "center" }}>Loading your reports...</p>
    </div>
  );

  // 4. Final Render
  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: '1.5rem', color: '#333' }}>My Reports Overview</h2>
      
      {reports.length === 0 ? (
        <p style={{ textAlign: "center", border: '1px solid #ccc', padding: '1.5rem' }}>
          You have not submitted any reports yet.
        </p>
      ) : (
        <table width="100%" cellPadding="12" style={{ borderCollapse: "collapse", background: '#fff', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
          <thead style={{ background: "#423f3fff", color: "#fff" }}>
            <tr>
              <th>Title</th>
              <th>Department</th>
              <th>Period</th>
              <th>Status</th>
              <th>Date Submitted</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r._id} style={{ borderBottom: '1px solid #eee' }}>
                <td>{r.title}</td>
                <td>{r.department}</td>
                <td>{r.period}</td>
                {/* Highlight status using color */}
                <td style={{ fontWeight: 'bold', color: r.status === 'approved' ? '#4CAF50' : r.status === 'needs_correction' ? '#F44336' : '#FFC107' }}>
                    {r.status.toUpperCase().replace('_', ' ')}
                </td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>
                  <a href={`http://localhost:8700/${r.fileUrl}`} target="_blank" rel="noreferrer" style={{ color: '#423f3fff', textDecoration: 'underline' }}>
                    View File
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
