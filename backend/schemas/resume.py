from pydantic import BaseModel
from typing import List

class ResumeParseResult(BaseModel):
    skills: List[str]
    projects: List[str]
    experience_level: str
    suggested_role: str
