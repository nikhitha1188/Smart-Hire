import os
import requests
import base64

JUDGE0_API_URL = os.getenv("JUDGE0_API_URL", "http://localhost:2358") # Default to local Judge0 instance
JUDGE0_API_KEY = os.getenv("JUDGE0_API_KEY", "")

def run_test_cases(code: str, language_id: int, test_cases: list) -> list:
    """
    Submits code to Judge0 for execution against a list of test cases.
    Returns a list of dicts describing whether each test case passed/failed.
    """
    headers = {"Content-Type": "application/json"}
    if JUDGE0_API_KEY:
        headers["X-RapidAPI-Key"] = JUDGE0_API_KEY
        
    results = []
    
    # Submit synchronously per test case for simplicity in logic
    for tc in test_cases:
        payload = {
            "source_code": base64.b64encode(code.encode()).decode(),
            "language_id": language_id,
            "stdin": base64.b64encode(tc.input.encode()).decode() if tc.input else None,
            "expected_output": base64.b64encode(tc.expected_output.encode()).decode() if tc.expected_output else None,
            "base64_encoded": True,
            "wait": True
        }
        
        try:
            response = requests.post(f"{JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true", json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
            
            # Decode actual output from Judge0 API standard payload
            stdout = base64.b64decode(data.get("stdout") or b"").decode()
            stderr = base64.b64decode(data.get("stderr") or b"").decode()
            compile_output = base64.b64decode(data.get("compile_output") or b"").decode()
            
            # Status ID 3 = Accepted
            actual_output = stdout.strip() if stdout else (stderr or compile_output).strip()
            passed = data.get("status", {}).get("id") == 3
            status_desc = data.get("status", {}).get("description", "Unknown")
            
            results.append({
                "input": tc.input,
                "expected_output": tc.expected_output,
                "actual_output": actual_output,
                "passed": passed,
                "status": status_desc
            })
            
        except Exception as e:
            print(f"Error calling Judge0 API: {e}")
            results.append({
                "input": tc.input,
                "expected_output": tc.expected_output,
                "actual_output": f"API Error: {e}",
                "passed": False,
                "status": "Internal Error"
            })
            
    return results
