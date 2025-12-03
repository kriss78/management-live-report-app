import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ReviewPanel() {
 // const [pending, setPending] = useState([]); instead we gonna use items to be more generic
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [queueMode, setQueueMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetchReviews = async() => {
      setLoading(true);
      try{
        const {data} = await api.get(`/reviews?status=${filter}`);
        setItems(data);
      }
      catch(err){
        console.error("Failed to fetch reviews:", err);
      }
      finally{
        setLoading (false);
      }
    };

    /* const fetchPending = async () => {
      try {
        const { data } = await api.get("/reviews/pending");
        setPending(data);
      } catch (err) {
        console.error("Failed to fetch pending reviews:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []); */
  fetchReviews();
  setCurrentIndex(0);
  setSelected(null);
  }, [filter]); // we may add later , queueMode
  
  // Approve or Reject handler (controls action and send to the backend)
  const handleAction = async (id, action) => {
    try {
      await api.post(`/reviews/${id}/${action}`);
      //setPending(list => list.filter(item => item._id !== id));  change setPending to setItems
      setItems(prev => prev.filter(x=>x._id !== id)); // important: Remove item processed from view
      if (queueMode && items[currentIndex]?._id === id && items[currentIndex + 1]) {
        setCurrentIndex(i => i + 1); // Move to the next item in the list
      }
      if (selected && selected._id==id)setSelected(null); // Close modal if action was taken
    } //end update
    catch (err) {
      console.error(`Error performing ${action} on ${id}:`, err);
    }
  };

 /* if (loading) return <p>Loading reviews...</p>;
  if (pending.length === 0) return <p>Nothing pending — all clear.</p>;   */

  
  

  return (
    <div style={{ padding: "2rem", maxWidth: "700px", margin: "auto", fontFamily: "sans-serif" }}>
      <h2 style={{ marginBottom: "1.6rem", letterSpacing: ".05em", fontWeight: "bold", color: "#333", fontSize: "28px", textAlign:"center"}}>Review Panel</h2>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.6rem", justifyContent:"center"}}>
        {["pending", "approved", "rejected"].map(tab => (
          <button key={tab}
            onClick={() => setFilter(tab)}
            style={{
              background: filter === tab ? "#222" : "#ccc",
              color: filter === tab ? "#fff" : "#000",
              padding: ".6rem 1.6rem", fontWeight:"bold", fontSize:"18px",
              borderRadius:"6px", border:"none", outline:"none"
            }}
          >{tab.toUpperCase()}</button>
        ))}
      </div>

      {/* Queue mode toggle */}
      <div style={{ marginBottom:".6rem", textAlign:"right"}}>
        <button onClick={() => setQueueMode(q => !q)}
          style={{ background:"#eee", border:"none", borderRadius:"6px", padding:"6px", fontWeight:"bold", color:"#333"}}
        >{queueMode ? "Exit Queue Mode" : "Enter Queue Mode"}
        </button>
      </div>

      {/* Table mode toggle */}
      <div style={{ marginBottom:"1rem", textAlign:"right"}}>
        <button onClick={() => setFilter("table")}
          style={{ background:"#eee", border:"none", borderRadius:"6px", padding:"6px", fontWeight:"bold", color:"#333"}}
        >Table View</button>
      </div>

      {loading ? (
        <p style={{margin:"32px", textAlign:"center"}}>Loading {filter}...</p>
      ) : items.length === 0 ? (
        <p style={{margin:"32px", textAlign:"center"}}>No items found for {filter}</p>
      ) : filter === "table" ? (
        <table style={{ width:"100%", borderCollapse:"collapse", marginTop:"1rem", background:"#fff", borderRadius:"10px", boxShadow:"rgba(.04,.07,.15,.09,.15)" }}>
          <thead>
            <tr style={{ background:"#eee", fontWeight:"bold", fontSize:"20px", color:"#222"}}>
              <th style={{padding:"12px"}}>Title</th>
              <th>User</th>
              <th>Status</th>
              <th>Date</th>
              <th style={{textAlign:"center"}}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map(x => (
              <tr key={x._id}>
                <td style={{padding:"10px"}}>{x.title}</td>
                <td>{x.authorName}</td>
                <td>{x.status}</td>
                <td>{new Date(x.createdAt).toLocaleDateString()}</td>
                <td style={{textAlign:"center"}}>
                  {x.status === "pending" && (
                    <>
                      <button onClick={() => handleAction(x._id,"approve")} style={{background:"#44c",color:"#fff",border:"none",borderRadius:"6px",padding:"6px",marginRight:"6px"}}>✔</button>
                      <button onClick={() => handleAction(x._id,"reject")} style={{background:"#e44",color:"#fff",border:"none",borderRadius:"6px",padding:"6px"}}>✖</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : queueMode ? (
        <div style={{ background:"#fff", borderRadius:"10px", boxShadow:"rgba(.04,.07,.15,.09,.15)", padding:"36px", margin:"auto", width:"420px", textAlign:"center"}}>
          {items[currentIndex] ? (
            <>
              <strong style={{fontSize:"22px",marginBottom:"12px",display:"block"}}>{items[currentIndex].title}</strong>
              <div style={{marginBottom:"18px"}}>
                <span style={{fontWeight:"bold"}}>{currentIndex+1}</span>
                <span style={{color:"#aaa"}}>/ {items.length}</span>
              </div>
              <div style={{marginBottom:"18px"}}>{items[currentIndex].description}</div>
              {filter === "pending" && (
                <div style={{display:"flex",gap:"18px",justifyContent:"center"}}>
                  <button onClick={() => handleAction(items[currentIndex]._id,"approve")} style={{background:"#44c",color:"#fff",border:"none",borderRadius:"6px",padding:"12px"}}>Approve</button>
                  <button onClick={() => handleAction(items[currentIndex]._id,"reject")} style={{background:"#e44",color:"#fff",border:"none",borderRadius:"6px",padding:"12px"}}>Reject</button>
                </div>
              )}
              <button onClick={() => setCurrentIndex(i => i + 1)} style={{marginTop:"18px",background:"#eee",color:"#222",border:"none",borderRadius:"6px",padding:"10px"}}>Next</button>
            </>
          ) : <div style={{fontWeight:"bold",fontSize:"22px"}}>All reviewed!</div>}
        </div>
      ) : ( items.map(item => (
        <div
          key={item._id}
          style={{
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: "10px",
            padding: "18px",
            marginBottom: "18px",
            boxShadow: "rgba(0,0,0,0.05) 0 1px 3px",
            cursor: "pointer",
          }}
          onClick={() => setSelected(item)}
        >
          <strong style={{ display: "block", fontSize: "18px" }}>
            {item.title}
    {item.title}
          </strong>
          <p style={{ color: "#555", margin: "8px 0" }}>{item.description}</p>

          {filter === "pending" && (
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                onClick={(e) => {
                  e.stopPropagation(); // prevent modal trigger
                  handleAction(item._id, "approve");
                }}
                style={{
                  background: "#4caf50",
                  color: "#fff",
                  border: "none",
                  padding: ".5rem 1rem",
                  borderRadius: "6px",
                }}
              >
                Approve
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(item._id, "reject");
                }}
                style={{
                  background: "#f44336",
                  color: "#fff",
                  border: "none",
                  padding: ".5rem 1rem",
                  borderRadius: "6px",
                }}
              >
                Reject
              </button>
            </div>
          )}
        </div>
      ))
    )} 

    {/* details modal */}
    {selected && (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 999,
        }}
        onClick={() => setSelected(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "#fff",
            borderRadius: "8px",
            padding: "2rem",
            width: "400px",
            maxHeight: "80vh",
            overflowY: "auto",
          }}
        >
          <h3>{selected.title}</h3>
          <p style={{ margin: "1rem 0" }}>{selected.description}</p>
          {selected.authorName && <p><strong>Author:</strong> {selected.authorName}</p>}
          <p><strong>Status:</strong> {selected.status}</p>
          <p><strong>Date:</strong> {new Date(selected.createdAt).toLocaleString()}</p>

          {selected.status === "pending" && (
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.2rem" }}>
              <button
                onClick={() => handleAction(selected._id, "approve")}
                style={{
                  background: "#4caf50",
                  color: "#fff",
                  border: "none",
                  padding: ".5rem 1rem",
                  borderRadius: "6px",
                }}
              >
                Approve
              </button>
              <button
                onClick={() => handleAction(selected._id, "reject")}
                style={{
                  background: "#f44336",
                  color: "#fff",
                  border: "none",
                  padding: ".5rem 1rem",
                  borderRadius: "6px",
                }}
              >
                Reject
              </button>
            </div>
          )}

          <button
            onClick={() => setSelected(null)}
            style={{
              marginTop: "1.5rem",
              background: "#ccc",
              border: "none",
              borderRadius: "6px",
              padding: ".5rem 1rem",
            }}
          >
            Close
          </button>
        </div>
      </div>
    )}
    </div>
      );
    }
