from pydantic import BaseModel

class HiringDecisionRequest(BaseModel):
    resume_score: float
    technical_score: float
    coding_score: float
    communication_score: float
    confidence_score: float

class HiringDecisionResponse(BaseModel):
    final_decision: str
    confidence_level: str
    reason: str
