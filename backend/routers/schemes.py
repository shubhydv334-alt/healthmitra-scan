"""HealthMitra Scan – Schemes Router"""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import SchemeCheck
from schemas import SchemeCheckInput, SchemeCheckResponse
from services.scheme_engine import check_eligibility
from routers.auth import get_optional_user

router = APIRouter(prefix="/api/schemes", tags=["Schemes"])

@router.post("/check", response_model=SchemeCheckResponse)
def check_scheme_eligibility(
    data: SchemeCheckInput, 
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    """
    Check eligibility for government health schemes.
    """
    # 1. Run engine
    results = check_eligibility(data.model_dump())
    
    # 2. Persist if user is logged in
    if user:
        new_check = SchemeCheck(
            user_id=user.id,
            inputs_json=json.dumps(data.model_dump()),
            results_json=json.dumps(results)
        )
        db.add(new_check)
        db.commit()
    
    return {"eligible_schemes": results}

@router.get("/history")
def get_scheme_check_history(
    user = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    """Get history of scheme checks for the current user."""
    if not user:
        return []
    
    checks = db.query(SchemeCheck).filter(SchemeCheck.user_id == user.id).order_by(SchemeCheck.timestamp.desc()).all()
    
    return [{
        "id": c.id,
        "timestamp": c.timestamp.isoformat(),
        "inputs": json.loads(c.inputs_json),
        "results": json.loads(c.results_json)
    } for c in checks]
