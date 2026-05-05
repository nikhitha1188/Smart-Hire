"""
generate_research_outputs.py
-----------------------------
Standalone script that reads smarthire.db, computes validation metrics,
and writes research_output/ with CSV, charts, and interpretation.

Usage:
    cd backend
    python generate_research_outputs.py
"""
import sqlite3
import os
import csv
import numpy as np

# ---------- paths ----------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "smarthire.db")
OUT_DIR = os.path.join(BASE_DIR, "research_output")
os.makedirs(OUT_DIR, exist_ok=True)

# ---------- data ----------
conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()
rows = cur.execute(
    """SELECT id, overall_score, human_score_overall
       FROM interview_sessions
       WHERE is_mock = 0
         AND evaluation_status = 'Completed'
         AND overall_score IS NOT NULL
         AND human_score_overall IS NOT NULL"""
).fetchall()
conn.close()

if not rows:
    print("No valid records found. Exiting.")
    exit(1)


def norm(v):
    if v is None:
        return 0.0
    if v > 10:
        v = v / 10.0
    return max(0.0, min(10.0, round(v, 3)))


ids = [r[0] for r in rows]
ai = np.array([norm(r[1]) for r in rows])
human = np.array([norm(r[2]) for r in rows])

N = len(rows)
mae = float(np.mean(np.abs(ai - human)))

if np.std(ai) == 0 or np.std(human) == 0:
    r = 0.0
else:
    r = float(np.corrcoef(ai, human)[0, 1])

# ---------- interpretation ----------
interp_lines = []
if r >= 0.8:
    interp_lines.append("Strong agreement between AI and human evaluation.")
elif r >= 0.5:
    interp_lines.append("Moderate agreement between AI and human evaluation.")
else:
    interp_lines.append("Low agreement — improvement required.")
if mae < 1:
    interp_lines.append("Low prediction error — high accuracy.")
elif mae < 2:
    interp_lines.append("Moderate prediction error.")
else:
    interp_lines.append("High prediction error — model needs calibration.")
interpretation = " ".join(interp_lines)

# ---------- CSV ----------
csv_path = os.path.join(OUT_DIR, "analytics_dataset.csv")
with open(csv_path, "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["candidate_id", "ai_score_overall", "human_score_overall"])
    for cid, a, h in zip(ids, ai, human):
        w.writerow([cid, a, h])
print(f"✓ {csv_path}")

# ---------- metrics_summary.txt ----------
summary_path = os.path.join(OUT_DIR, "metrics_summary.txt")
with open(summary_path, "w") as f:
    f.write("Smart Hire AI Interview — Validation Metrics\n")
    f.write("=" * 50 + "\n\n")
    f.write(f"Number of valid records (N): {N}\n")
    f.write(f"Mean Absolute Error (MAE):   {round(mae, 4)}\n")
    f.write(f"Pearson Correlation (r):      {round(r, 4)}\n\n")
    f.write(f"Interpretation:\n{interpretation}\n")
print(f"✓ {summary_path}")

# ---------- charts ----------
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

# Bar chart
fig, ax = plt.subplots(figsize=(max(8, N * 0.45), 5))
x = np.arange(N)
w_ = 0.35
ax.bar(x - w_ / 2, ai, w_, label="AI Score", color="#00d2ff")
ax.bar(x + w_ / 2, human, w_, label="Human Score", color="#a855f7")
ax.set_xlabel("Candidate ID")
ax.set_ylabel("Score (0–10)")
ax.set_title("AI vs Human Score Comparison")
ax.set_xticks(x)
ax.set_xticklabels(ids, rotation=45, fontsize=7)
ax.legend()
fig.tight_layout()
bar_path = os.path.join(OUT_DIR, "bar_chart.png")
fig.savefig(bar_path, dpi=150)
plt.close(fig)
print(f"✓ {bar_path}")

# Scatter plot
fig, ax = plt.subplots(figsize=(6, 6))
ax.scatter(human, ai, color="#00d2ff", edgecolors="#0f172a", s=50, zorder=3)
if N > 1 and np.std(human) > 0:
    m, b = np.polyfit(human, ai, 1)
    xs = np.linspace(min(human), max(human), 100)
    ax.plot(xs, m * xs + b, color="#a855f7", lw=2, label=f"y={m:.2f}x+{b:.2f}")
    ax.legend()
ax.plot([0, 10], [0, 10], "--", color="gray", alpha=0.5)
ax.set_xlabel("Human Score")
ax.set_ylabel("AI Score")
ax.set_title(f"Scatter Plot  (r = {round(r, 4)})")
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
fig.tight_layout()
scatter_path = os.path.join(OUT_DIR, "scatter_plot.png")
fig.savefig(scatter_path, dpi=150)
plt.close(fig)
print(f"✓ {scatter_path}")

# Interpretation report
report_path = os.path.join(OUT_DIR, "interpretation_report.txt")
with open(report_path, "w") as f:
    f.write("Smart Hire AI Interview — Result Interpretation\n")
    f.write("=" * 50 + "\n\n")
    f.write(f"Dataset size: {N} candidates\n")
    f.write(f"MAE:          {round(mae, 4)}\n")
    f.write(f"Pearson r:    {round(r, 4)}\n\n")
    f.write(interpretation + "\n")
print(f"✓ {report_path}")

print(f"\n{'='*50}")
print(f"Research output generated in: {OUT_DIR}")
print(f"  N = {N}  |  MAE = {round(mae, 4)}  |  r = {round(r, 4)}")
print(f"  {interpretation}")
