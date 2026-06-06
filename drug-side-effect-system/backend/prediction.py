"""AI prediction engine powered by OpenAI GPT-4.

Given a drug + patient profile, returns a structured prediction of likely
side effects, interactions, severity, warnings and recommendations.

If no OpenAI API key is configured, a deterministic mock result is returned
so the app remains fully runnable for grading/demo purposes.
"""
import json

from flask import current_app

SEVERITY_ORDER = {"low": 0, "moderate": 1, "high": 2, "severe": 3}

SYSTEM_PROMPT = (
    "You are a clinical pharmacology assistant. Given a medication and a "
    "patient profile, predict potential side effects and drug interactions. "
    "You are an educational tool, not a substitute for a doctor. "
    "Respond ONLY with valid JSON matching the requested schema."
)

JSON_SCHEMA_HINT = """
Return JSON with EXACTLY this shape:
{
  "overall_severity": "low | moderate | high | severe",
  "summary": "2-3 sentence plain-language summary",
  "side_effects": [
    {"name": "string", "severity": "low|moderate|high|severe",
     "likelihood": "rare|uncommon|common|very common",
     "description": "string"}
  ],
  "interactions": [
    {"with": "string (medication/condition)", "severity": "low|moderate|high|severe",
     "description": "string"}
  ],
  "warnings": ["string"],
  "recommendations": ["string"]
}
"""


def _build_user_prompt(drug, dosage, frequency, notes, profile):
    return f"""
Medication: {drug}
Dosage: {dosage or 'not specified'}
Frequency: {frequency or 'not specified'}
Additional notes: {notes or 'none'}

Patient profile:
- Age: {profile.get('age') or 'unknown'}
- Gender: {profile.get('gender') or 'unknown'}
- Weight (kg): {profile.get('weight_kg') or 'unknown'}
- Known allergies: {profile.get('allergies') or 'none reported'}
- Current medications: {profile.get('current_medications') or 'none reported'}
- Medical conditions: {profile.get('medical_conditions') or 'none reported'}

{JSON_SCHEMA_HINT}
"""


def _normalize(result):
    sev = str(result.get("overall_severity", "low")).lower()
    if sev not in SEVERITY_ORDER:
        sev = "low"
    result["overall_severity"] = sev
    for key in ("side_effects", "interactions", "warnings", "recommendations"):
        result.setdefault(key, [])
    result.setdefault("summary", "")
    return result


def _mock_result(drug, profile):
    meds = (profile.get("current_medications") or "").strip()
    interactions = []
    severity = "low"
    if meds:
        interactions.append(
            {
                "with": meds.split(",")[0].strip(),
                "severity": "moderate",
                "description": f"Possible interaction between {drug} and existing medication. Monitor for increased side effects.",
            }
        )
        severity = "moderate"
    return _normalize(
        {
            "overall_severity": severity,
            "summary": (
                f"This is a demo prediction for {drug}. Configure OPENAI_API_KEY "
                "for AI-generated clinical predictions."
            ),
            "side_effects": [
                {
                    "name": "Nausea",
                    "severity": "low",
                    "likelihood": "common",
                    "description": "Mild stomach upset, usually temporary.",
                },
                {
                    "name": "Dizziness",
                    "severity": "moderate",
                    "likelihood": "uncommon",
                    "description": "May affect balance; avoid driving if affected.",
                },
            ],
            "interactions": interactions,
            "warnings": ["Do not exceed the prescribed dose."],
            "recommendations": [
                "Take with food to reduce stomach upset.",
                "Consult your doctor or pharmacist before changing your regimen.",
            ],
        }
    )


def predict_side_effects(drug, dosage, frequency, notes, profile):
    api_key = current_app.config.get("OPENAI_API_KEY")
    if not api_key:
        return _mock_result(drug, profile)

    try:
        from openai import OpenAI

        client = OpenAI(api_key=api_key)
        completion = client.chat.completions.create(
            model=current_app.config.get("OPENAI_MODEL", "gpt-4o"),
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": _build_user_prompt(
                        drug, dosage, frequency, notes, profile
                    ),
                },
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        content = completion.choices[0].message.content
        return _normalize(json.loads(content))
    except Exception as exc:  # pragma: no cover - network/runtime safety
        result = _mock_result(drug, profile)
        result["summary"] = f"(AI unavailable: {exc}). " + result["summary"]
        return result
