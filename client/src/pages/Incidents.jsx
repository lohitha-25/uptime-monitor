import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import PostmortemBox from "../components/PostmortemBox";

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get("/incidents");
        if (!Array.isArray(data)) throw new Error("Unexpected response");
        setIncidents(data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Cannot reach the server. Is it running?");
      } finally {
        setLoading(false);
      }
    }
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleSaved = (updated) =>
    setIncidents((prev) =>
      prev.map((i) => (i._id === updated._id ? { ...i, postmortem: updated.postmortem } : i))
    );

  const fmt = (d) => (d && !isNaN(new Date(d)) ? new Date(d).toLocaleString() : "-");

  return (
    <div className="container">
      <Link to="/">← Back</Link>
      <header className="topbar"><h2>Incidents</h2></header>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : incidents.length === 0 ? (
        !error && <p>No incidents yet. Everything has been healthy.</p>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Status</th><th>Monitor</th><th>Started</th>
                <th>Resolved</th><th>Reason</th><th>Postmortem</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((i) => (
                <tr key={i._id}>
                  <td>
                    <span className={`badge ${i.status === "open" ? "down" : "up"}`}>
                      {(i.status || "").toUpperCase()}
                    </span>
                  </td>
                  <td>{i.monitor ? i.monitor.name : "(deleted)"}</td>
                  <td>{fmt(i.startedAt)}</td>
                  <td>{fmt(i.resolvedAt)}</td>
                  <td>{i.reason || "-"}</td>
                  <td style={{ minWidth: 220 }}>
                    {i.status === "resolved" ? (
                      <PostmortemBox incident={i} onSaved={handleSaved} />
                    ) : (
                      <em>Available after recovery</em>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}