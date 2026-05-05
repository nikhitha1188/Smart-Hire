import uuid
from typing import Dict, List
from ..schemas.pipeline import PipelineState

# In-memory store for active interview sessions
# In production, this would be represented contextually in a database mapping to a candidate ID
ACTIVE_SESSIONS: Dict[str, PipelineState] = {}

def create_session(role: str, skills: List[str], resume_score: float) -> str:
    session_id = str(uuid.uuid4())
    ACTIVE_SESSIONS[session_id] = PipelineState(
        session_id=session_id,
        role=role,
        skills=skills,
        resume_score=resume_score
    )
    return session_id

def get_session(session_id: str) -> PipelineState:
    return ACTIVE_SESSIONS.get(session_id)

def add_answer_evaluation(session_id: str, evaluation) -> bool:
    session = ACTIVE_SESSIONS.get(session_id)
    if not session: return False
    session.answers.append(evaluation)
    return True

def set_coding_result(session_id: str, coding_eval) -> bool:
    session = ACTIVE_SESSIONS.get(session_id)
    if not session: return False
    session.coding_result = coding_eval
    return True
