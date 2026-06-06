from datetime import datetime
from extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Profile fields
    full_name = db.Column(db.String(120), default="")
    age = db.Column(db.Integer)
    gender = db.Column(db.String(20), default="")
    weight_kg = db.Column(db.Float)
    allergies = db.Column(db.Text, default="")
    current_medications = db.Column(db.Text, default="")
    medical_conditions = db.Column(db.Text, default="")

    reports = db.relationship(
        "Report", backref="user", lazy=True, cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "full_name": self.full_name or "",
            "age": self.age,
            "gender": self.gender or "",
            "weight_kg": self.weight_kg,
            "allergies": self.allergies or "",
            "current_medications": self.current_medications or "",
            "medical_conditions": self.medical_conditions or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    drug_name = db.Column(db.String(160), nullable=False)
    dosage = db.Column(db.String(120), default="")
    frequency = db.Column(db.String(120), default="")
    notes = db.Column(db.Text, default="")

    # Overall severity for quick badge/filtering: low | moderate | high | severe
    overall_severity = db.Column(db.String(20), default="low", index=True)
    summary = db.Column(db.Text, default="")

    # Full structured prediction stored as JSON text
    result_json = db.Column(db.Text, default="{}")

    def to_dict(self, full=False):
        import json

        data = {
            "id": self.id,
            "drug_name": self.drug_name,
            "dosage": self.dosage or "",
            "frequency": self.frequency or "",
            "notes": self.notes or "",
            "overall_severity": self.overall_severity or "low",
            "summary": self.summary or "",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if full:
            try:
                data["result"] = json.loads(self.result_json or "{}")
            except Exception:
                data["result"] = {}
        return data
