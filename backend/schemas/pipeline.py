from pydantic import BaseModel
from typing import List, Optional
from .interview import QuestionResponse
from .evaluation import AnswerEvaluationResponse
from .coding import CodeRunResponse
from .report import HiringDecisionResponse

class PipelineStartResponse(BaseModel):
    session_id: str
    skills_detected: List[str]
    suggested_role: str
    questions: List[QuestionResponse]

class AnswerSubmission(BaseModel):
    question: str
    answer: str

class PipelineState(BaseModel):
    session_id: str
    role: str
    skills: List[str]
    resume_score: float
    answers: List[AnswerEvaluationResponse] = []
    coding_result: Optional[CodeRunResponse] = None

class PipelineFinalReport(BaseModel):
    session_id: str
    resume_score: float
    avg_technical_score: float
    avg_communication_score: float
    coding_quality_score: float
    final_decision: HiringDecisionResponse
