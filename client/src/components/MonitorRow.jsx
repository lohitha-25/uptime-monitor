import { Link } from "react-router-dom";

export default function MonitorRow({ monitor, onDelete }) {
  const { _id, name, url, currentStatus, intervalMinutes, lastCheckedAt } = monitor;

  const label = currentStatus === "up" ? "UP" : currentStatus === "down" ? "DOWN" : "PENDING";

  return (
    <tr>
      <td><span className={`badge ${currentStatus}`}>{label}</span></td>
      <td><Link to={`/monitors/${_id}`}>{name}</Link></td>
      <td>{url}</td>
      <td>{intervalMinutes} min</td>
      <td>
        {lastCheckedAt && !isNaN(new Date(lastCheckedAt))
          ? new Date(lastCheckedAt).toLocaleString()
          : "-"}
      </td>
      <td><button className="danger" onClick={() => onDelete(_id)}>Delete</button></td>
    </tr>
  );
}