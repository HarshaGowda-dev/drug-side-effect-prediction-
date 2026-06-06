import SeverityBadge from "./SeverityBadge.jsx";

export default function ReportResult({ result }) {
  if (!result) return null;
  const {
    side_effects = [],
    interactions = [],
    warnings = [],
    recommendations = [],
  } = result;

  return (
    <>
      {side_effects.length > 0 && (
        <div className="card">
          <h2 className="card-title">Potential side effects</h2>
          {side_effects.map((se, i) => (
            <div className="list-item" key={i}>
              <div className="li-head">
                <span className="li-name">{se.name}</span>
                <SeverityBadge severity={se.severity} />
                {se.likelihood && <span className="tag">{se.likelihood}</span>}
              </div>
              <div className="li-desc">{se.description}</div>
            </div>
          ))}
        </div>
      )}

      {interactions.length > 0 && (
        <div className="card">
          <h2 className="card-title">Interactions</h2>
          {interactions.map((it, i) => (
            <div className="list-item" key={i}>
              <div className="li-head">
                <span className="li-name">{it.with}</span>
                <SeverityBadge severity={it.severity} />
              </div>
              <div className="li-desc">{it.description}</div>
            </div>
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="card">
          <h2 className="card-title">Warnings</h2>
          <ul className="bullet-list">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="card">
          <h2 className="card-title">Recommendations</h2>
          <ul className="bullet-list">
            {recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
