export default function SeverityBadge({ severity }) {
  const sev = (severity || "low").toLowerCase();
  return <span className={`badge ${sev}`}>{sev}</span>;
}
