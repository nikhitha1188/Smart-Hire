"""
Analytics route — computes MAE, Pearson correlation, CSV export,
and generates the research_output/ folder with charts and reports.
"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.interview import InterviewSession
import numpy as np
import csv
import io
import os
import json

router = APIRouter()

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _valid_records(db: Session):
    """Return completed, real-candidate sessions with both scores."""
    return (
        db.query(InterviewSession)
        .filter(
            InterviewSession.is_mock == False,
            InterviewSession.evaluation_status == "Completed",
            InterviewSession.overall_score.isnot(None),
            InterviewSession.human_score_overall.isnot(None),
        )
        .all()
    )


def _normalize(score: float) -> float:
    """Clamp and normalise any score into 0-10 range."""
    if score is None:
        return 0.0
    # Scores that are already on a 0-100 scale → divide by 10
    if score > 10:
        score = score / 10.0
    return max(0.0, min(10.0, round(score, 3)))


def _compute_metrics(records):
    ai = np.array([_normalize(r.overall_score) for r in records], dtype=float)
    human = np.array([_normalize(r.human_score_overall) for r in records], dtype=float)

    mae = float(np.mean(np.abs(ai - human)))

    # Pearson r — guard against zero-variance edge case
    if np.std(ai) == 0 or np.std(human) == 0:
        r = 0.0
    else:
        r = float(np.corrcoef(ai, human)[0, 1])

    return {"mae": round(mae, 4), "r": round(r, 4), "n": len(records), "ai": ai.tolist(), "human": human.tolist()}


def _interpret(mae, r):
    lines = []
    if r >= 0.8:
        lines.append("Strong agreement between AI and human evaluation.")
    elif r >= 0.5:
        lines.append("Moderate agreement between AI and human evaluation.")
    else:
        lines.append("Low agreement — improvement required.")

    if mae < 1:
        lines.append("Low prediction error — high accuracy.")
    elif mae < 2:
        lines.append("Moderate prediction error.")
    else:
        lines.append("High prediction error — model needs calibration.")

    return " ".join(lines)


# ---------------------------------------------------------------------------
# GET /api/v1/analytics  — live metrics
# ---------------------------------------------------------------------------

@router.get("/")
def get_analytics(db: Session = Depends(get_db)):
    records = _valid_records(db)
    n = len(records)

    if n < 30:
        return {
            "status": "insufficient_data",
            "message": f"Insufficient data (Current: {n} / 30)",
            "n": n,
            "records": [
                {
                    "candidate_id": r.id,
                    "user_id": r.user_id,
                    "ai_score": _normalize(r.overall_score),
                    "human_score": _normalize(r.human_score_overall),
                }
                for r in records
            ],
        }

    metrics = _compute_metrics(records)
    interpretation = _interpret(metrics["mae"], metrics["r"])

    return {
        "status": "ready",
        "n": metrics["n"],
        "mae": metrics["mae"],
        "pearson_r": metrics["r"],
        "interpretation": interpretation,
        "records": [
            {
                "candidate_id": r.id,
                "user_id": r.user_id,
                "ai_score": _normalize(r.overall_score),
                "human_score": _normalize(r.human_score_overall),
            }
            for r in records
        ],
    }


# ---------------------------------------------------------------------------
# GET /api/v1/analytics/export  — CSV download
# ---------------------------------------------------------------------------

@router.get("/export")
def export_csv(db: Session = Depends(get_db)):
    records = _valid_records(db)
    if not records:
        raise HTTPException(status_code=404, detail="No completed records to export.")

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["candidate_id", "ai_score_overall", "human_score_overall"])
    for r in records:
        writer.writerow([r.id, _normalize(r.overall_score), _normalize(r.human_score_overall)])
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=analytics_dataset.csv"},
    )


# ---------------------------------------------------------------------------
# POST /api/v1/analytics/generate-research  — create research_output/
# ---------------------------------------------------------------------------

@router.post("/generate-research")
def generate_research(db: Session = Depends(get_db)):
    records = _valid_records(db)
    n = len(records)
    if n == 0:
        raise HTTPException(status_code=400, detail="No completed records available.")

    metrics = _compute_metrics(records)
    interpretation = _interpret(metrics["mae"], metrics["r"])

    # ---- output dir ----
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(base, "research_output")
    os.makedirs(out_dir, exist_ok=True)

    # ---- CSV ----
    csv_path = os.path.join(out_dir, "analytics_dataset.csv")
    with open(csv_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["candidate_id", "ai_score_overall", "human_score_overall"])
        for r in records:
            w.writerow([r.id, _normalize(r.overall_score), _normalize(r.human_score_overall)])

    # ---- Metrics summary ----
    summary_path = os.path.join(out_dir, "metrics_summary.txt")
    with open(summary_path, "w") as f:
        f.write("Smart Hire AI Interview — Validation Metrics\n")
        f.write("=" * 50 + "\n\n")
        f.write(f"Number of valid records (N): {metrics['n']}\n")
        f.write(f"Mean Absolute Error (MAE):   {metrics['mae']}\n")
        f.write(f"Pearson Correlation (r):      {metrics['r']}\n\n")
        f.write(f"Interpretation:\n{interpretation}\n")

    # ---- Charts (matplotlib, headless) ----
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    ai_scores = metrics["ai"]
    human_scores = metrics["human"]
    ids = [r.id for r in records]

    # Bar chart
    fig, ax = plt.subplots(figsize=(max(8, n * 0.4), 5))
    x = np.arange(len(ids))
    width = 0.35
    ax.bar(x - width / 2, ai_scores, width, label="AI Score", color="#00d2ff")
    ax.bar(x + width / 2, human_scores, width, label="Human Score", color="#a855f7")
    ax.set_xlabel("Candidate ID")
    ax.set_ylabel("Score (0-10)")
    ax.set_title("AI vs Human Score Comparison")
    ax.set_xticks(x)
    ax.set_xticklabels(ids, rotation=45, fontsize=7)
    ax.legend()
    fig.tight_layout()
    fig.savefig(os.path.join(out_dir, "bar_chart.png"), dpi=150)
    plt.close(fig)

    # Scatter plot with regression line
    fig, ax = plt.subplots(figsize=(6, 6))
    ax.scatter(human_scores, ai_scores, color="#00d2ff", edgecolors="#0f172a", s=50, zorder=3)
    if len(human_scores) > 1 and np.std(human_scores) > 0:
        m, b = np.polyfit(human_scores, ai_scores, 1)
        xs = np.linspace(min(human_scores), max(human_scores), 100)
        ax.plot(xs, m * xs + b, color="#a855f7", linewidth=2, label=f"y={m:.2f}x+{b:.2f}")
        ax.legend()
    ax.set_xlabel("Human Score")
    ax.set_ylabel("AI Score")
    ax.set_title(f"Scatter Plot  (r = {metrics['r']})")
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.plot([0, 10], [0, 10], "--", color="gray", alpha=0.5, label="Perfect agreement")
    fig.tight_layout()
    fig.savefig(os.path.join(out_dir, "scatter_plot.png"), dpi=150)
    plt.close(fig)

    # ---- Interpretation report ----
    report_path = os.path.join(out_dir, "interpretation_report.txt")
    with open(report_path, "w") as f:
        f.write("Smart Hire AI Interview — Result Interpretation\n")
        f.write("=" * 50 + "\n\n")
        f.write(f"Dataset size: {metrics['n']} candidates\n")
        f.write(f"MAE:          {metrics['mae']}\n")
        f.write(f"Pearson r:    {metrics['r']}\n\n")
        f.write(interpretation + "\n")

    return {
        "status": "generated",
        "output_dir": out_dir,
        "files": ["analytics_dataset.csv", "metrics_summary.txt", "bar_chart.png", "scatter_plot.png", "interpretation_report.txt"],
        "metrics": {"mae": metrics["mae"], "r": metrics["r"], "n": metrics["n"]},
        "interpretation": interpretation,
    }
