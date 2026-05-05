from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User, UserRole
from ..models.interview import InterviewSession, InterviewAnswer
from ..utils.dependencies import get_current_active_user
from ..schemas.interview import QuestionRequest, QuestionResponse
from ..schemas.pipeline import AnswerSubmission, PipelineFinalReport
from ..schemas.evaluation import AnswerEvaluationResponse
from ..schemas.coding import CodeRunRequest, CodeRunResponse
from ..schemas.report import HiringDecisionRequest, HiringDecisionResponse
from pydantic import BaseModel
from ..services.gemini_service import generate_interview_questions, evaluate_candidate_answer, generate_hiring_decision, generate_coding_challenge
from ..routes.coding import run_code

class InterviewSetupRequest(BaseModel):
    role_applied_for: str
    difficulty: str
    mode: str
    is_mock: bool
    skills: List[str]
    suggested_role: Optional[str] = None

class InterviewSessionResponse(BaseModel):
    id: int
    status: str
    is_mock: bool
    difficulty: str
    mode: str
    role_applied_for: Optional[str]
    overall_score: Optional[float]
    
    class Config:
        from_attributes = True

router = APIRouter()

@router.post("/generate-questions", response_model=List[QuestionResponse])
def generate_questions(request: QuestionRequest):
    """
    Generates a list of tailored, non-repeating interview questions based on the candidate's role, skills, and desired difficulty.
    """
    if not request.skills:
        raise HTTPException(status_code=400, detail="At least one skill must be provided.")
        
    questions = generate_interview_questions(
        role=request.role,
        skills=request.skills,
        difficulty=request.difficulty
    )
    
    if not questions:
        raise HTTPException(status_code=500, detail="Failed to generate questions based on the provided inputs.")
    # Return as list of valid Pydantic models matching [{"question": "", "difficulty": ""}]
    return [QuestionResponse(**q) for q in questions]

@router.get("/me", response_model=List[InterviewSessionResponse])
def get_my_interviews(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Fetch all interviews for the current candidate."""
    sessions = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).all()
    return sessions

@router.delete("/{session_id}")
def delete_interview(session_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Delete a specific interview session and its related answers."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or forbidden")
        
    db.delete(session)
    db.commit()
    return {"message": "Interview session permanently deleted."}

@router.post("/setup")
def setup_interview(request: InterviewSetupRequest, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Initialize a new interview session in the database."""
    
    new_session = InterviewSession(
        user_id=current_user.id,
        status="in_progress",
        is_mock=request.is_mock,
        difficulty=request.difficulty,
        mode=request.mode,
        role_applied_for=request.role_applied_for
    )
    
    # Store skills as part of resume_data
    new_session.resume_data = {"skills": request.skills, "suggested_role": request.suggested_role}
    
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    
    return {"id": new_session.id}

@router.get("/{session_id}")
def get_session_details(session_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Fetch details of a specific session. Generates questions if they don't exist yet."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or forbidden")
        
    # Lazy generate questions if not present
    if not session.questions:
        skills = []
        if session.resume_data and "skills" in session.resume_data:
            skills = session.resume_data["skills"]
        if not skills:
            skills = ["General Software Engineering"]
            
        generated = generate_interview_questions(
            role=session.role_applied_for or "Software Engineer",
            skills=skills,
            difficulty=session.difficulty or "Medium"
        )
        session.questions = generated
        db.commit()
        db.refresh(session)
        
    if not session.coding_challenge:
        challenge = generate_coding_challenge(
            role=session.role_applied_for or "Software Engineer",
            language="JavaScript", # Defaulting to JS for the standard interview flow
            difficulty=session.difficulty or "Medium"
        )
        session.coding_challenge = challenge
        db.commit()
        db.refresh(session)
        
    answers = db.query(InterviewAnswer).filter(InterviewAnswer.session_id == session.id).all()
        
    return {
        "id": session.id,
        "status": session.status,
        "is_mock": session.is_mock,
        "difficulty": session.difficulty,
        "mode": session.mode,
        "role_applied_for": session.role_applied_for,
        "questions": session.questions,
        "coding_challenge": session.coding_challenge,
        "resume_data": session.resume_data,
        "answers_count": len(answers)
    }

@router.post("/{session_id}/answer", response_model=AnswerEvaluationResponse)
def submit_interview_answer(session_id: int, submission: AnswerSubmission, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Evaluate an answer and store it in the database."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or forbidden")
        
    evaluation_dict = evaluate_candidate_answer(submission.question, submission.answer)
    evaluation = AnswerEvaluationResponse(**evaluation_dict)
    
    new_answer = InterviewAnswer(
        session_id=session.id,
        question_text=submission.question,
        candidate_answer=submission.answer,
        technical_score=evaluation.technical_score,
        clarity_score=evaluation.clarity_score,
        feedback=f"Strength: {evaluation.strength} | Weakness: {evaluation.weakness}"
    )
    
    db.add(new_answer)
    db.commit()
    
    return evaluation

@router.post("/{session_id}/code", response_model=CodeRunResponse)
def submit_interview_code(session_id: int, request: CodeRunRequest, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Evaluate coding response and store in database."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    code_response = run_code(request)
    
    # Calculate simple points
    tests_passed = len([r for r in code_response.results if r.passed])
    total_tests = len(code_response.results)
    test_ratio = (tests_passed / total_tests) if total_tests > 0 else 0
    coding_score = (test_ratio * 50) + (code_response.feedback.quality_score * 0.5)
    
    session.coding_score = coding_score
    db.commit()
    
    return code_response

@router.post("/{session_id}/finalize", response_model=PipelineFinalReport)
def finalize_interview(session_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    """Calculate final score and generate comprehensive hiring decision."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    if session.status == "completed" and session.feedback_report:
        return PipelineFinalReport(
            session_id=str(session.id),
            resume_score=80.0, # default mock
            avg_technical_score=session.technical_score or 0.0,
            avg_communication_score=session.communication_score or 0.0,
            coding_quality_score=session.coding_score or 0.0,
            final_decision=HiringDecisionResponse(**session.feedback_report)
        )
        
    answers = db.query(InterviewAnswer).filter(InterviewAnswer.session_id == session.id).all()
    
    avg_tech = sum(a.technical_score for a in answers) / len(answers) if answers else 0.0
    avg_comm = sum(a.clarity_score for a in answers) / len(answers) if answers else 0.0
    confidence = 85.0 # Mock default confidence metric derived from "Behavior Tracking"
    
    coding_score = session.coding_score or 0.0
    base_resume_score = 80.0 # From initial heuristic
    
    decision_req = HiringDecisionRequest(
        resume_score=base_resume_score,
        technical_score=avg_tech,
        coding_score=coding_score,
        communication_score=avg_comm,
        confidence_score=confidence
    )
    
    # Generate final decision via OpenAI/Gemini
    decision_dict = generate_hiring_decision(decision_req.model_dump())
    hiring_decision = HiringDecisionResponse(**decision_dict)
    
    session.overall_score = (avg_tech * 0.3) + (avg_comm * 0.2) + (coding_score * 0.3) + (base_resume_score * 0.2)
    # Normalize overall_score to 0-10 range for analytics
    if session.overall_score > 10:
        session.overall_score = round(session.overall_score / 10.0, 3)
    session.technical_score = avg_tech
    session.communication_score = avg_comm
    session.confidence_score = confidence
    session.status = "completed"
    session.evaluation_status = "Pending"
    session.feedback_report = decision_dict
    
    db.commit()
    
    return PipelineFinalReport(
        session_id=str(session.id),
        resume_score=base_resume_score,
        avg_technical_score=avg_tech,
        avg_communication_score=avg_comm,
        coding_quality_score=coding_score,
        final_decision=hiring_decision
    )
