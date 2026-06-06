import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, downloadPdf } from "../api/client.js";
import SeverityBadge from "../components/SeverityBadge.jsx";
import ReportResult from "../components/ReportResult.jsx";

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getReport(id)
      .then((data) => setReport(data.report))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (error)
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/history" className="btn btn-ghost">
          Back to history
        </Link>
      </div>
    );
  if (!report) return null;

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <Link to="/history" className="text-soft">
        ← Back to history
      </Link>

      <div className="card mt-16">
        <div className="flex-between">
          <div>
            <h1 style={{ marginBottom: 6 }}>{report.drug_name}</h1>
            <span className="text-soft">
              {new Date(report.created_at).toLocaleString()}
            </span>
          </div>
          <SeverityBadge severity={report.overall_severity} />
        </div>
        <p className="text-soft mt-16">{report.result?.summary}</p>
        <button
          className="btn btn-ghost mt-16"
          onClick={() =>
            downloadPdf(
              report.id,
              `report_${report.drug_name}_${report.id}.pdf`
            )
          }
        >
          Download PDF
        </button>
      </div>

      <div className="card">
        <h2 className="card-title">Medication & profile</h2>
        <div className="detail-grid">
          <div className="kv">
            <span className="k">Dosage</span>
            <span className="v">{report.dosage || "—"}</span>
          </div>
          <div className="kv">
            <span className="k">Frequency</span>
            <span className="v">{report.frequency || "—"}</span>
          </div>
          {report.notes && (
            <div className="kv" style={{ gridColumn: "1 / -1" }}>
              <span className="k">Notes</span>
              <span className="v">{report.notes}</span>
            </div>
          )}
        </div>
      </div>

      <ReportResult result={report.result} />
    </div>
  );
}
