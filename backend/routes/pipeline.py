from fastapi import APIRouter, HTTPException, UploadFile, File
from ..schemas.pipeline import PipelineStartResponse, AnswerSubmission, PipelineFinalReport
from ..schemas.evaluation import AnswerEvaluationResponse
from ..schemas.coding import CodeRunRequest, CodeRunResponse
from ..schemas.report import HiringDecisionRequest, HiringDecisionResponse
from ..services.pdf_parser import extract_text_from_pdf_bytes
from ..services.gemini_service import parse_resume_with_ai, generate_interview_questions, evaluate_candidate_answer, generate_hiring_decision
from ..services.pipeline_service import create_session, get_session, add_answer_evaluation, set_coding_result
from ..routes.coding import run_code

router = APIRouter()

@router.post("/start", response_model=PipelineStartResponse)
async def start_pipeline(resume: UploadFile = File(...)):
    """
    Step 1 & 2: Upload resume and generate tailored questions.
    Initializes the interview session.
    """
    if not resume.content_type.startswith("application/pdf"):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported.")
        
    try:
        content = await resume.read()
        raw_text = extract_text_from_pdf_bytes(content)
        extracted_data = parse_resume_with_ai(raw_text)
        
        skills = extracted_data.get("skills", [])
        role = extracted_data.get("suggested_role", "Software Engineer")
        
        # Arbitrary resume score heuristic (e.g., based on number of extracted valid skills)
        resume_score = min(100.0, len(skills) * 10.0) 
        
        if not skills:
            skills = ["General Programming"]
            
        questions = generate_interview_questions(role, skills, "Medium")
        session_id = create_session(role, skills, resume_score)
        
        return PipelineStartResponse(
            session_id=session_id,
            skills_detected=skills,
            suggested_role=role,
            questions=questions
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{session_id}/answer", response_model=AnswerEvaluationResponse)
def submit_pipeline_answer(session_id: str, submission: AnswerSubmission):
    """
    Step 3: Evaluate an answer and store it in the session.
    """
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
        
    evaluation_dict = evaluate_candidate_answer(submission.question, submission.answer)
    evaluation = AnswerEvaluationResponse(**evaluation_dict)
    
    add_answer_evaluation(session_id, evaluation)
    return evaluation

@router.post("/{session_id}/code", response_model=CodeRunResponse)
def submit_pipeline_code(session_id: str, request: CodeRunRequest):
    """
    Step 4: Evaluate coding response and store in the session.
    """
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
        
    # Reuse /run-code logic from coding router directly
    code_response = run_code(request)
    set_coding_result(session_id, code_response)
    
    return code_response

@router.post("/{session_id}/finalize", response_model=PipelineFinalReport)
def finalize_pipeline(session_id: str):
    """
    Step 5 & 6: Calculate final score and generate comprehensive hiring decision using all session data.
    """
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
        
    # Aggregate Answers
    avg_tech = 0.0
    avg_comm = 0.0
    confidence = 0.0
    
    if session.answers:
        avg_tech = sum(a.technical_score for a in session.answers) / len(session.answers)
        avg_comm = sum(a.clarity_score for a in session.answers) / len(session.answers)
        confidence = sum(a.depth_score for a in session.answers) / len(session.answers)
        
    coding_score = 0.0
    if session.coding_result:
        # 50% points for passing tests, 50% for AI quality score
        tests_passed = len([r for r in session.coding_result.results if r.passed])
        total_tests = len(session.coding_result.results)
        test_ratio = (tests_passed / total_tests) if total_tests > 0 else 0
        coding_score = (test_ratio * 50) + (session.coding_result.feedback.quality_score * 0.5)

    decision_req = HiringDecisionRequest(
        resume_score=session.resume_score,
        technical_score=avg_tech,
        coding_score=coding_score,
        communication_score=avg_comm,
        confidence_score=confidence
    )
    
    # Generate final decision via OpenAI
    decision_dict = generate_hiring_decision(decision_req.model_dump())
    hiring_decision = HiringDecisionResponse(**decision_dict)
    
    return PipelineFinalReport(
        session_id=session.session_id,
        resume_score=session.resume_score,
        avg_technical_score=avg_tech,
        avg_communication_score=avg_comm,
        coding_quality_score=coding_score,
        final_decision=hiring_decision
    )
