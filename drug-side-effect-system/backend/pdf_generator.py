"""PDF report generation using fpdf2."""
import io
from datetime import datetime

from fpdf import FPDF

SEVERITY_COLORS = {
    "low": (34, 139, 87),
    "moderate": (217, 153, 31),
    "high": (214, 110, 28),
    "severe": (200, 50, 50),
}


class ReportPDF(FPDF):
    def header(self):
        self.set_fill_color(20, 78, 110)
        self.rect(0, 0, self.w, 22, "F")
        self.set_y(6)
        self.set_font("Helvetica", "B", 16)
        self.set_text_color(255, 255, 255)
        self.cell(0, 10, "Drug Side Effect Report", align="C")
        self.ln(18)
        self.set_text_color(0, 0, 0)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(130, 130, 130)
        self.cell(
            0,
            10,
            "Educational use only - not a substitute for professional medical advice.",
            align="C",
        )


def _section_title(pdf, text):
    pdf.set_x(pdf.l_margin)
    pdf.set_font("Helvetica", "B", 13)
    pdf.set_text_color(20, 78, 110)
    pdf.cell(0, 9, text, new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)


def _para(pdf, text, bold=False, indent=0):
    pdf.set_x(pdf.l_margin + indent)
    pdf.set_font("Helvetica", "B" if bold else "", 10)
    pdf.multi_cell(0, 6, text)


def _kv(pdf, key, value):
    start_x = pdf.l_margin
    pdf.set_x(start_x)
    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(40, 6, f"{key}:")
    pdf.set_x(start_x + 40)
    pdf.set_font("Helvetica", "", 10)
    pdf.multi_cell(0, 6, str(value if value not in (None, "") else "-"))


def _severity_badge(pdf, severity):
    color = SEVERITY_COLORS.get(severity, (120, 120, 120))
    pdf.set_fill_color(*color)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(40, 8, f"  {severity.upper()}", fill=True, new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)


def generate_report_pdf(report, user):
    import json

    try:
        result = json.loads(report.result_json or "{}")
    except Exception:
        result = {}

    pdf = ReportPDF()
    pdf.set_auto_page_break(auto=True, margin=20)
    pdf.add_page()

    # Meta
    pdf.set_font("Helvetica", "", 9)
    pdf.set_text_color(110, 110, 110)
    created = report.created_at.strftime("%B %d, %Y %H:%M") if report.created_at else ""
    pdf.cell(0, 6, f"Generated: {created}", new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)

    _section_title(pdf, "Medication")
    _kv(pdf, "Drug name", report.drug_name)
    _kv(pdf, "Dosage", report.dosage)
    _kv(pdf, "Frequency", report.frequency)
    if report.notes:
        _kv(pdf, "Notes", report.notes)
    pdf.ln(2)

    _section_title(pdf, "Patient Profile")
    _kv(pdf, "Name", user.full_name)
    _kv(pdf, "Age", user.age)
    _kv(pdf, "Gender", user.gender)
    _kv(pdf, "Weight (kg)", user.weight_kg)
    _kv(pdf, "Allergies", user.allergies)
    _kv(pdf, "Current meds", user.current_medications)
    _kv(pdf, "Conditions", user.medical_conditions)
    pdf.ln(2)

    _section_title(pdf, "Overall Severity")
    _severity_badge(pdf, report.overall_severity or "low")
    pdf.ln(1)
    _para(pdf, result.get("summary", report.summary or ""))
    pdf.ln(2)

    side_effects = result.get("side_effects", [])
    if side_effects:
        _section_title(pdf, "Potential Side Effects")
        for se in side_effects:
            _para(
                pdf,
                f"- {se.get('name', '')} "
                f"({se.get('severity', '')}, {se.get('likelihood', '')})",
                bold=True,
            )
            _para(pdf, se.get("description", ""), indent=4)
        pdf.ln(1)

    interactions = result.get("interactions", [])
    if interactions:
        _section_title(pdf, "Drug / Condition Interactions")
        for it in interactions:
            _para(pdf, f"- {it.get('with', '')} ({it.get('severity', '')})", bold=True)
            _para(pdf, it.get("description", ""), indent=4)
        pdf.ln(1)

    warnings = result.get("warnings", [])
    if warnings:
        _section_title(pdf, "Warnings")
        for w in warnings:
            _para(pdf, f"- {w}")
        pdf.ln(1)

    recommendations = result.get("recommendations", [])
    if recommendations:
        _section_title(pdf, "Recommendations")
        for r in recommendations:
            _para(pdf, f"- {r}")

    out = pdf.output()
    return io.BytesIO(bytes(out))
