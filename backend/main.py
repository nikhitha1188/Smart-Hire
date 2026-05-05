from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import auth, resume, interview, evaluation, coding, report, vision, pipeline, analytics
from .models.user import User
from .models.interview import InterviewSession, InterviewAnswer

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Hire AI Interview Evaluation API",
    description="Backend for the AI Interview Evaluation Platform",
    version="1.0.0"
)

# CORS Policy
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
        "http://localhost:8081",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:8081"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/")
def read_root():
    return {"status": "online", "message": "Smart Hire Core Backend running."}

# Mount modular routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(resume.router, prefix="/api/v1/resume", tags=["Resume Parsing"])
app.include_router(interview.router, prefix="/api/v1/interview", tags=["AI Interview"])
app.include_router(evaluation.router, prefix="/api/v1/evaluation", tags=["Evaluation"])
app.include_router(coding.router, prefix="/api/v1/coding", tags=["Code Evaluation"])
app.include_router(report.router, prefix="/api/v1/report", tags=["Reports"])
app.include_router(vision.router, prefix="/api/v1/vision", tags=["Vision Analysis"])
app.include_router(pipeline.router, prefix="/api/v1/pipeline", tags=["Pipeline Controller"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics & Research"])
