import { useState } from "react";
import ReviewPanel from "./ReviewPanel";
import Reports from "./Reports";
// import UserPanel from "./UserPanel"; // when do you add user mgmt ?cris

export default function Admin() {
  const [section, setSection] = useState("reviews");

  const renderSection = () => {
    switch (section) {
      case "reviews":
        return <ReviewPanel />;
      case "reports":
        return <Reports />;
      // case "users":
      //   return <UserPanel />;
      default:
        return <p style={{ textAlign: "center" }}>Select a panel.</p>;
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      background: "#f9f9f9",
      fontFamily: "sans-serif"
    }}>
      <header
        style={{
          background: "#222",
          color: "#fff",
          padding: "1rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <h1 style={{ margin: 0, fontSize: "1.5rem", letterSpacing: ".03em" }}>
          Admin Dashboard
        </h1>
        <nav style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={() => setSection("reviews")}
            style={navBtn(section === "reviews")}
          >
            Reviews
          </button>
          <button
            onClick={() => setSection("reports")}
            style={navBtn(section === "reports")}
          >
            Reports
          </button>
          {/* best approach is to control user login , active ...
          <button
            onClick={() => setSection("users")}
            style={navBtn(section === "users")}
          >
            Users
          </button> */}
        </nav>
      </header>

      <main style={{ flex: 1, padding: "2rem" }}>
        {renderSection()}
      </main>
    </div>
  );
}

const navBtn = (active) => ({
  background: active ? "#fff" : "transparent",
  color: active ? "#000" : "#fff",
  border: "none",
  borderRadius: "4px",
  padding: ".5rem 1rem",
  cursor: "pointer",
  fontWeight: active ? "bold" : "normal",
});
