import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, downloadPdf } from "../api/client.js";
import SeverityBadge from "../components/SeverityBadge.jsx";

export default function History() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listReports({ search, severity });
      setReports(data.reports);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, severity]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report? This cannot be undone.")) return;
    await api.deleteReport(id);
    setReports((r) => r.filter((x) => x.id !== id));
  };

  return (
    <div className="container page">
      <div className="flex-between mb-24">
        <h1>Report history</h1>
        <Link to="/analyze" className="btn btn-primary btn-sm">
          New analysis
        </Link>
      </div>

      <div className="toolbar">
        <input
          placeholder="Search by drug name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="all">All severities</option>
          <option value="low">Low</option>
          <option value="moderate">Moderate</option>
          <option value="high">High</option>
          <option value="severe">Severe</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner" />
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <p>No reports found.</p>
          <Link to="/analyze" className="btn btn-primary mt-16">
            Run your first analysis
          </Link>
        </div>
      ) : (
        <div className="report-list">
          {reports.map((r) => (
            <div className="report-item" key={r.id}>
              <div className="report-meta">
                <h3>{r.drug_name}</h3>
                <span>
                  {r.dosage && `${r.dosage} • `}
                  {new Date(r.created_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              <div className="report-actions">
                <SeverityBadge severity={r.overall_severity} />
                <Link to={`/reports/${r.id}`} className="btn btn-ghost btn-sm">
                  View
                </Link>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    downloadPdf(r.id, `report_${r.drug_name}_${r.id}.pdf`)
                  }
                >
                  PDF
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(r.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
