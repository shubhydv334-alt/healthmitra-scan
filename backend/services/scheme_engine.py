import json
from typing import List, Dict, Any

def check_eligibility(data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Deterministic rule-based eligibility engine for Indian health schemes.
    """
    eligible_schemes = []

    # 1. Ayushman Bharat PM-JAY
    # Eligible if: Ration card = BPL or Antyodaya OR Income = 0–1L OR Rural + informal occupation
    informal_occupations = ["laborer", "farmer", "domestic worker", "street vendor", "informal"]
    is_pmjay_eligible = (
        data.get("ration_card") in ["BPL", "Antyodaya"] or
        data.get("income") == "0–1L" or
        (data.get("is_rural") and data.get("occupation", "").lower() in informal_occupations)
    )
    
    if is_pmjay_eligible:
        eligible_schemes.append({
            "scheme": "Ayushman Bharat PM-JAY",
            "benefit": "₹5 lakh annual health cover per family",
            "documents": ["Ration Card", "Aadhaar Card", "Income Certificate"],
            "priority": "High"
        })

    # 2. Pradhan Mantri Matru Vandana Yojana (PMMVY)
    # Eligible if: Pregnant = true AND Age >= 19
    if data.get("is_pregnant") and data.get("age", 0) >= 19:
        eligible_schemes.append({
            "scheme": "Pradhan Mantri Matru Vandana Yojana",
            "benefit": "₹5,000 cash incentive in three installments",
            "documents": ["Aadhaar Card", "MCP Card (Mother & Child Protection)", "Bank Passbook"],
            "priority": "Medium"
        })

    # 3. National Social Assistance Programme (NSAP) - IGNOAPS / IGNDPS
    # Eligible if: Age >= 60 OR Disabled = true
    if data.get("age", 0) >= 60 or data.get("is_disabled"):
        scheme_name = "National Social Assistance Programme"
        benefit = "Monthly pension (₹200-₹500 depending on state/age)"
        if data.get("is_disabled"):
            scheme_name += " (IGNDPS)"
            benefit = "Monthly disability pension (₹300+)"
        elif data.get("age", 0) >= 60:
            scheme_name += " (IGNOAPS)"
            
        eligible_schemes.append({
            "scheme": scheme_name,
            "benefit": benefit,
            "documents": ["Aadhaar Card", "Age Proof", "Disability Certificate (if applicable)", "BPL Ration Card"],
            "priority": "Medium"
        })

    # 4. State Specific Placeholder (Expansion)
    state = data.get("state", "").lower()
    if state == "maharashtra":
        # Example: Mahatma Jyotirao Phule Jan Arogya Yojana
        if data.get("ration_card") in ["BPL", "APL (Orange)"]:
            eligible_schemes.append({
                "scheme": "MJPJAY (Maharashtra)",
                "benefit": "Free medical treatment up to ₹1.5 lakh - ₹5 lakh",
                "documents": ["Orange/Yellow Ration Card", "Aadhaar Card", "Income Certificate"],
                "priority": "High"
            })
    elif state == "gujarat":
        # Example: Mukhyamantri Amrutam (MA) Yojana
        if data.get("income") in ["0–1L", "1–2.5L"]:
            eligible_schemes.append({
                "scheme": "MA Yojana (Gujarat)",
                "benefit": "Tertiary care treatment up to ₹5 lakh",
                "documents": ["Income Certificate", "Aadhaar Card", "Ration Card"],
                "priority": "High"
            })

    return eligible_schemes
