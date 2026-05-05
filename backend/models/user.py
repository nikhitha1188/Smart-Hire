from ..database import Base
from sqlalchemy import Column, Integer, String, Enum
import enum

class UserRole(str, enum.Enum):
    candidate = "candidate"
    recruiter = "recruiter"

class CandidateType(str, enum.Enum):
    student = "student"
    job_seeker = "job_seeker"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    email = Column(String(100), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(Enum(UserRole), default=UserRole.candidate)
    organization = Column(String(100), nullable=True) # For recruiters
    
    # New Candidate Profile Fields
    candidate_type = Column(Enum(CandidateType), nullable=True)
    target_role = Column(String(100), nullable=True)
