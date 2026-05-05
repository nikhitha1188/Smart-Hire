from pydantic import BaseModel
from typing import List

class QuestionRequest(BaseModel):
    role: str
    skills: List[str]
    difficulty: str

class QuestionResponse(BaseModel):
    question: str
    difficulty: str
