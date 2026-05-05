"""One-time migration: add human_score_overall and evaluation_status to interview_sessions."""
import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "smarthire.db")
conn = sqlite3.connect(db_path)
cur = conn.cursor()

existing = [row[1] for row in cur.execute("PRAGMA table_info(interview_sessions)").fetchall()]
print("Existing columns:", existing)

if "human_score_overall" not in existing:
    cur.execute("ALTER TABLE interview_sessions ADD COLUMN human_score_overall FLOAT")
    print("Added human_score_overall")

if "evaluation_status" not in existing:
    cur.execute('ALTER TABLE interview_sessions ADD COLUMN evaluation_status VARCHAR(50) DEFAULT "Pending"')
    print("Added evaluation_status")

conn.commit()
conn.close()
print("Migration complete.")
