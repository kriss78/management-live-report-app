import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Link } from "react-router-dom";

export default function Home() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data } = await api.get("/reports/mine");
        setReports(data);
        setStats({
          total: data.length,
          pending: data.filter(r => r.status === "submitted").length, // instead of pending
          approved: data.filter(r => r.status === "approved").length,
          rejected: data.filter(r => r.status === "rejected").length,
        });
      } catch (err) {
        console.error("failed to fetch reports", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading dashboard...</p>;

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Welcome to your Dashboard</h2>
        <Link to="/submit" style={btnStyle}>+ Submit New Report</Link>
      </header>

      <section style={statsBox}>
        <div><strong>Total:</strong> {stats.total}</div>
        <div><strong>Pending:</strong> {stats.pending}</div>
        <div style={{ color: "green" }}><strong>Approved:</strong> {stats.approved}</div>
        <div style={{ color: "red" }}><strong>Rejected:</strong> {stats.rejected}</div>
      </section>

      <h3 style={{ marginTop: "2rem" }}>Recent Reports</h3>
      {reports.length === 0 ? (
        <p>No reports submitted yet. <Link to="/submit">Submit one →</Link></p>
      ) : (
        <table width="100%" border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
          <thead style={{ background: "#eee" }}>
            <tr>
              <th>Title</th>
              <th>Dept</th>
              <th>Period</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            {reports.slice(0, 5).map(r => (
              <tr key={r._id}>
                <td>{r.title}</td>
                <td>{r.department}</td>
                <td>{r.period}</td>
                <td>{r.status}</td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>
                  {r.fileUrl ? (
                  <a 
                        href={`http://localhost:8700/${r.fileUrl}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ color: '#423f3fff', textDecoration: 'underline' }}
                    >
                    View File
                  </a>
                  ): (
                  <span>N/A</span> // Display N/A if the file URL is missing
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const btnStyle = {
  background: "#222",
  color: "#fff",
  textDecoration: "none",
  padding: ".5rem 1rem",
  borderRadius: "4px",
};

const statsBox = {
  display: "flex",
  justifyContent: "space-around",
  marginTop: "1rem",
  background: "#f9f9f9",
  padding: "1rem",
  borderRadius: "6px",
};
