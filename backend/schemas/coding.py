from pydantic import BaseModel
from typing import List, Optional

class TestCase(BaseModel):
    input: str
    expected_output: str

class CodeRunRequest(BaseModel):
    code: str
    language: str 
    test_cases: List[TestCase]

class TestCaseResult(BaseModel):
    input: str
    expected_output: str
    actual_output: Optional[str]
    passed: bool
    status: str

class CodeFeedback(BaseModel):
    quality_score: int
    efficiency_score: int
    suggestions: str

class CodeRunResponse(BaseModel):
    results: List[TestCaseResult]
    passed: bool
    feedback: CodeFeedback
