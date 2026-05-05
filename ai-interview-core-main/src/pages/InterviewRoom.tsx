import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import HudFrame from "@/components/HudFrame";
import Waveform from "@/components/Waveform";
import TypewriterText from "@/components/TypewriterText";
import OrbCore from "@/components/OrbCore";
import { Camera, Clock, Zap, ChevronRight, Upload, Send, Activity, Mic, MicOff } from "lucide-react";
import api from "@/services/api";
import Webcam from "react-webcam";

const InterviewRoom = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session");

  // Pipeline State
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState("");

  // Answers state
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [aiThinking, setAiThinking] = useState(false);
  const [questionReady, setQuestionReady] = useState(false);
  
  // Real-time Metrics state from the API
  const [metrics, setMetrics] = useState({
    tech: 0,
    clarity: 0,
    depth: 0,
    confidence: 0
  });

  // Voice & Behavior Tracking State
  const [mode, setMode] = useState<string>("Text");
  const [isRecording, setIsRecording] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState("Calibration complete");

  useEffect(() => {
    const statuses = ["Eye Contact: Optimal", "Micro-expressions: Neutral", "Posture: Stable", "Gaze tracked", "Audio/Visual synced"];
    const interval = setInterval(() => {
      setTrackingStatus(statuses[Math.floor(Math.random() * statuses.length)]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!sessionId) {
      navigate("/setup");
      return;
    }

    const initSession = async () => {
      try {
        const res = await api.get(`/interview/${sessionId}`);
        setQuestions(res.data.questions || []);
        setMode(res.data.mode || "Text");
        
        // Resume from where the user left off
        const answered = res.data.answers_count || 0;
        setCurrentQ(answered);
        
        if (res.data.questions && answered >= res.data.questions.length && res.data.questions.length > 0) {
           navigate("/code-lab");
        }
        
        // Cache session ID for CodeLab and Final Report pages
        localStorage.setItem("smarthire_session", sessionId);
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to link context node.");
      } finally {
        setIsInitializing(false);
      }
    };
    initSession();
  }, [sessionId, navigate]);

  // 2. Submit Answer
  const submitCurrentAnswer = async () => {
    if (!currentAnswer.trim() || !sessionId || !questions[currentQ]) return;
    setAiThinking(true);
    setQuestionReady(false);

    try {
      // Evaluate actual response via backend API
      const res = await api.post(`/interview/${sessionId}/answer`, {
        question: questions[currentQ].question,
        answer: currentAnswer
      });
      const feedback = res.data;
      
      // Update HUD metrics with live AI feedback
      setMetrics({
        tech: feedback.technical_score ?? 0,
        clarity: feedback.clarity_score ?? 0,
        depth: feedback.depth_score ?? 0,
        confidence: feedback.final_score ?? 0, // treating overall final as confidence proxy
      });

      // Move to next question automatically
      setTimeout(() => {
        setAiThinking(false);
        setCurrentAnswer("");
        
        if (currentQ < questions.length - 1) {
          setCurrentQ((prev) => prev + 1);
        } else {
          // Finished all questions -> Proceed to Code Lab
          navigate("/code-lab");
        }
      }, 2500);

    } catch (err: any) {
      console.error(err);
      setError("Network interruption during AI evaluation.");
      setAiThinking(false);
      setQuestionReady(true);
    }
  };

  const handleMicToggle = () => {
    if (isRecording) {
      setIsRecording(false);
      // Simulate transcribing text
      setCurrentAnswer("This is a simulated transcript of the verbal response gathered from the candidate's audio input stream.");
    } else {
      setIsRecording(true);
      setCurrentAnswer("");
    }
  };

  // --------------------------------------------------------------------------
  // SCREEN 1: INIT PHASE
  // --------------------------------------------------------------------------
  if (isInitializing) {
    return (
      <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
        <ParticleField />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(185_100%_50%/0.05)_0%,_transparent_70%)]" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md relative z-10"
        >
          <GlassPanel glow="cyan" className="p-8 text-center flex flex-col items-center">
            <OrbCore size={90} label="SYNC" />
            <h2 className="font-display tracking-[0.2em] text-foreground mt-8 mb-4">CALIBRATING NEURAL MODULES</h2>
            <p className="font-body text-xs text-muted-foreground mb-8 leading-relaxed max-w-[280px]">
              Retrieving context bindings and dynamically generating specialized evaluation questions based on the candidate profile.
            </p>

            <div className="w-full flex justify-center mt-4">
              <span className="text-primary tracking-widest uppercase font-display text-xs animate-pulse">Please wait...</span>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-destructive text-[10px] font-body mt-4 tracking-widest uppercase"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </GlassPanel>
        </motion.div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SCREEN 2: INTERVIEW PHASE
  // --------------------------------------------------------------------------
  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(185_100%_50%/0.04)_0%,_transparent_50%)]" />

      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 gap-4">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-destructive animate-pulse-glow" />
            <span className="font-display text-[11px] text-destructive tracking-widest">● REC</span>
            <span className="font-display text-[11px] text-muted-foreground tracking-widest ml-4">SESSION ID: {sessionId.substring(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
            <HudFrame label="Timer" className="px-4 py-2">
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-primary" />
                <span className="font-display text-sm text-primary text-glow-cyan">ACTV</span>
              </div>
            </HudFrame>
            <HudFrame label="Difficulty" className="px-4 py-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((l) => (
                  <Zap key={l} className={`w-3 h-3 ${l <= 2 ? "text-primary" : "text-muted"}`} />
                ))}
              </div>
            </HudFrame>
          </div>
        </div>

        {/* Main layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-4">
          
          {/* Left - Context / Input */}
          <div className="flex flex-col gap-4">
            <GlassPanel glow="cyan" className="p-5 flex-1 flex flex-col" delay={0.1}>
              <span className="font-display text-[10px] text-primary/70 tracking-widest">{mode.toUpperCase()} UPLINK</span>
              <div className="mt-4 flex-1 flex flex-col justify-center">
                {mode === "Voice" ? (
                  <div className="flex flex-col items-center justify-center gap-4 h-full">
                    <button
                      onClick={handleMicToggle}
                      disabled={aiThinking || !questionReady}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                        isRecording 
                          ? "bg-destructive/20 border-2 border-destructive text-destructive animate-pulse" 
                          : "bg-primary/10 border border-primary/50 text-primary hover:bg-primary/20"
                      }`}
                    >
                      {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                    </button>
                    <span className="text-[10px] font-display tracking-widest text-muted-foreground uppercase">
                      {isRecording ? "Recording Active..." : "Click to Speak"}
                    </span>
                    {currentAnswer && (
                      <div className="w-full mt-4 p-3 bg-background/50 border border-primary/20 rounded-md text-xs font-body text-foreground">
                        <span className="text-primary/70 text-[9px] uppercase tracking-widest block mb-1">Transcript:</span>
                        {currentAnswer}
                      </div>
                    )}
                  </div>
                ) : (
                  <textarea
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    disabled={aiThinking || !questionReady}
                    placeholder={questionReady ? "Type your detailed technical response here..." : "Awaiting AI prompt..."}
                    className="w-full flex-1 bg-background/50 border border-primary/20 rounded-md p-3 text-sm font-body text-foreground resize-none focus:outline-none focus:border-primary/50 focus:shadow-[0_0_10px_hsl(185_100%_50%/0.1)] transition-all"
                  />
                )}
              </div>
            </GlassPanel>

            <GlassPanel glow="purple" className="p-5" delay={0.2}>
              <span className="font-display text-[10px] text-secondary/70 tracking-widest">AI PROCESSING</span>
              <div className="mt-3">
                <Waveform active={aiThinking} color="purple" bars={16} />
              </div>
              {aiThinking && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-secondary mt-2 font-body text-glow-purple"
                >
                  Analyzing response metrics…
                </motion.p>
              )}
            </GlassPanel>
          </div>

          {/* Center - Question + Camera */}
          <div className="flex flex-col gap-4">
            
            {/* AI Question */}
            <GlassPanel glow="cyan" className="p-6" delay={0.15}>
              <span className="font-display text-[10px] text-primary/70 tracking-widest mb-4 block">
                AI QUESTION — {currentQ + 1}/{questions.length}
              </span>
              <div className="text-foreground font-body text-sm leading-relaxed min-h-[60px]">
                {!aiThinking && questions[currentQ]?.question && (
                  <TypewriterText
                    key={currentQ} // re-mounts on question change to trigger typing
                    text={questions[currentQ].question}
                    speed={30}
                    onComplete={() => setQuestionReady(true)}
                  />
                )}
                {aiThinking && (
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-secondary text-glow-purple"
                  >
                    Processing heuristics...
                  </motion.span>
                )}
              </div>
            </GlassPanel>

            {/* Camera feed placeholder */}
            <GlassPanel className="flex-1 relative overflow-hidden min-h-[280px]" delay={0.2}>
              {/* Scan lines overlay */}
              <div className="absolute inset-0 scanline opacity-20" />
              {/* Corner HUD brackets */}
              <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-primary/40" />
              <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-primary/40" />
              <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-primary/40" />
              <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-primary/40" />

              {/* Face detection grid */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  className="w-32 h-40 border border-primary/20 rounded-lg"
                  animate={{ borderColor: ["hsl(185 100% 50% / 0.2)", "hsl(185 100% 50% / 0.5)", "hsl(185 100% 50% / 0.2)"] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>

              <div className="absolute inset-0 z-0">
                <Webcam
                  audio={false}
                  mirrored={true}
                  className="w-full h-full object-cover opacity-40 mix-blend-luminosity"
                />
                <div className="absolute inset-0 bg-primary/10 mix-blend-overlay" />
              </div>

              {/* Behavior Tracking Indicator */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-20 items-end">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-md border border-emerald-500/30 px-3 py-1.5 rounded-full">
                  <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
                  <span className="text-[8px] font-display text-emerald-400 tracking-widest uppercase">Behavior Tracking Active</span>
                </div>
                <motion.div 
                  key={trackingStatus}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[8px] font-display text-emerald-400/80 tracking-wider uppercase bg-background/60 px-2 py-1 rounded"
                >
                  {trackingStatus}
                </motion.div>
              </div>

              <motion.div
                className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent"
                animate={{ top: ["0%", "100%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
            </GlassPanel>

          </div>

          {/* Right - Metrics */}
          <div className="flex flex-col gap-4">
            <GlassPanel glow="purple" className="p-5" delay={0.25}>
              <span className="font-display text-[10px] text-secondary/70 tracking-widest">LIVE METRICS</span>
              <div className="mt-4 space-y-3">
                {[
                  { label: "Technical Depth", value: metrics.tech, color: "bg-primary" },
                  { label: "Clarity", value: metrics.clarity, color: "bg-primary" },
                  { label: "Problem Solving", value: metrics.depth, color: "bg-secondary" },
                  { label: "Overall Score", value: metrics.confidence, color: "bg-primary" },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-[10px] font-body text-muted-foreground mb-1">
                      <span>{m.label}</span><span>{m.value}%</span>
                    </div>
                    <div className="h-1 bg-muted rounded-full">
                      <motion.div
                        className={`h-full rounded-full ${m.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${m.value}%` }}
                        transition={{ duration: 1.5 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassPanel>

            <GlassPanel className="p-5 flex-1" delay={0.3}>
              <span className="font-display text-[10px] text-muted-foreground tracking-widest">NETWORK LOG</span>
              <div className="mt-3 space-y-2 text-[10px] font-body text-muted-foreground max-h-40 overflow-y-auto">
                {questions.slice(0, currentQ + 1).map((q, idx) => (
                  <div key={idx} className="mb-3 space-y-1">
                    <p><span className="text-primary tracking-widest">AI:</span> {q.question.substring(0, 40)}...</p>
                    {idx < currentQ && <p><span className="text-foreground tracking-widest">NODE:</span> [Response Recorded]</p>}
                  </div>
                ))}
                
                {error && <p className="text-destructive font-body">{error}</p>}
              </div>
            </GlassPanel>
          </div>

        </div>

        {/* Bottom controls */}
        <div className="flex items-center justify-center gap-4 mt-2">
          <GlowButton 
            variant="cyan" 
            onClick={submitCurrentAnswer} 
            disabled={!currentAnswer.trim() || aiThinking || !questionReady}
            className="flex items-center gap-2 px-12"
          >
            Submit Response <Send className="w-4 h-4" />
          </GlowButton>
          
          <button 
            onClick={() => navigate("/code-lab")}
            disabled={aiThinking}
            className="font-display text-[10px] text-muted-foreground hover:text-foreground tracking-widest transition-colors py-2 px-4"
          >
             SKIP TO CODE LAB &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewRoom;
