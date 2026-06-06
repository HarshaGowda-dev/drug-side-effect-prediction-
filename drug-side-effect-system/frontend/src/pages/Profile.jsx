import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const EMPTY = {
  full_name: "",
  age: "",
  gender: "",
  weight_kg: "",
  allergies: "",
  current_medications: "",
  medical_conditions: "",
};

export default function Profile() {
  const { setUser } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getProfile()
      .then((data) => {
        const u = data.user;
        setForm({
          full_name: u.full_name || "",
          age: u.age ?? "",
          gender: u.gender || "",
          weight_kg: u.weight_kg ?? "",
          allergies: u.allergies || "",
          current_medications: u.current_medications || "",
          medical_conditions: u.medical_conditions || "",
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const data = await api.updateProfile(form);
      setUser(data.user);
      setMessage("Profile saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <h1 className="mb-8">Your health profile</h1>
      <p className="text-soft mb-24">
        This information personalizes your side-effect predictions and
        interaction checks. Keep it up to date for the most accurate alerts.
      </p>

      <div className="card">
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full name</label>
            <input value={form.full_name} onChange={update("full_name")} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                min="0"
                value={form.age}
                onChange={update("age")}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={update("gender")}>
                <option value="">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={form.weight_kg}
              onChange={update("weight_kg")}
            />
          </div>
          <div className="form-group">
            <label>Known allergies</label>
            <textarea
              value={form.allergies}
              onChange={update("allergies")}
              placeholder="e.g. Penicillin, peanuts"
            />
          </div>
          <div className="form-group">
            <label>Current medications</label>
            <textarea
              value={form.current_medications}
              onChange={update("current_medications")}
              placeholder="e.g. Aspirin 81mg daily, Metformin"
            />
          </div>
          <div className="form-group">
            <label>Medical conditions</label>
            <textarea
              value={form.medical_conditions}
              onChange={update("medical_conditions")}
              placeholder="e.g. Hypertension, type 2 diabetes"
            />
          </div>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
