from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from ..schemas.evaluation import AnswerEvaluationRequest, AnswerEvaluationResponse, VoiceAnswerResponse
from ..services.gemini_service import evaluate_candidate_answer, transcribe_audio_bytes

router = APIRouter()

@router.post("/evaluate-answer", response_model=AnswerEvaluationResponse)
def evaluate_answer(request: AnswerEvaluationRequest):
    """
    Evaluates a candidate's answer to an interview question using OpenAI.
    Returns structured JSON with technical, clarity, depth, and final scores, along with strengths and weaknesses.
    """
    if not request.question.strip() or not request.answer.strip():
        raise HTTPException(status_code=400, detail="Question and answer must be provided.")
        
    try:
        evaluation = evaluate_candidate_answer(request.question, request.answer)
        if not evaluation:
            raise HTTPException(status_code=500, detail="Failed to evaluate the answer.")
            
        return AnswerEvaluationResponse(**evaluation)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/voice-answer", response_model=VoiceAnswerResponse)
async def process_voice_answer(
    question: str = Form(...),
    audio: UploadFile = File(...)
):
    """
    Accepts an audio file and a question, transcribes the audio using Whisper, 
    evaluates the transcript, and returns both the transcript and evaluation.
    """
    if not audio.content_type or not audio.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="Must be an audio file.")
        
    try:
        file_bytes = await audio.read()
        
        # 1. Transcribe audio
        transcript = transcribe_audio_bytes(audio.filename, file_bytes)
        if not transcript.strip():
            raise HTTPException(status_code=400, detail="Failed to transcribe audio or audio was empty.")
            
        # 2. Evaluate transcript
        evaluation = evaluate_candidate_answer(question, transcript)
        if not evaluation:
            raise HTTPException(status_code=500, detail="Failed to evaluate the transcribed answer.")
            
        # 3. Return Combined payload
        return VoiceAnswerResponse(
            transcript=transcript,
            evaluation=AnswerEvaluationResponse(**evaluation)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

