import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="container page">
      <div className="hero">
        <h1>Predict drug side effects before they happen</h1>
        <p>
          MedAlert uses an AI prediction engine to analyze your medications
          against your personal health profile, flag potential side effects and
          interactions, and generate clear, downloadable reports.
        </p>
        <Link
          to={user ? "/analyze" : "/register"}
          className="btn btn-primary"
        >
          {user ? "Start a new analysis" : "Get started — it's free"}
        </Link>
      </div>

      <div className="feature-grid">
        <div className="feature">
          <h3>AI-powered predictions</h3>
          <p>
            GPT-4 analyzes your drug, dosage and profile to surface likely side
            effects with severity and likelihood ratings.
          </p>
        </div>
        <div className="feature">
          <h3>Personalized alerts</h3>
          <p>
            Interactions are checked against your current medications,
            allergies and existing medical conditions.
          </p>
        </div>
        <div className="feature">
          <h3>Shareable reports</h3>
          <p>
            Every analysis is saved to your history and can be exported as a
            polished PDF for your doctor or records.
          </p>
        </div>
      </div>
    </div>
  );
}
