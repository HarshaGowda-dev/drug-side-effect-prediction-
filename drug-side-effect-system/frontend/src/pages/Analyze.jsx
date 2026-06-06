import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, downloadPdf } from "../api/client.js";
import SeverityBadge from "../components/SeverityBadge.jsx";
import ReportResult from "../components/ReportResult.jsx";

const STEPS = ["Medication", "Review profile", "Results"];
const NOTIF_KEY = "medalert_notifications";

function loadNotifPrefs() {
  try {
    return (
      JSON.parse(localStorage.getItem(NOTIF_KEY)) || {
        highSeverityAlerts: true,
        emailSummary: false,
      }
    );
  } catch {
    return { highSeverityAlerts: true, emailSummary: false };
  }
}

export default function Analyze() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    drug_name: "",
    dosage: "",
    frequency: "",
    notes: "",
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notifs, setNotifs] = useState(loadNotifPrefs);

  useEffect(() => {
    api
      .getProfile()
      .then((data) => setProfile(data.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
  }, [notifs]);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const goToReview = (e) => {
    e.preventDefault();
    if (!form.drug_name.trim()) {
      setError("Please enter a drug name.");
      return;
    }
    setError("");
    setStep(1);
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.analyze(form);
      setReport(data.report);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <h1 className="mb-24">New drug analysis</h1>

      <div className="stepper">
        {STEPS.map((label, i) => (
          <div
            className={`step ${i === step ? "active" : ""} ${
              i < step ? "done" : ""
            }`}
            key={label}
          >
            <span className="step-num">{i < step ? "✓" : i + 1}</span>
            <span className="step-label">{label}</span>
            {i < STEPS.length - 1 && <span className="step-line" />}
          </div>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {step === 0 && (
        <div className="card">
          <h2 className="card-title">Medication details</h2>
          <form onSubmit={goToReview}>
            <div className="form-group">
              <label>Drug name *</label>
              <input
                value={form.drug_name}
                onChange={update("drug_name")}
                placeholder="e.g. Ibuprofen"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Dosage</label>
                <input
                  value={form.dosage}
                  onChange={update("dosage")}
                  placeholder="e.g. 200 mg"
                />
              </div>
              <div className="form-group">
                <label>Frequency</label>
                <input
                  value={form.frequency}
                  onChange={update("frequency")}
                  placeholder="e.g. Twice daily"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Additional notes</label>
              <textarea
                value={form.notes}
                onChange={update("notes")}
                placeholder="Anything else relevant to this medication"
              />
            </div>
            <button className="btn btn-primary">Continue</button>
          </form>
        </div>
      )}

      {step === 1 && (
        <>
          <div className="card">
            <h2 className="card-title">Confirm your profile</h2>
            <p className="text-soft mb-16">
              These details are used to personalize the prediction. Update them
              on the Profile page if anything has changed.
            </p>
            <div className="detail-grid">
              <div className="kv">
                <span className="k">Age</span>
                <span className="v">{profile?.age || "—"}</span>
              </div>
              <div className="kv">
                <span className="k">Weight (kg)</span>
                <span className="v">{profile?.weight_kg || "—"}</span>
              </div>
              <div className="kv">
                <span className="k">Allergies</span>
                <span className="v">{profile?.allergies || "—"}</span>
              </div>
              <div className="kv">
                <span className="k">Current medications</span>
                <span className="v">
                  {profile?.current_medications || "—"}
                </span>
              </div>
              <div className="kv">
                <span className="k">Conditions</span>
                <span className="v">{profile?.medical_conditions || "—"}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Notification preferences</h2>
            <div className="toggle-row">
              <span>Alert me about high-severity findings</span>
              <input
                type="checkbox"
                style={{ width: "auto" }}
                checked={notifs.highSeverityAlerts}
                onChange={(e) =>
                  setNotifs({
                    ...notifs,
                    highSeverityAlerts: e.target.checked,
                  })
                }
              />
            </div>
            <div className="toggle-row">
              <span>Include an email summary (saved locally)</span>
              <input
                type="checkbox"
                style={{ width: "auto" }}
                checked={notifs.emailSummary}
                onChange={(e) =>
                  setNotifs({ ...notifs, emailSummary: e.target.checked })
                }
              />
            </div>
          </div>

          <div className="flex-between mt-16">
            <button
              className="btn btn-ghost"
              onClick={() => setStep(0)}
              disabled={loading}
            >
              Back
            </button>
            <button
              className="btn btn-accent"
              onClick={runAnalysis}
              disabled={loading}
            >
              {loading ? "Analyzing…" : "Run AI analysis"}
            </button>
          </div>
        </>
      )}

      {step === 2 && report && (
        <>
          <div className="card">
            <div className="flex-between">
              <div>
                <h2 style={{ marginBottom: 6 }}>{report.drug_name}</h2>
                <span className="text-soft">
                  {report.dosage} {report.frequency && `• ${report.frequency}`}
                </span>
              </div>
              <SeverityBadge severity={report.overall_severity} />
            </div>
            {notifs.highSeverityAlerts &&
              ["high", "severe"].includes(report.overall_severity) && (
                <div className="alert alert-error mt-16">
                  ⚠ High-severity findings detected. Please review carefully and
                  consult a healthcare professional.
                </div>
              )}
            <p className="text-soft mt-16">{report.result?.summary}</p>
          </div>

          <ReportResult result={report.result} />

          <div className="flex-between mt-16">
            <button
              className="btn btn-ghost"
              onClick={() =>
                downloadPdf(
                  report.id,
                  `report_${report.drug_name}_${report.id}.pdf`
                )
              }
            >
              Download PDF
            </button>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setForm({
                    drug_name: "",
                    dosage: "",
                    frequency: "",
                    notes: "",
                  });
                  setReport(null);
                  setStep(0);
                }}
              >
                New analysis
              </button>
              <button
                className="btn btn-primary"
                onClick={() => navigate("/history")}
              >
                View history
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
