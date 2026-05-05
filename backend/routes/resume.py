from fastapi import APIRouter, UploadFile, File, HTTPException
from ..schemas.resume import ResumeParseResult
from ..services.pdf_parser import extract_text_from_pdf_bytes
from ..services.gemini_service import parse_resume_with_ai

router = APIRouter()

@router.post("/upload-resume", response_model=ResumeParseResult)
async def upload_resume(file: UploadFile = File(...)):
    """
    Endpoint for uploading a resume.
    1. Validates the file is a PDF.
    2. Extracts text using PyMuPDF.
    3. Calls OpenAI to generate structured output (skills, projects, etc.).
    """
    # Accept pdf only
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        # Read file bytes into memory
        content = await file.read()
        
        # Step 1: Parse PDF to extract raw text
        raw_text = extract_text_from_pdf_bytes(content)
        if not raw_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the PDF. It may be an image-based PDF.")
        
        # Step 2: Send text to OpenAI to get structured JSON
        extracted_data = parse_resume_with_ai(raw_text)
        
        # Step 3: Return validated Pydantic model
        return ResumeParseResult(**extracted_data)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
