from fastapi import APIRouter, UploadFile, File, HTTPException
from ..schemas.vision import VisionAnalysisResult
from ..services.vision_service import analyze_frame

router = APIRouter()

@router.post("/analyze-frame", response_model=VisionAnalysisResult)
async def analyze_camera_frame(frame: UploadFile = File(...)):
    """
    Accepts an image frame (e.g., from a candidate's webcam), 
    detects face presence and eye contact, and returns heuristic confidence and attention scores.
    """
    if not frame.content_type or not frame.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Must be an image file.")
        
    try:
        file_bytes = await frame.read()
        
        analysis = analyze_frame(file_bytes)
        return VisionAnalysisResult(**analysis)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
