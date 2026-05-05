import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import HudFrame from "@/components/HudFrame";
import Waveform from "@/components/Waveform";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";
import { CandidateStatus, Candidate } from "@/data/mockCandidates";
import {
  ArrowLeft,
  Code2,
  MessageSquare,
  Brain,
  Eye,
  Mic,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  LogOut,
  ShieldCheck,
  Zap,
} from "lucide-react";

const CandidateDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const [candidate, setCandidate] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState<CandidateStatus>("pending");
  const [showConfirm, setShowConfirm] = useState<"hire" | "reject" | null>(null);

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        const numId = id?.replace('C-', '') || '0';
        const response = await api.get(`/report/candidate/${parseInt(numId, 10)}`);
        setCandidate(response.data);
        setStatus(response.data.status);
      } catch (err) {
        console.error("Failed to fetch candidate:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchCandidate();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <GlassPanel className="p-8 text-center">
          <p className="font-display text-muted-foreground">Loading candidate profile...</p>
        </GlassPanel>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <GlassPanel className="p-8 text-center">
          <p className="font-display text-foreground">Candidate not found</p>
          <GlowButton variant="cyan" onClick={() => navigate("/recruiter/dashboard")} className="mt-4">
            Back to Dashboard
          </GlowButton>
        </GlassPanel>
      </div>
    );
  }

  const handleAction = async (action: "hire" | "reject") => {
    const newStatus = action === "hire" ? "hired" : "rejected";
    // Usually do await api.post(`/report/candidate/${id}/status`, { status: newStatus });
    setStatus(newStatus);
    setShowConfirm(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const scoreItems = candidate.scores
    ? [
        { label: "Technical Depth", value: candidate.scores.technicalDepth, icon: Code2 },
        { label: "Communication", value: candidate.scores.communication, icon: MessageSquare },
        { label: "Problem Solving", value: candidate.scores.problemSolving, icon: Brain },
        { label: "Confidence", value: candidate.scores.confidence, icon: Eye },
      ]
    : [];

  const getScoreColor = (v: number) =>
    v >= 80 ? "text-primary" : v >= 60 ? "text-yellow-400" : "text-destructive";
  const getBarColor = (v: number) =>
    v >= 80 ? "bg-primary" : v >= 60 ? "bg-yellow-400" : "bg-destructive";

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(268_100%_50%/0.04)_0%,_transparent_50%)]" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-6 md:px-8 py-4 glass-panel rounded-none border-x-0 border-t-0"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/recruiter/dashboard")}
              className="flex items-center gap-2 text-secondary hover:text-secondary/80 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="font-display text-xs tracking-[0.2em]">DASHBOARD</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-body text-muted-foreground">{user?.organization?.toUpperCase()}</span>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md border border-destructive/30 text-destructive/60 hover:text-destructive hover:border-destructive/60 transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </motion.div>

        <div className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full space-y-5">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-secondary/10 border-2 border-secondary/40 flex items-center justify-center shadow-[0_0_20px_hsl(268_100%_50%/0.2)]">
                <span className="font-display text-lg text-secondary">{candidate.avatar}</span>
              </div>
              <div>
                <h1 className="font-display text-xl text-foreground tracking-wider">{candidate.name}</h1>
                <p className="text-[11px] font-body text-muted-foreground mt-0.5">
                  {candidate.role} • {candidate.id} • {candidate.email}
                </p>
              </div>
            </div>

            {/* Status + Actions */}
            <div className="flex items-center gap-3">
              {status === "interviewed" && (
                <>
                  <GlowButton variant="cyan" onClick={() => setShowConfirm("hire")} className="text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Hire
                  </GlowButton>
                  <GlowButton variant="pink" onClick={() => setShowConfirm("reject")} className="text-xs flex items-center gap-2">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </GlowButton>
                </>
              )}
              <span
                className={`px-3 py-1.5 rounded font-display text-[10px] tracking-widest uppercase border ${
                  status === "hired"
                    ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/30 shadow-[0_0_20px_hsl(155_80%_45%/0.2)]"
                    : status === "rejected"
                    ? "text-destructive bg-destructive/10 border-destructive/30 shadow-[0_0_20px_hsl(340_100%_50%/0.2)]"
                    : status === "interviewed"
                    ? "text-primary bg-primary/10 border-primary/30"
                    : "text-yellow-400 bg-yellow-400/10 border-yellow-400/30"
                }`}
              >
                {status.toUpperCase()}
              </span>
            </div>
          </motion.div>

          {/* Confirmation dialog */}
          <AnimatePresence>
            {showConfirm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <GlassPanel
                  glow={showConfirm === "hire" ? "cyan" : "pink"}
                  className="p-5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {showConfirm === "hire" ? (
                      <ShieldCheck className="w-5 h-5 text-primary" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    <span className="font-display text-sm text-foreground tracking-wider">
                      {showConfirm === "hire"
                        ? `Confirm HIRE for ${candidate.name}?`
                        : `Confirm REJECT for ${candidate.name}?`}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <GlowButton
                      variant={showConfirm === "hire" ? "cyan" : "pink"}
                      onClick={() => handleAction(showConfirm)}
                      className="text-[10px] py-2 px-4"
                    >
                      Confirm
                    </GlowButton>
                    <GlowButton variant="purple" onClick={() => setShowConfirm(null)} className="text-[10px] py-2 px-4">
                      Cancel
                    </GlowButton>
                  </div>
                </GlassPanel>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left column — Scores */}
            <div className="space-y-4">
              {/* Overall score */}
              {candidate.scores && (
                <GlassPanel glow="purple" className="p-5" delay={0.1}>
                  <span className="font-display text-[10px] text-secondary/70 tracking-widest">OVERALL SCORE</span>
                  <div className="flex items-center justify-center mt-4">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(215 30% 18%)" strokeWidth="4" />
                        <motion.circle
                          cx="60" cy="60" r="52" fill="none"
                          stroke={candidate.scores.overall >= 75 ? "hsl(185 100% 50%)" : "hsl(340 100% 50%)"}
                          strokeWidth="4" strokeLinecap="round"
                          strokeDasharray={327}
                          initial={{ strokeDashoffset: 327 }}
                          animate={{ strokeDashoffset: 327 - (327 * candidate.scores.overall / 100) }}
                          transition={{ duration: 2, ease: "easeOut" }}
                          transform="rotate(-90 60 60)"
                        />
                      </svg>
                      <span className={`font-display text-2xl ${getScoreColor(candidate.scores.overall)}`}>
                        {candidate.scores.overall}
                      </span>
                    </div>
                  </div>
                </GlassPanel>
              )}

              {/* Category scores */}
              {candidate.scores && (
                <GlassPanel glow="cyan" className="p-5" delay={0.2}>
                  <span className="font-display text-[10px] text-primary/70 tracking-widest">PERFORMANCE BREAKDOWN</span>
                  <div className="mt-4 space-y-3">
                    {scoreItems.map((s) => (
                      <div key={s.label}>
                        <div className="flex items-center justify-between text-[10px] font-body mb-1">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <s.icon className="w-3 h-3" />
                            <span>{s.label}</span>
                          </div>
                          <span className={getScoreColor(s.value)}>{s.value}%</span>
                        </div>
                        <div className="h-1 bg-muted rounded-full">
                          <motion.div
                            className={`h-full rounded-full ${getBarColor(s.value)}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${s.value}%` }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassPanel>
              )}

              {/* Voice metrics */}
              {candidate.voiceMetrics && (
                <GlassPanel className="p-5" delay={0.3}>
                  <span className="font-display text-[10px] text-muted-foreground tracking-widest">VOICE ANALYSIS</span>
                  <div className="mt-3">
                    <Waveform active={false} color="cyan" bars={16} />
                  </div>
                  <div className="mt-3 space-y-2 text-[10px] font-body">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Confidence</span>
                      <span className={getScoreColor(candidate.voiceMetrics.confidence)}>
                        {candidate.voiceMetrics.confidence}%
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Clarity</span>
                      <span className={getScoreColor(candidate.voiceMetrics.clarity)}>
                        {candidate.voiceMetrics.clarity}%
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Pace</span>
                      <span className="text-foreground">{candidate.voiceMetrics.pace}</span>
                    </div>
                  </div>
                </GlassPanel>
              )}
            </div>

            {/* Middle + Right columns — Details */}
            <div className="lg:col-span-2 space-y-4">
              {/* Resume highlights */}
              <GlassPanel className="p-5" delay={0.15}>
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-4 h-4 text-secondary" />
                  <span className="font-display text-[10px] text-secondary/70 tracking-widest">RESUME HIGHLIGHTS</span>
                </div>
                <div className="space-y-2">
                  {candidate.resumeHighlights.map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="flex items-start gap-2 text-sm font-body text-foreground/80"
                    >
                      <Zap className="w-3 h-3 text-secondary mt-1 flex-shrink-0" />
                      <span>{h}</span>
                    </motion.div>
                  ))}
                </div>
              </GlassPanel>

              {/* Code challenge */}
              {candidate.codeChallenge && (
                <GlassPanel glow="cyan" className="p-5" delay={0.2}>
                  <div className="flex items-center gap-2 mb-4">
                    <Code2 className="w-4 h-4 text-primary" />
                    <span className="font-display text-[10px] text-primary/70 tracking-widest">CODE CHALLENGE</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <HudFrame label="Challenge" className="!p-3">
                      <span className="text-xs font-body text-foreground">{candidate.codeChallenge.title}</span>
                    </HudFrame>
                    <HudFrame label="Language" className="!p-3">
                      <span className="text-xs font-body text-primary">{candidate.codeChallenge.language}</span>
                    </HudFrame>
                    <HudFrame label="Time" className="!p-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs font-body text-foreground">{candidate.codeChallenge.completionTime}</span>
                      </div>
                    </HudFrame>
                    <HudFrame label="Tests" className="!p-3">
                      <span className={`text-xs font-body ${
                        candidate.codeChallenge.testsPassed === candidate.codeChallenge.testsTotal
                          ? "text-primary"
                          : "text-yellow-400"
                      }`}>
                        {candidate.codeChallenge.testsPassed}/{candidate.codeChallenge.testsTotal} passed
                      </span>
                    </HudFrame>
                  </div>
                  {candidate.scores && (
                    <div className="mt-4">
                      <div className="flex justify-between text-[10px] font-body text-muted-foreground mb-1">
                        <span>Code Score</span>
                        <span className={getScoreColor(candidate.scores.codeScore)}>{candidate.scores.codeScore}/100</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full">
                        <motion.div
                          className={`h-full rounded-full ${getBarColor(candidate.scores.codeScore)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${candidate.scores.codeScore}%` }}
                          transition={{ duration: 1.5, delay: 0.8 }}
                        />
                      </div>
                    </div>
                  )}
                </GlassPanel>
              )}

              {/* Transcript */}
              {candidate.transcript.length > 0 && (
                <GlassPanel className="p-5" delay={0.25}>
                  <div className="flex items-center gap-2 mb-4">
                    <Mic className="w-4 h-4 text-muted-foreground" />
                    <span className="font-display text-[10px] text-muted-foreground tracking-widest">INTERVIEW TRANSCRIPT</span>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {candidate.transcript.map((line, i) => {
                      const isAI = line.startsWith("AI:");
                      return (
                        <motion.p
                          key={i}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 + i * 0.15 }}
                          className="text-xs font-body text-foreground/80 leading-relaxed"
                        >
                          <span className={isAI ? "text-primary font-semibold" : "text-secondary font-semibold"}>
                            {isAI ? "AI: " : `${candidate.name.split(" ")[0]}: `}
                          </span>
                          {line.replace(/^(AI|[^:]+): /, "")}
                        </motion.p>
                      );
                    })}
                  </div>
                </GlassPanel>
              )}

              {/* No data state */}
              {!candidate.scores && (
                <GlassPanel className="p-8 text-center" delay={0.2}>
                  <Clock className="w-8 h-8 text-yellow-400/50 mx-auto mb-3" />
                  <p className="font-display text-sm text-foreground tracking-wider">Interview Pending</p>
                  <p className="text-[10px] font-body text-muted-foreground mt-2">
                    This candidate has not completed their interview yet. Performance data will appear here once the session is complete.
                  </p>
                </GlassPanel>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;
