from pydantic import BaseModel

class AnswerEvaluationRequest(BaseModel):
    question: str
    answer: str

class AnswerEvaluationResponse(BaseModel):
    technical_score: int
    clarity_score: int
    depth_score: int
    final_score: int
    strength: str
    weakness: str

class VoiceAnswerResponse(BaseModel):
    transcript: str
    evaluation: AnswerEvaluationResponse

