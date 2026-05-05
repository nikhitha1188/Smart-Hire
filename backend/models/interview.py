from ..database import Base
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship

class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    status = Column(String(50), default="setup") # setup, in_progress, completed
    is_mock = Column(Boolean, default=False)
    difficulty = Column(String(50), default="Medium")
    mode = Column(String(50), default="Text") # Text or Voice
    role_applied_for = Column(String(100), nullable=True)
    
    resume_data = Column(JSON, nullable=True)
    questions = Column(JSON, nullable=True)
    coding_challenge = Column(JSON, nullable=True)
    
    # Results
    overall_score = Column(Float, nullable=True)
    technical_score = Column(Float, nullable=True)
    communication_score = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=True)
    coding_score = Column(Float, nullable=True)
    feedback_report = Column(JSON, nullable=True)
    
    # Human benchmarking / analytics fields
    human_score_overall = Column(Float, nullable=True)
    evaluation_status = Column(String(50), default="Pending")
    
    answers = relationship("InterviewAnswer", back_populates="session", cascade="all, delete-orphan")

class InterviewAnswer(Base):
    __tablename__ = "interview_answers"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"))
    
    question_text = Column(String(1000))
    candidate_answer = Column(String(5000))
    
    technical_score = Column(Float, nullable=True)
    clarity_score = Column(Float, nullable=True)
    feedback = Column(String(2000), nullable=True)

    session = relationship("InterviewSession", back_populates="answers")
