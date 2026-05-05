import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";
import { Upload, FileText, CheckCircle2, ChevronRight, Settings, Play, Briefcase } from "lucide-react";

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  
  // Parsed Resume State
  const [skills, setSkills] = useState<string[]>([]);
  const [suggestedRole, setSuggestedRole] = useState("");
  
  // Setup Config
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [mode, setMode] = useState("Text");
  const [isMock, setIsMock] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setIsParsing(true);
      
      const formData = new FormData();
      formData.append("resume", selectedFile);
      
      try {
        const res = await api.post("/pipeline/start", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        setSkills(res.data.skills_detected || ["General Software Engineering"]);
        setSuggestedRole(res.data.suggested_role || "Software Engineer");
        setRole(res.data.suggested_role || user?.target_role || "Software Engineer");
        setStep(2);
      } catch (err) {
        console.error("Resume parsing failed", err);
        // Fallback for scope
        setSkills(["JavaScript", "React", "Node.js"]);
        setSuggestedRole(user?.target_role || "Frontend Developer");
        setRole(user?.target_role || "Frontend Developer");
        setStep(2);
      } finally {
        setIsParsing(false);
      }
    }
  };

  const handleStartInterview = async () => {
    try {
      // Create session in DB
      const res = await api.post("/interview/setup", {
        role_applied_for: role,
        difficulty,
        mode,
        is_mock: isMock,
        skills,
        suggested_role: suggestedRole
      });
      navigate(`/interview?session=${res.data.id}`);
    } catch (err) {
      console.error("Failed to setup interview", err);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-6">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(185_100%_50%/0.06)_0%,_transparent_60%)]" />

      <div className="relative z-10 w-full max-w-4xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-center mb-8 gap-4">
          <OrbCore size={60} label={step.toString()} />
          <div>
            <h1 className="font-display text-2xl text-foreground tracking-wider">Interview Initialization</h1>
            <p className="font-body text-xs text-muted-foreground uppercase tracking-widest mt-1">
              Phase {step} of 3: {step === 1 ? 'Resume Parsing' : step === 2 ? 'Intelligence Extraction' : 'Environment Config'}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <GlassPanel glow="cyan" className="p-12 flex flex-col items-center text-center border-dashed border-primary/30">
                <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleFileUpload} />
                
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  {isParsing ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                      <Settings className="w-8 h-8 text-primary" />
                    </motion.div>
                  ) : (
                    <Upload className="w-8 h-8 text-primary" />
                  )}
                </div>
                
                <h2 className="font-display text-lg text-foreground mb-2">
                  {isParsing ? "Neural Engines Parsing Document..." : "Upload Professional Resume"}
                </h2>
                <p className="text-sm font-body text-muted-foreground mb-8 max-w-md mx-auto">
                  Provide your latest PDF resume. Our AI models will extract your technical stack and past experiences to generate bespoke evaluation modules.
                </p>
                
                <GlowButton variant="cyan" onClick={() => fileInputRef.current?.click()} disabled={isParsing}>
                  {isParsing ? "Analyzing..." : "Select Document"}
                </GlowButton>
              </GlassPanel>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <GlassPanel className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  <h2 className="font-display text-lg text-foreground tracking-wider">Extraction Successful</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">Detected Capabilities</span>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skills.map(s => (
                        <span key={s} className="px-3 py-1 rounded bg-secondary/10 border border-secondary/20 text-[10px] font-display text-secondary">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-display text-[10px] text-muted-foreground uppercase tracking-widest">AI Suggested Trajectory</span>
                    <div className="mt-3 bg-emerald-400/10 border border-emerald-400/20 p-4 rounded-lg flex items-center gap-3">
                      <Briefcase className="w-4 h-4 text-emerald-400" />
                      <span className="font-display text-sm text-emerald-400 tracking-wider font-semibold">{suggestedRole}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <GlowButton onClick={() => setStep(3)} variant="cyan" className="flex items-center gap-2">
                    Proceed to Configuration <ChevronRight className="w-4 h-4" />
                  </GlowButton>
                </div>
              </GlassPanel>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <GlassPanel glow="purple" className="p-8 space-y-6">
                  <div>
                    <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2 block">Interview Track</label>
                    <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-background/50 border border-white/10 rounded-lg p-3 font-body text-sm outline-none focus:border-purple-500/50 transition-colors" />
                  </div>
                  
                  <div>
                    <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2 block">Evaluation Intensity</label>
                    <div className="flex gap-2">
                      {["Easy", "Medium", "Hard"].map(d => (
                        <button key={d} onClick={() => setDifficulty(d)} className={`flex-1 py-2 font-display textxs uppercase tracking-wider rounded-lg border transition-all ${difficulty === d ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_hsl(185_100%_50%/0.2)]' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </GlassPanel>

                <GlassPanel className="p-8 space-y-6 flex flex-col justify-between">
                  <div>
                    <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2 block">Communication Mode</label>
                    <div className="flex gap-2 mb-6">
                      {["Text", "Voice"].map(m => (
                        <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 font-display text-[11px] uppercase tracking-wider rounded-lg border transition-all ${mode === m ? 'bg-secondary/20 border-secondary text-secondary shadow-[0_0_15px_hsl(268_100%_50%/0.2)]' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
                          {m} Protocol
                        </button>
                      ))}
                    </div>

                    <label className="font-display text-[10px] text-muted-foreground uppercase tracking-widest mb-2 block">Session Type</label>
                    <div className="flex gap-2">
                       <button onClick={() => setIsMock(true)} className={`flex-1 py-3 px-4 flex flex-col items-center gap-1 font-display uppercase tracking-wider rounded-lg border transition-all ${isMock ? 'bg-emerald-400/20 border-emerald-400 text-emerald-400' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
                          <span className="text-[11px]">Mock Practice</span>
                          <span className="text-[8px] opacity-70">No pressure scoring</span>
                        </button>
                        <button onClick={() => setIsMock(false)} className={`flex-1 py-3 px-4 flex flex-col items-center gap-1 font-display uppercase tracking-wider rounded-lg border transition-all ${!isMock ? 'bg-pink-500/20 border-pink-500 text-pink-500' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
                          <span className="text-[11px]">Active Evaluation</span>
                          <span className="text-[8px] opacity-70">Recorded & submitted</span>
                        </button>
                    </div>
                  </div>

                  <GlowButton variant={isMock ? "cyan" : "pink"} onClick={handleStartInterview} className="w-full flex items-center justify-center gap-2 mt-4">
                     <Play className="w-4 h-4 fill-current" /> Initialize Module
                  </GlowButton>
                </GlassPanel>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
