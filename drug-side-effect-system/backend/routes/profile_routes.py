from flask import Blueprint, g, jsonify, request

from auth import token_required
from extensions import db

profile_bp = Blueprint("profile", __name__)

ALLOWED_FIELDS = {
    "full_name": str,
    "gender": str,
    "allergies": str,
    "current_medications": str,
    "medical_conditions": str,
}


@profile_bp.get("")
@token_required
def get_profile():
    return jsonify({"user": g.current_user.to_dict()})


@profile_bp.put("")
@token_required
def update_profile():
    data = request.get_json(silent=True) or {}
    user = g.current_user

    for field in ALLOWED_FIELDS:
        if field in data:
            setattr(user, field, (data.get(field) or "").strip())

    # Numeric fields
    if "age" in data:
        try:
            user.age = int(data["age"]) if data["age"] not in (None, "") else None
        except (ValueError, TypeError):
            return jsonify({"error": "Age must be a number"}), 400
    if "weight_kg" in data:
        try:
            user.weight_kg = (
                float(data["weight_kg"]) if data["weight_kg"] not in (None, "") else None
            )
        except (ValueError, TypeError):
            return jsonify({"error": "Weight must be a number"}), 400

    db.session.commit()
    return jsonify({"user": user.to_dict()})
