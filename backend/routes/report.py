from fastapi import APIRouter, HTTPException, Depends
from ..schemas.report import HiringDecisionRequest, HiringDecisionResponse
from ..services.gemini_service import generate_hiring_decision
from ..database import get_db
from ..models.user import User, UserRole
from ..models.interview import InterviewSession
from ..utils.dependencies import get_current_active_user
from ..schemas.user import UserResponse
from sqlalchemy.orm import Session
from typing import List

router = APIRouter()

@router.post("/hiring-decision", response_model=HiringDecisionResponse)
def get_hiring_decision(request: HiringDecisionRequest):
    """
    Accepts candidate scores across multiple axes, applies weighted logic, 
    and requests an AI-driven final decision with reasoning.
    """
    try:
        # Convert Request model to dictionary
        scores_dict = request.model_dump()
        
        # Call AI Service incorporating weights
        decision_data = generate_hiring_decision(scores_dict)
        
        return HiringDecisionResponse(**decision_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def _derive_candidate_status(session: InterviewSession | None) -> str:
    """Map backend InterviewSession.status to a frontend-friendly status string."""
    if not session:
        return "pending"
    if session.status == "completed":
        return "interviewed"  # completed interviews show as "interviewed" for recruiter review
    if session.status == "in_progress":
        return "pending"
    return "pending"

@router.get("/candidates")
def get_organization_candidates(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.recruiter:
        raise HTTPException(status_code=403, detail="Only recruiters can view organization candidates")
    
    candidates = db.query(User).filter(
        User.role == UserRole.candidate,
        User.organization == current_user.organization
    ).all()
    
    result = []
    for c in candidates:
        latest_session = (
            db.query(InterviewSession)
            .filter(InterviewSession.user_id == c.id)
            .order_by(InterviewSession.id.desc())
            .first()
        )
        result.append({
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "role": c.role.value if hasattr(c.role, 'value') else str(c.role),
            "organization": c.organization,
            "interview_status": _derive_candidate_status(latest_session),
            "overall_score": latest_session.overall_score if latest_session else None,
        })
    
    return result

@router.get("/candidate/{candidate_id}")
def get_candidate_detail(candidate_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.recruiter:
        raise HTTPException(status_code=403, detail="Only recruiters can view candidate details")
        
    candidate = db.query(User).filter(
        User.id == candidate_id,
        User.role == UserRole.candidate,
        User.organization == current_user.organization
    ).first()
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    # Query the latest interview session for real status and scores
    latest_session = (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == candidate.id)
        .order_by(InterviewSession.id.desc())
        .first()
    )
    
    real_status = _derive_candidate_status(latest_session)
    
    # Build scores from the session if interview is completed
    scores = None
    if latest_session and latest_session.status == "completed":
        scores = {
            "technicalDepth": round(latest_session.technical_score or 0),
            "communication": round(latest_session.communication_score or 0),
            "problemSolving": round(latest_session.confidence_score or 0),
            "confidence": round(latest_session.confidence_score or 0),
            "codeScore": round(latest_session.coding_score or 0),
            "overall": round((latest_session.overall_score or 0) * 10),  # DB stores 0-10, UI expects 0-100
        }
        
    return {
        "id": f"C-{candidate.id:04d}",
        "name": candidate.name,
        "email": candidate.email,
        "role": "Smart Hire Candidate",
        "status": real_status,
        "appliedDate": "Today",
        "avatar": candidate.name[:2].upper(),
        "scores": scores,
        "voiceMetrics": None,
        "resumeHighlights": [],
        "codeChallenge": None,
        "transcript": []
    }

# ---------------------------------------------------------------------------
# Human benchmarking — recruiter assigns a human score
# ---------------------------------------------------------------------------
# InterviewSession already imported at top of file
from pydantic import BaseModel as _BM, Field as _F

class HumanScoreInput(_BM):
    human_score_overall: float = _F(..., ge=0, le=10)

@router.post("/{session_id}/human-score")
def submit_human_score(
    session_id: int,
    payload: HumanScoreInput,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Recruiter assigns a human evaluation score to a completed interview session."""
    if current_user.role != UserRole.recruiter:
        raise HTTPException(status_code=403, detail="Only recruiters can assign human scores")

    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    session.human_score_overall = payload.human_score_overall
    session.evaluation_status = "Completed"
    db.commit()
    db.refresh(session)

    return {
        "message": "Human score saved and evaluation marked as Completed.",
        "session_id": session.id,
        "human_score_overall": session.human_score_overall,
        "evaluation_status": session.evaluation_status,
    }
