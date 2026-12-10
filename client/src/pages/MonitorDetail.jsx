import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import api from "../api/axios";

export default function MonitorDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/monitors/${id}`);
        setData(res.data);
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
  }, [id]);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  if (error && !data) {
    return (
      <div className="container">
        <Link to="/">← Back</Link>
        <p className="error">{error}</p>
      </div>
    );
  }

  const { monitor, uptime, checks } = data;

  // shape the checks for the chart
  const chartData = checks.map((c) => ({
    time: new Date(c.checkedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    responseTimeMs: c.responseTimeMs,
  }));

  const label =
    monitor.currentStatus === "up" ? "UP" : monitor.currentStatus === "down" ? "DOWN" : "PENDING";

  return (
    <div className="container">
      <Link to="/">← Back</Link>
      <header className="topbar">
        <h2>{monitor.name}</h2>
        <span className={`badge ${monitor.currentStatus}`}>{label}</span>
      </header>
      <p>{monitor.url}</p>
      {error && <p className="error">{error}</p>}

      <div className="stats">
        <div className="card stat">
          <h1>{uptime === null ? "-" : `${uptime}%`}</h1>
          <p>Uptime (24h)</p>
        </div>
        <div className="card stat">
          <h1>{checks.length}</h1>
          <p>Checks (24h)</p>
        </div>
        <div className="card stat">
          <h1>{monitor.intervalMinutes} min</h1>
          <p>Interval</p>
        </div>
      </div>

      <div className="card">
        <h3>Response time (ms)</h3>
        {chartData.length === 0 ? (
          <p>No checks yet. Wait a minute for the first one.</p>
        ) : (
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="responseTimeMs" stroke="#2563eb" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}