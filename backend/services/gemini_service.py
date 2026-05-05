import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Explicitly locate the .env file in the backend directory instead of relying on the uvicorn CWD
env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(dotenv_path=env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Using gemini-flash-latest as the actual valid SDK alias 
def get_model(system_instruction: str = None):
    return genai.GenerativeModel(
        model_name="gemini-flash-latest",
        system_instruction=system_instruction
    )

def extract_json(content: str) -> str:
    """Strips markdown code blocks from the LLM response to ensure pure JSON serialization."""
    text = content.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()

def parse_resume_with_ai(resume_text: str) -> dict:
    prompt = f"""
    Extract the following information from the resume text strictly as a JSON object:
    - "skills": A list of relevant technical and soft skills.
    - "projects": A list of notable projects (with a brief description).
    - "experience_level": "Junior", "Mid", or "Senior".
    - "suggested_role": The most fitting job title (e.g., "Frontend Developer", "Data Scientist").
    
    Resume Text:
    {resume_text}
    """
    try:
        model = get_model(system_instruction="You are an expert HR assistant designed to output strict JSON.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error parsing resume via Gemini: {e}")
        return {"skills": [], "projects": [], "experience_level": "Unknown", "suggested_role": "Unknown"}

def generate_coding_challenge(role: str, language: str, difficulty: str) -> dict:
    prompt = f"""
    Create a coding challenge tailored for a {role} position in {language} language at {difficulty} difficulty.
    Provide the response strictly as a JSON object matching this schema:
    - "question": A detailed string explaining the problem, context, and expected output format.
    - "initial_code": An empty function signature or purely structural boilerplate for the candidate in {language}. DO NOT include any solution logic or body inside the function, just the definition parameters.
    - "test_cases": A JSON array of exactly 3 objects.
        Each test case object MUST have:
        - "input": A string representation of the standard input. E.g "2 3" or "[1,2,3]\\n4"
        - "expected_output": A string representation of the expected standard output. E.g "5"
    """
    try:
        model = get_model(system_instruction="You are an expert technical interviewer outputting strict JSON arrays and compiling Judge0 test suites.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error generating coding challenge via Gemini: {e}")
        return {}

def generate_interview_questions(role: str, skills: list, difficulty: str) -> list:
    skills_str = ", ".join(skills)
    prompt = f"""
    Generate exactly 5 interview questions for a {role} position.
    Candidate's skills: {skills_str}.
    Difficulty level: {difficulty}.
    
    Ensure questions do not repeat and cover both conceptual and practical scenarios.
    Output the questions strictly as a JSON array of objects, where each object has:
    - "question": The text of the question.
    - "difficulty": "Easy", "Medium", or "Hard".
    """
    try:
        model = get_model(system_instruction="You are an expert technical interviewer outputting strict JSON arrays.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error generating Gemini questions: {e}")
        return []

def evaluate_candidate_answer(question: str, answer: str) -> dict:
    prompt = f"""
    Question: {question}
    Candidate's Answer: {answer}
    
    Evaluate the answer assuming you are an expert technical interviewer and provide the following metrics strictly as a JSON object:
    - "technical_score": An integer between 0 and 100 representing technical accuracy.
    - "clarity_score": An integer between 0 and 100 representing how clearly the answer was explained.
    - "depth_score": An integer between 0 and 100 representing the depth of knowledge shown.
    - "final_score": An integer between 0 and 100 representing the overall quality of the answer.
    - "strength": A single string concisely describing the strongest point of the answer.
    - "weakness": A single string concisely describing the weakest point or missing information.
    """
    try:
        model = get_model(system_instruction="You are an expert interviewer outputting strict JSON matching the schema.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error evaluating AI answer: {e}")
        return {"technical_score": 0, "clarity_score": 0, "depth_score": 0, "final_score": 0, "strength": "Error evaluating answer.", "weakness": "Error evaluating answer."}

def transcribe_audio_bytes(filename: str, file_bytes: bytes) -> str:
    # Gemini 1.5 natively supports audio file chunk prompt injection
    try:
        mime_type = "audio/mp3"
        if filename.endswith(".wav"): 
            mime_type = "audio/wav"
        elif filename.endswith(".ogg"): 
            mime_type = "audio/ogg"
            
        prompt = "Transcribe the following audio exactly without adding conversational filler or commentary."
        model = get_model()
        
        response = model.generate_content([
            prompt,
            {"mime_type": mime_type, "data": file_bytes}
        ])
        return response.text
    except Exception as e:
        print(f"Error transcribing audio via Gemini: {e}")
        return ""

def simulate_code_execution(code: str, language: str, test_cases: list) -> dict:
    prompt = f"""
    Act as a strict code compiler and evaluator for the {language} programming language.
    Evaluate the following code against the provided test cases.

    Code:
    ```
    {code}
    ```

    Test cases:
    {json.dumps(test_cases, indent=2)}

    If the code contains compilation errors or syntax errors, figure out the traceback text.
    If the code runs but output doesn't match the expected output, mark the test as failed.
    If it passes, mark it as true.
    For feedback:
    - Quality and Efficiency: Evaluate time complexity and correctness out of 100.
    - If there are wrong outputs or runtime errors, focus your "suggestions" entirely on specific hints to help the candidate solve the problem without giving them the direct answer.
    - If the code is correct, encourage the user warmly, detail the Big O Time and Space complexity, and mention specific refactoring/optimisation improvements.

    Return the result STRICTLY as this defined JSON schema:
    {{
      "results": [
        {{ "input": "...", "expected_output": "...", "actual_output": "...", "passed": true/false, "status": "Accepted or Error String" }}
      ],
      "passed": true/false,
      "feedback": {{
        "quality_score": number,
        "efficiency_score": number,
        "suggestions": "detailed feedback string"
      }}
    }}
    """
    try:
        model = get_model(system_instruction="You are a strict code execution engine and technical mentor outputting pure JSON matching the schema.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error evaluating code via Gemini Simulator: {e}")
        return {
            "results": [],
            "passed": False,
            "feedback": {
                "quality_score": 0,
                "efficiency_score": 0,
                "suggestions": "Error generating compiler simulation results."
            }
        }

def generate_hiring_decision(scores: dict) -> dict:
    weighted_score = (
        scores.get("technical_score", 0) * 0.30 +
        scores.get("coding_score", 0) * 0.30 +
        scores.get("communication_score", 0) * 0.20 +
        scores.get("resume_score", 0) * 0.10 +
        scores.get("confidence_score", 0) * 0.10
    )
    
    prompt = f"""
    Candidate Scores (0-100):
    - Resume match: {scores.get('resume_score')}
    - Technical depth: {scores.get('technical_score')}
    - Coding ability: {scores.get('coding_score')}
    - Communication: {scores.get('communication_score')}
    - Confidence: {scores.get('confidence_score')}
    
    Calculated Weighted Overall Score: {weighted_score:.2f} / 100
    
    Based on these metrics, provide a final decision strictly as a JSON object:
    - "final_decision": Strictly "Hire" or "Reject".
    - "confidence_level": "High", "Medium", or "Low".
    - "reason": A 2-3 sentence justification explaining why this decision was made.
    """
    try:
        model = get_model(system_instruction="You are an expert AI recruiting director making a final hiring decision for a tech role. Output strict JSON matching the schema.")
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        return json.loads(extract_json(response.text))
    except Exception as e:
        print(f"Error generating hiring decision: {e}")
        return {"final_decision": "Reject", "confidence_level": "Low", "reason": "Error generating AI decision."}
