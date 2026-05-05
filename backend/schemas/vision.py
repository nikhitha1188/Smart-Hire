from pydantic import BaseModel

class VisionAnalysisResult(BaseModel):
    confidence_score: float
    attention_score: float
