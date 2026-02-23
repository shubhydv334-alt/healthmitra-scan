"""HealthMitra Scan – Rural Triage Engine"""
import json
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any

def get_triage_details(risk_score: float, patient_data: Dict[str, Any], reports: List[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Categorizes patient risk and provides actionable guidance.
    """
    # 1. Risk Categorization
    if risk_score >= 75:
        category = "Critical"
        action = "Immediate PHC referral"
        follow_up_days = 1
        color = "red"
    elif risk_score >= 50:
        category = "High"
        action = "Follow-up within 3 days"
        follow_up_days = 3
        color = "orange"
    elif risk_score >= 30:
        category = "Moderate"
        action = "Monitor weekly"
        follow_up_days = 7
        color = "yellow"
    else:
        category = "Stable"
        action = "Routine check"
        follow_up_days = 30
        color = "green"

    # 2. Follow-up Due Date
    follow_up_due = (datetime.now(timezone.utc) + timedelta(days=follow_up_days)).strftime("%Y-%m-%d")

    # 3. Scheme Badge Integration
    scheme_badges = []
    is_bpl = patient_data.get("ration_card") in ["BPL", "Antyodaya"]
    age = patient_data.get("age") or 0
    is_pregnant = patient_data.get("is_pregnant") or False

    if is_bpl and risk_score >= 50:
        scheme_badges.append("PM-JAY Eligible")
    
    if is_pregnant:
        scheme_badges.append("PMMVY Eligible") # Pradhan Mantri Matru Vandana Yojana
    
    if age >= 60 and is_bpl:
        scheme_badges.append("NSAP Eligible") # National Social Assistance Programme

    # 4. Emergency Alert Triggers (Check latest report markers)
    emergency_alert = None
    urgency_level = "Normal"
    if risk_score >= 75: urgency_level = "Critical"
    elif risk_score >= 50: urgency_level = "Urgent"

    if reports:
        latest = reports[0]
        structured = latest.get("structured_data")
        if structured:
            if isinstance(structured, str):
                try:
                    structured = json.loads(structured)
                except:
                    structured = {}
            
            findings = structured.get("findings", [])
            diseases = []
            for f in findings:
                p = f.get("parameter", "").lower()
                v = f.get("value", 0)
                try: v = float(v)
                except: v = 0

                if "hba1c" in p:
                    if v > 9: emergency_alert = "Critical HbA1c (>9.0) - Immediate Medical Attention Required"
                    if v > 6.5: diseases.append("Diabetes")
                elif "sugar" in p or "glucose" in p:
                    if v > 400: emergency_alert = "Extreme Hyperglycemia (>400) - Emergency Care Required"
                    if v > 200: diseases.append("Diabetes")
                elif "hemoglobin" in p:
                    if v < 7: emergency_alert = "Severe Anemia (Hb <7.0) - Immediate Medical Attention Required"
                    if v < 11: diseases.append("Anemia")
                elif "bp" in p or "pressure" in p:
                    # Expecting "180/110" or similar
                    sys = 0
                    if isinstance(f.get("value"), str) and "/" in f.get("value"):
                        try: sys = int(f.get("value").split("/")[0])
                        except: pass
                    else:
                        sys = v
                    
                    if sys > 180: emergency_alert = "Hypertensive Crisis (>180 Sys) - Immediate Referral"
                    if sys > 140: diseases.append("Hypertension")

    if emergency_alert:
        urgency_level = "Emergency"

    return {
        "risk_category": category,
        "recommended_action": action,
        "follow_up_due": follow_up_due,
        "scheme_badge": scheme_badges[0] if scheme_badges else None,
        "scheme_badges": scheme_badges,
        "diseases": list(set(diseases)),
        "emergency_alert": emergency_alert,
        "urgency_level": urgency_level,
        "color": color
    }
