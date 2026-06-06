import json

from flask import Blueprint, g, jsonify, request, send_file

from auth import token_required
from extensions import db
from models import Report
from pdf_generator import generate_report_pdf
from prediction import predict_side_effects

reports_bp = Blueprint("reports", __name__)


@reports_bp.post("/analyze")
@token_required
def analyze():
    data = request.get_json(silent=True) or {}
    drug = (data.get("drug_name") or "").strip()
    if not drug:
        return jsonify({"error": "Drug name is required"}), 400

    dosage = (data.get("dosage") or "").strip()
    frequency = (data.get("frequency") or "").strip()
    notes = (data.get("notes") or "").strip()

    result = predict_side_effects(
        drug, dosage, frequency, notes, g.current_user.to_dict()
    )

    report = Report(
        user_id=g.current_user.id,
        drug_name=drug,
        dosage=dosage,
        frequency=frequency,
        notes=notes,
        overall_severity=result.get("overall_severity", "low"),
        summary=result.get("summary", ""),
        result_json=json.dumps(result),
    )
    db.session.add(report)
    db.session.commit()

    out = report.to_dict(full=True)
    return jsonify({"report": out}), 201


@reports_bp.get("")
@token_required
def list_reports():
    q = Report.query.filter_by(user_id=g.current_user.id)

    search = (request.args.get("search") or "").strip()
    if search:
        q = q.filter(Report.drug_name.ilike(f"%{search}%"))

    severity = (request.args.get("severity") or "").strip().lower()
    if severity and severity != "all":
        q = q.filter(Report.overall_severity == severity)

    reports = q.order_by(Report.created_at.desc()).all()
    return jsonify({"reports": [r.to_dict() for r in reports]})


@reports_bp.get("/<int:report_id>")
@token_required
def get_report(report_id):
    report = Report.query.filter_by(
        id=report_id, user_id=g.current_user.id
    ).first()
    if not report:
        return jsonify({"error": "Report not found"}), 404
    return jsonify({"report": report.to_dict(full=True)})


@reports_bp.delete("/<int:report_id>")
@token_required
def delete_report(report_id):
    report = Report.query.filter_by(
        id=report_id, user_id=g.current_user.id
    ).first()
    if not report:
        return jsonify({"error": "Report not found"}), 404
    db.session.delete(report)
    db.session.commit()
    return jsonify({"message": "Report deleted"})


@reports_bp.get("/<int:report_id>/pdf")
@token_required
def download_pdf(report_id):
    report = Report.query.filter_by(
        id=report_id, user_id=g.current_user.id
    ).first()
    if not report:
        return jsonify({"error": "Report not found"}), 404

    pdf_buffer = generate_report_pdf(report, g.current_user)
    filename = f"report_{report.drug_name}_{report.id}.pdf".replace(" ", "_")
    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=filename,
    )
