import axios from "axios";

// Environment variable fallback to local FastAPI server
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to all requests if authenticated
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("smarthire_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * AUTHENTICATION
 */
export const login = async (email: string, password: string) => {
  const response = await apiClient.post("/auth/login", { email, password });
  // Store token locally on success
  if (response.data.access_token) {
    localStorage.setItem("smarthire_token", response.data.access_token);
  }
  return response.data;
};

/**
 * INTERVIEW PIPELINE
 */

// 1. Upload Resume (Pipeline Start)
export const uploadResume = async (file: File) => {
  const formData = new FormData();
  formData.append("resume", file);
  
  const response = await apiClient.post("/pipeline/start", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data; 
  // Returns: { session_id, suggested_role, skills_detected, questions }
};

// 2. Generate Questions (Standalone override if needed outside the pipeline)
export const generateQuestions = async (role: string, skills: string[], difficulty: string = "Medium") => {
  const response = await apiClient.post("/interview/generate-questions", {
    role,
    skills,
    difficulty,
  });
  return response.data;
  // Returns: [{ question, difficulty }]
};

// 3. Evaluate Answer (Pipeline Context)
export const evaluateAnswer = async (sessionId: string, question: string, answer: string) => {
  const response = await apiClient.post(`/interview/${sessionId}/answer`, {
    question,
    answer,
  });
  return response.data;
  // Returns: { technical_score, clarity_score, depth_score, final_score, strength, weakness }
};

// 4. Submit Code (Pipeline Context)
export const submitCode = async (sessionId: string, code: string, language: string, testCases: any[]) => {
  const response = await apiClient.post(`/interview/${sessionId}/code`, {
    code,
    language: language,
    test_cases: testCases,
  });
  return response.data;
  // Returns: { results: [], passed: boolean, feedback: {} }
};

// 5 & 6. Finalize Interview & Get Final Report
export const getFinalReport = async (sessionId: string) => {
  const response = await apiClient.post(`/interview/${sessionId}/finalize`);
  return response.data;
  // Returns: { resume_score, avg_technical_score, coding_quality_score, final_decision: { final_decision, confidence_level, reason } }
};

export const deleteInterview = async (sessionId: string | number) => {
  const response = await apiClient.delete(`/interview/${sessionId}`);
  return response.data;
};

/**
 * STANDALONE PRACTICE LAB & RESUME SCANNER
 */
export const generatePracticeChallenge = async (role: string, language: string, difficulty: string) => {
  const response = await apiClient.post("/coding/generate", { role, language, difficulty });
  return response.data;
};

export const runStandaloneCode = async (code: string, language: string, testCases: any[]) => {
  const response = await apiClient.post("/coding/run-code", {
    code,
    language: language,
    test_cases: testCases,
  });
  return response.data;
};

// Re-using pipeline/start for dedicated scanning
export const scanResumeStandalone = async (file: File) => {
  const formData = new FormData();
  formData.append("resume", file);
  
  const response = await apiClient.post("/pipeline/start", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export default apiClient;
