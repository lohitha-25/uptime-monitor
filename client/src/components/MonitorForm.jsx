import { useState } from "react";
import api from "../api/axios";

const emptyForm = { name: "", url: "", intervalMinutes: 1 };

export default function MonitorForm({ onAdded }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/monitors", {
        ...form,
        intervalMinutes: Number(form.intervalMinutes),
      });
      setForm(emptyForm);
      onAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Add monitor</h3>
      <input name="name" placeholder="Name (e.g. My API)" value={form.name}
        onChange={handleChange} required />
      <input name="url" placeholder="https://example.com" value={form.url}
        onChange={handleChange} required />
      <input name="intervalMinutes" type="number" min="1" max="60"
        value={form.intervalMinutes} onChange={handleChange} required />
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? "Adding..." : "Add"}</button>
    </form>
  );
}