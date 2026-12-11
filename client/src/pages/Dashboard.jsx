import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import MonitorForm from "../components/MonitorForm";
import MonitorRow from "../components/MonitorRow";

export default function Dashboard() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMonitors = useCallback(async () => {
    try {
      const { data } = await api.get("/monitors");
      if (!Array.isArray(data)) throw new Error("Unexpected response");
      setMonitors(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server. Is it running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitors();
    const id = setInterval(fetchMonitors, 30000); // refresh every 30 seconds
    return () => clearInterval(id);
  }, [fetchMonitors]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this monitor and its history?")) return;
    try {
      await api.delete(`/monitors/${id}`);
      setMonitors((prev) => prev.filter((m) => m._id !== id));
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const up = monitors.filter((m) => m.currentStatus === "up").length;
  const down = monitors.filter((m) => m.currentStatus === "down").length;

  return (
    <div className="container">
      <header className="topbar">
        <h2>Uptime Monitor</h2>
        <Link to="/incidents">View incidents →</Link>
      </header>

      <div className="stats">
        <div className="card stat"><h1>{monitors.length}</h1><p>Total</p></div>
        <div className="card stat green"><h1>{up}</h1><p>Up</p></div>
        <div className="card stat red"><h1>{down}</h1><p>Down</p></div>
      </div>

      <MonitorForm onAdded={fetchMonitors} />

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : monitors.length === 0 ? (
        !error && <p>No monitors yet. Add your first one above.</p>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Status</th><th>Name</th><th>URL</th>
                <th>Interval</th><th>Last checked</th><th></th>
              </tr>
            </thead>
            <tbody>
              {monitors.map((m) => (
                <MonitorRow key={m._id} monitor={m} onDelete={handleDelete} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}