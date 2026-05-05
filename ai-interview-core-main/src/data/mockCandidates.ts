export type CandidateStatus = "pending" | "interviewed" | "hired" | "rejected";

export interface CandidateScore {
  technicalDepth: number;
  communication: number;
  problemSolving: number;
  confidence: number;
  codeScore: number;
  overall: number;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  appliedDate: string;
  interviewDate: string | null;
  status: CandidateStatus;
  scores: CandidateScore | null;
  resumeHighlights: string[];
  codeChallenge: {
    title: string;
    language: string;
    completionTime: string;
    testsPassed: number;
    testsTotal: number;
  } | null;
  transcript: string[];
  voiceMetrics: {
    confidence: number;
    clarity: number;
    pace: string;
  } | null;
}

export const mockCandidates: Candidate[] = [
  {
    id: "SH-4821",
    name: "Aarav Mehta",
    email: "aarav.mehta@gmail.com",
    avatar: "AM",
    role: "Senior Full-Stack Developer",
    appliedDate: "2026-03-10",
    interviewDate: "2026-03-15",
    status: "interviewed",
    scores: {
      technicalDepth: 91,
      communication: 88,
      problemSolving: 85,
      confidence: 92,
      codeScore: 94,
      overall: 90,
    },
    resumeHighlights: [
      "5 years at Google — distributed systems",
      "Led migration of monolith to microservices",
      "Open-source contributor (React, Node.js)",
      "M.S. Computer Science — Stanford",
    ],
    codeChallenge: {
      title: "Shortest Path (BFS)",
      language: "JavaScript",
      completionTime: "12 min",
      testsPassed: 6,
      testsTotal: 6,
    },
    transcript: [
      "AI: Tell me about your experience with distributed systems.",
      "Aarav: I led the migration of our monolithic architecture at Google to a microservices-based system serving 2M+ RPM…",
      "AI: How did you handle data consistency across services?",
      "Aarav: We used an event-sourcing pattern with Kafka, combined with eventual consistency guarantees…",
    ],
    voiceMetrics: { confidence: 92, clarity: 95, pace: "Optimal" },
  },
  {
    id: "SH-4822",
    name: "Priya Sharma",
    email: "priya.sharma@outlook.com",
    avatar: "PS",
    role: "ML Engineer",
    appliedDate: "2026-03-08",
    interviewDate: "2026-03-14",
    status: "interviewed",
    scores: {
      technicalDepth: 95,
      communication: 78,
      problemSolving: 92,
      confidence: 74,
      codeScore: 88,
      overall: 85,
    },
    resumeHighlights: [
      "3 years at DeepMind — NLP research",
      "Published 4 papers at NeurIPS/ICML",
      "Built production ML pipeline serving 500K predictions/day",
      "Ph.D. Machine Learning — IIT Bombay",
    ],
    codeChallenge: {
      title: "Shortest Path (BFS)",
      language: "Python",
      completionTime: "8 min",
      testsPassed: 6,
      testsTotal: 6,
    },
    transcript: [
      "AI: Describe a complex ML model you deployed to production.",
      "Priya: At DeepMind, I built a transformer-based NER model for healthcare… it required careful handling of domain-specific terminology…",
      "AI: What challenges did you face with model drift?",
      "Priya: We implemented continuous monitoring with statistical tests on feature distributions…",
    ],
    voiceMetrics: { confidence: 74, clarity: 88, pace: "Slightly fast" },
  },
  {
    id: "SH-4823",
    name: "Marcus Johnson",
    email: "marcus.j@proton.me",
    avatar: "MJ",
    role: "Backend Engineer",
    appliedDate: "2026-03-12",
    interviewDate: "2026-03-17",
    status: "interviewed",
    scores: {
      technicalDepth: 72,
      communication: 91,
      problemSolving: 68,
      confidence: 85,
      codeScore: 71,
      overall: 77,
    },
    resumeHighlights: [
      "2 years at Stripe — payments API",
      "Built real-time fraud detection pipeline",
      "AWS Solutions Architect certified",
      "B.S. Computer Science — MIT",
    ],
    codeChallenge: {
      title: "Shortest Path (BFS)",
      language: "Java",
      completionTime: "18 min",
      testsPassed: 5,
      testsTotal: 6,
    },
    transcript: [
      "AI: How would you design a real-time collaborative editing system?",
      "Marcus: I'd use CRDTs for conflict-free merging, with WebSocket connections for real-time sync…",
      "AI: How would you handle offline mode?",
      "Marcus: Local-first architecture with operation queuing… though I'm less familiar with the specifics of CRDT implementations.",
    ],
    voiceMetrics: { confidence: 85, clarity: 91, pace: "Optimal" },
  },
  {
    id: "SH-4824",
    name: "Elena Rodriguez",
    email: "elena.rod@yahoo.com",
    avatar: "ER",
    role: "Frontend Developer",
    appliedDate: "2026-03-05",
    interviewDate: "2026-03-11",
    status: "hired",
    scores: {
      technicalDepth: 88,
      communication: 94,
      problemSolving: 90,
      confidence: 96,
      codeScore: 92,
      overall: 92,
    },
    resumeHighlights: [
      "4 years at Meta — React core team",
      "Created React performance profiling tool used by 10K+ devs",
      "Speaker at React Conf 2025",
      "B.S. Software Engineering — UC Berkeley",
    ],
    codeChallenge: {
      title: "Shortest Path (BFS)",
      language: "TypeScript",
      completionTime: "10 min",
      testsPassed: 6,
      testsTotal: 6,
    },
    transcript: [
      "AI: How do you approach performance optimization in React applications?",
      "Elena: I start with profiling using React DevTools, then look at render cascades. My go-to optimizations are memoization, virtualized lists, and code splitting…",
      "AI: Can you walk me through a specific performance win?",
      "Elena: At Meta, I reduced the initial bundle size of Messenger by 40% through lazy loading and tree-shaking…",
    ],
    voiceMetrics: { confidence: 96, clarity: 97, pace: "Optimal" },
  },
  {
    id: "SH-4825",
    name: "Raj Patel",
    email: "raj.patel@techcorp.io",
    avatar: "RP",
    role: "DevOps Engineer",
    appliedDate: "2026-03-14",
    interviewDate: null,
    status: "pending",
    scores: null,
    resumeHighlights: [
      "3 years at Netflix — SRE team",
      "Managed Kubernetes clusters (500+ nodes)",
      "Reduced deployment time by 70% with CI/CD automation",
      "CKA & CKS certified",
    ],
    codeChallenge: null,
    transcript: [],
    voiceMetrics: null,
  },
  {
    id: "SH-4826",
    name: "Sophie Chen",
    email: "sophie.chen@mail.com",
    avatar: "SC",
    role: "Data Engineer",
    appliedDate: "2026-03-11",
    interviewDate: "2026-03-16",
    status: "rejected",
    scores: {
      technicalDepth: 55,
      communication: 62,
      problemSolving: 48,
      confidence: 58,
      codeScore: 42,
      overall: 53,
    },
    resumeHighlights: [
      "1 year at startup — ETL pipelines",
      "Experience with Spark and Airflow",
      "B.S. Data Science — NYU",
    ],
    codeChallenge: {
      title: "Shortest Path (BFS)",
      language: "Python",
      completionTime: "25 min (timed out)",
      testsPassed: 3,
      testsTotal: 6,
    },
    transcript: [
      "AI: How would you design an ETL pipeline for processing terabytes of data?",
      "Sophie: I'd use Spark for distributed processing… um… and maybe Airflow for orchestration…",
      "AI: How would you handle schema evolution?",
      "Sophie: I'm not entirely sure… maybe versioning the schemas?",
    ],
    voiceMetrics: { confidence: 58, clarity: 65, pace: "Slow" },
  },
];

// In-memory state management for candidate status changes
let candidateState = [...mockCandidates];

export const getCandidates = (): Candidate[] => candidateState;

export const getCandidateById = (id: string): Candidate | undefined =>
  candidateState.find((c) => c.id === id);

export const updateCandidateStatus = (id: string, status: CandidateStatus): void => {
  candidateState = candidateState.map((c) =>
    c.id === id ? { ...c, status } : c
  );
};

export const resetCandidates = (): void => {
  candidateState = [...mockCandidates];
};
