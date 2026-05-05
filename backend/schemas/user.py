from pydantic import BaseModel, EmailStr
from typing import Optional
from ..models.user import UserRole, CandidateType

# Shared properties
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole
    organization: Optional[str] = None
    candidate_type: Optional[CandidateType] = None
    target_role: Optional[str] = None

# Properties to receive on user creation
class UserCreate(UserBase):
    password: str

# Properties to receive on login
class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Properties to return to client
class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

# Token schema
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
