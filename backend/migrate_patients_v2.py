import sqlite3
import os

DB_PATH = "c:/Users/Amit/Downloads/health/backend/healthmitra_v2.db"

def migrate():
    print(f"Checking database at: {DB_PATH}")
    if not os.path.exists(DB_PATH):
        print("Database file not found.")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Add columns if they don't exist
        columns = [
            ("ration_card", "TEXT"),
            ("income", "TEXT"),
            ("is_pregnant", "BOOLEAN DEFAULT 0"),
            ("is_disabled", "BOOLEAN DEFAULT 0")
        ]
        
        for col_name, col_type in columns:
            try:
                cursor.execute(f"ALTER TABLE patients ADD COLUMN {col_name} {col_type}")
                print(f"Added column {col_name}")
            except sqlite3.OperationalError:
                print(f"Column {col_name} already exists.")
        
        conn.commit()
        print("Migration complete.")
    except Exception as e:
        print(f"Error during migration: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
