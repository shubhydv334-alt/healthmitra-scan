import sqlite3
import os

db_path = "backend/healthmitra_v2.db"

def fix():
    if not os.path.exists(db_path):
        print(f"Database {db_path} not found.")
        return

    conn = sqlite3.connect(db_path)
    current_cols = [row[1] for row in conn.execute("PRAGMA table_info(patients)").fetchall()]
    
    # Add to patients
    to_add_patients = [
        ("ration_card", "VARCHAR(20)"),
        ("income", "VARCHAR(20)"),
        ("is_pregnant", "BOOLEAN DEFAULT 0"),
        ("is_disabled", "BOOLEAN DEFAULT 0")
    ]
    
    for col, ctype in to_add_patients:
        if col not in current_cols:
            print(f"Adding column {col} to patients...")
            conn.execute(f"ALTER TABLE patients ADD COLUMN {col} {ctype}")
            
    # Add to medical_reports
    report_cols = [row[1] for row in conn.execute("PRAGMA table_info(medical_reports)").fetchall()]
    if "patient_id" not in report_cols:
        print("Adding column patient_id to medical_reports...")
        conn.execute("ALTER TABLE medical_reports ADD COLUMN patient_id INTEGER")
    
    conn.commit()
    conn.close()
    print("Database columns verified/added.")

if __name__ == "__main__":
    fix()
