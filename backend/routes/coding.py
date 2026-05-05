from fastapi import APIRouter, HTTPException
from ..schemas.coding import CodeRunRequest, CodeRunResponse, TestCaseResult, CodeFeedback
from pydantic import BaseModel
from ..services.gemini_service import generate_coding_challenge, simulate_code_execution

class ChallengeRequest(BaseModel):
    role: str
    language: str
    difficulty: str

router = APIRouter()

@router.post("/run-code", response_model=CodeRunResponse)
def run_code(request: CodeRunRequest):
    """
    Simulates code execution purely using the Gemini API LLM Compiler.
    """
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty.")
    
    simulation_result = simulate_code_execution(request.code, request.language, [t.model_dump() for t in request.test_cases])
    
    return CodeRunResponse(
        results=simulation_result.get("results", []),
        passed=simulation_result.get("passed", False),
        feedback=CodeFeedback(**simulation_result.get("feedback", {
            "quality_score": 0, "efficiency_score": 0, "suggestions": "Simulation failed."
        }))
    )

@router.post("/generate")
def generate_challenge(request: ChallengeRequest):
    """Generates a dynamic coding challenge using Gemini."""
    challenge = generate_coding_challenge(request.role, request.language, request.difficulty)
    if not challenge:
        raise HTTPException(status_code=500, detail="Failed to generate AI coding challenge.")
    return challenge
