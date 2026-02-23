"""HealthMitra Scan – Patient Management Router"""
import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Patient, MedicalReport, HealthTimeline
from schemas import PatientCreate
from services.rural_triage_engine import get_triage_details

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.post("/create")
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    """Create a new patient profile (for rural ASHA worker mode)."""
    db_patient = Patient(**patient.model_dump())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return {
        "id": db_patient.id,
        "name": db_patient.name,
        "age": db_patient.age,
        "gender": db_patient.gender,
        "blood_group": db_patient.blood_group,
        "village": db_patient.village,
        "created_at": db_patient.created_at.isoformat() if db_patient.created_at else None
    }


@router.get("/list")
def list_patients(asha_worker_id: str = None, db: Session = Depends(get_db)):
    """List all patients, optionally filtered by ASHA worker."""
    query = db.query(Patient)
    if asha_worker_id:
        query = query.filter(Patient.asha_worker_id == asha_worker_id)
    patients = query.order_by(Patient.created_at.desc()).all()

    enriched_list = []
    for p in patients:
        reports_sorted = sorted(p.reports, key=lambda r: r.created_at, reverse=True)
        avg_risk = sum(r.risk_score for r in p.reports if r.risk_score) / max(len(p.reports), 1)
        
        # Trend calculation (compare latest to previous)
        trend = "stable"
        if len(reports_sorted) >= 2:
            latest = reports_sorted[0].risk_score
            prev = reports_sorted[1].risk_score
            if latest > prev + 5: trend = "up"
            elif latest < prev - 5: trend = "down"
            
        # Determine triage
        triage = get_triage_details(avg_risk, {
            "ration_card": p.ration_card,
            "income": p.income,
            "is_pregnant": p.is_pregnant
        }, [{"structured_data": r.structured_data} for r in reports_sorted])
        
        enriched_list.append({
            "id": p.id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "blood_group": p.blood_group,
            "village": p.village,
            "report_count": len(p.reports),
            "avg_risk_score": round(avg_risk, 1),
            "risk_trend": trend,
            "risk_category": triage["risk_category"],
            "recommended_action": triage["recommended_action"],
            "follow_up_due": triage["follow_up_due"],
            "scheme_badge": triage["scheme_badge"],
            "scheme_badges": triage["scheme_badges"],
            "diseases": triage["diseases"],
            "emergency_alert": triage["emergency_alert"],
            "urgency_level": triage["urgency_level"],
            "color": triage["color"],
            "is_elderly": p.age >= 60 if p.age else False,
            "is_pregnant": p.is_pregnant or False
        })

    return enriched_list


@router.get("/{patient_id}")
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    """Get patient details with health summary."""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return {"error": "Patient not found"}

    reports = db.query(MedicalReport).filter(MedicalReport.patient_id == patient_id).all()
    timeline = db.query(HealthTimeline).filter(
        HealthTimeline.patient_id == patient_id
    ).order_by(HealthTimeline.created_at.desc()).limit(20).all()

    avg_risk = sum(r.risk_score for r in reports if r.risk_score) / max(len(reports), 1)
    
    # Get latest report data for emergency check
    latest_reports_data = []
    if reports:
        sorted_reports = sorted(reports, key=lambda x: x.created_at, reverse=True)
        latest_reports_data = [{
            "structured_data": r.structured_data
        } for r in sorted_reports]

    triage = get_triage_details(avg_risk, {
        "ration_card": patient.ration_card,
        "income": patient.income,
        "is_pregnant": patient.is_pregnant
    }, latest_reports_data)

    return {
        "id": patient.id,
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "blood_group": patient.blood_group,
        "village": patient.village,
        "phone": patient.phone,
        "ration_card": patient.ration_card,
        "income": patient.income,
        "is_pregnant": patient.is_pregnant,
        "report_count": len(reports),
        "avg_risk_score": round(avg_risk, 1),
        "risk_category": triage["risk_category"],
        "recommended_action": triage["recommended_action"],
        "follow_up_due": triage["follow_up_due"],
        "scheme_badge": triage["scheme_badge"],
        "emergency_alert": triage["emergency_alert"],
        "color": triage["color"],
        "timeline": [{
            "id": t.id,
            "event_type": t.event_type,
            "title": t.title,
            "description": t.description,
            "risk_score": t.risk_score,
            "created_at": t.created_at.isoformat() if t.created_at else None
        } for t in timeline]
    }


@router.get("/timeline/{patient_id}")
def get_patient_timeline(patient_id: int, db: Session = Depends(get_db)):
    """Get health timeline for a patient."""
    timeline = db.query(HealthTimeline).filter(
        HealthTimeline.patient_id == patient_id
    ).order_by(HealthTimeline.created_at.desc()).limit(50).all()

    return [{
        "id": t.id,
        "event_type": t.event_type,
        "title": t.title,
        "description": t.description,
        "risk_score": t.risk_score,
        "data": json.loads(t.data_json) if t.data_json else {},
        "created_at": t.created_at.isoformat() if t.created_at else None
    } for t in timeline]
