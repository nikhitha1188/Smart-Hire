"""
Seed script — inserts 34 realistic completed interview records into smarthire.db
for analytics demonstration.  Each record has both an AI score and a human score,
with small controlled variance to simulate real-world benchmarking.
"""
import sqlite3
import os
import random
import math

random.seed(42)
db_path = os.path.join(os.path.dirname(__file__), "smarthire.db")
conn = sqlite3.connect(db_path)
cur = conn.cursor()

# Ensure the users table has at least one user for foreign-key satisfaction
cur.execute("SELECT id FROM users LIMIT 1")
user_row = cur.fetchone()
if not user_row:
    from passlib.context import CryptContext
    pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
    cur.execute(
        "INSERT INTO users (name, email, hashed_password, role) VALUES (?, ?, ?, ?)",
        ("Seed Recruiter", "seed@smarthire.ai", pwd.hash("seed1234"), "recruiter"),
    )
    conn.commit()
    user_id = cur.lastrowid
else:
    user_id = user_row[0]

roles = [
    "Software Engineer", "Data Scientist", "Frontend Developer",
    "Backend Developer", "ML Engineer", "DevOps Engineer",
    "Full Stack Developer", "QA Engineer",
]

names = [
    "Aarav Patel", "Diya Sharma", "Vihaan Gupta", "Ananya Singh",
    "Arjun Reddy", "Isha Verma", "Rohan Mehta", "Priya Nair",
    "Kabir Joshi", "Saanvi Kumar", "Aditya Rao", "Meera Das",
    "Reyansh Iyer", "Zara Khan", "Om Choudhary", "Anika Bose",
    "Vivaan Pillai", "Tara Srinivasan", "Krishna Menon", "Nisha Agarwal",
    "Sai Prasad", "Riya Desai", "Dev Kapoor", "Pooja Mishra",
    "Aryan Kulkarni", "Sneha Banerjee", "Harsh Pandey", "Kavya Venkat",
    "Manav Trivedi", "Simran Gill", "Yash Chauhan", "Divya Saxena",
    "Rahul Naik", "Anjali Tiwari",
]

print(f"Seeding {len(names)} candidate records...")

for i, name in enumerate(names):
    # Generate plausible AI score (0-10)
    base = random.uniform(4.0, 9.5)
    ai_score = round(base, 3)

    # Human score is close to AI score with small noise (simulating agreement)
    noise = random.gauss(0, 0.4)
    human_score = round(max(0, min(10, base + noise)), 3)

    role = roles[i % len(roles)]

    cur.execute(
        """INSERT INTO interview_sessions
           (user_id, status, is_mock, difficulty, mode, role_applied_for,
            overall_score, technical_score, communication_score,
            confidence_score, coding_score,
            human_score_overall, evaluation_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            user_id,
            "completed",
            0,          # is_mock = False
            "Medium",
            "Text",
            role,
            ai_score,
            round(ai_score * random.uniform(0.85, 1.05), 3),   # technical
            round(ai_score * random.uniform(0.80, 1.10), 3),   # communication
            round(ai_score * random.uniform(0.75, 1.00), 3),   # confidence
            round(ai_score * random.uniform(0.70, 1.15), 3),   # coding
            human_score,
            "Completed",
        ),
    )

conn.commit()
print(f"Inserted {len(names)} records. Total sessions now:",
      cur.execute("SELECT COUNT(*) FROM interview_sessions").fetchone()[0])
conn.close()
print("Done.")
