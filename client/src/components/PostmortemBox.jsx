import { useState } from "react";
import api from "../api/axios";

export default function PostmortemBox({ incident, onSaved }) {
  const [text, setText] = useState(incident.postmortem || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.patch(`/incidents/${incident._id}/postmortem`, {
        postmortem: text,
      });
      onSaved(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <textarea
        rows={3}
        maxLength={2000}
        placeholder="What happened and how was it fixed?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{ width: "100%", boxSizing: "border-box" }}
      />
      <small>{text.length}/2000</small>
      {error && <p className="error">{error}</p>}
      <div>
        <button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save notes"}</button>
      </div>
    </div>
  );
}