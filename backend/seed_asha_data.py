from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Patient, MedicalReport, Base
from datetime import datetime, timedelta, timezone
import json
import traceback

def seed_data():
    db = SessionLocal()
    try:
        # 1. Savitri Devi - Emergency Case (Diabetes + Hypertension)
        p1 = Patient(
            name="Savitri Devi",
            age=62,
            gender="female",
            blood_group="B+",
            village="Chandpur",
            phone="9876543210",
            ration_card="BPL",
            income="0-1L",
            is_pregnant=False,
            asha_worker_id="ASHA001"
        )
        db.add(p1)
        db.flush()
        
        r1 = MedicalReport(
            patient_id=p1.id,
            filename="savitri_report.pdf",
            risk_score=85.0,
            risk_level="Critical",
            structured_data=json.dumps({
                "findings": [
                    {"parameter": "Random Blood Sugar", "value": "450", "unit": "mg/dL"},
                    {"parameter": "Blood Pressure", "value": "190/110", "unit": "mmHg"},
                    {"parameter": "HbA1c", "value": "10.5", "unit": "%"}
                ]
            })
        )
        db.add(r1)

        # 2. Anita Sharma - Maternal Case (Anemia)
        p2 = Patient(
            name="Anita Sharma",
            age=24,
            gender="female",
            blood_group="O+",
            village="Ramgarh",
            phone="8887776665",
            ration_card="APL",
            income="1-2.5L",
            is_pregnant=True,
            asha_worker_id="ASHA001"
        )
        db.add(p2)
        db.flush()
        
        r2 = MedicalReport(
            patient_id=p2.id,
            filename="anita_maternal.png",
            risk_score=45.0,
            risk_level="Moderate",
            structured_data=json.dumps({
                "findings": [
                    {"parameter": "Hemoglobin", "value": "9.5", "unit": "g/dL"}
                ]
            })
        )
        db.add(r2)

        # 3. Ram Prasad - Overdue Follow-up
        old_date = datetime.now(timezone.utc) - timedelta(days=40)
        p3 = Patient(
            name="Ram Prasad",
            age=70,
            gender="male",
            blood_group="A-",
            village="Chandpur",
            phone="7776665554",
            ration_card="Antyodaya",
            income="0-1L",
            is_pregnant=False,
            asha_worker_id="ASHA001",
            created_at=old_date
        )
        db.add(p3)
        db.flush()
        
        r3 = MedicalReport(
            patient_id=p3.id,
            filename="ram_old_report.pdf",
            risk_score=55.0,
            risk_level="High",
            created_at=old_date,
            structured_data=json.dumps({
                "findings": [
                    {"parameter": "Systolic BP", "value": "165", "unit": "mmHg"}
                ]
            })
        )
        db.add(r3)

        # 4. Karan Singh - Stable
        p4 = Patient(
            name="Karan Singh",
            age=35,
            gender="male",
            blood_group="B-",
            village="Sonpur",
            phone="9990001112",
            ration_card="APL",
            income="2.5-5L",
            asha_worker_id="ASHA001"
        )
        db.add(p4)
        db.flush()
        
        r4 = MedicalReport(
            patient_id=p4.id,
            filename="karan_routine.pdf",
            risk_score=15.0,
            risk_level="Stable",
            structured_data=json.dumps({
                "findings": [
                    {"parameter": "Cholesterol", "value": "180", "unit": "mg/dL"}
                ]
            })
        )
        db.add(r4)

        db.commit()
        print("Dummy rural data seeded successfully.")
    except Exception as e:
        db.rollback()
        print("Error during seeding:")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
