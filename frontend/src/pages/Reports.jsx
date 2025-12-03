import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/reports/summary");
        setStats(data);
      } catch (err) {
        console.error("failed fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p style={{ textAlign: "center", marginTop: "2rem" }}>Loading reports...</p>;
  if (!stats) return <p style={{ textAlign: "center", marginTop: "2rem" }}>No data available.</p>;

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h2 style={{ marginBottom: "2rem", textAlign: "center" }}>System Reports</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "1.5rem",
      }}>
        <div style={cardStyle}>
          <h3>Total Users</h3>
          <p>{stats.users}</p>
        </div>
        <div style={cardStyle}>
          <h3>Total Reviews</h3>
          <p>{stats.reviews}</p>
        </div>
        <div style={cardStyle}>
          <h3>Pending Items</h3>
          <p>{stats.pending}</p>
        </div>
        <div style={cardStyle}>
          <h3>Approved Items</h3>
          <p>{stats.approved}</p>
        </div>
        <div style={cardStyle}>
          <h3>Rejected Items</h3>
          <p>{stats.rejected}</p>
        </div>
      </div>

      <div style={{ marginTop: "2rem", background: "#fff", borderRadius: "8px", padding: "1.5rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>Recent Activity</h3>
        {stats.recent && stats.recent.length > 0 ? (
          stats.recent.map(item => (
            <div
              key={item._id}
              style={{
                padding: ".5rem 0",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>{item.title}</span>
              <span style={{ color: "#666" }}>{item.status}</span>
            </div>
          ))
        ) : (
          <p style={{ color: "#999" }}>No recent activity.</p>
        )}
      </div>
    </div>
  );
}

const cardStyle = {
  background: "#222",
  color: "#fff",
  borderRadius: "8px",
  padding: "1.5rem",
  textAlign: "center",
  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
  fontSize: "18px",
};
