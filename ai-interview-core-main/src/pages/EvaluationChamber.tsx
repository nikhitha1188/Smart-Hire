import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import { Shield, ShieldCheck, Brain, MessageSquare, Code2, Eye } from "lucide-react";
import { getFinalReport } from "@/services/api";

const EvaluationChamber = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [revealed, setRevealed] = useState(false);
  const [scanning, setScanning] = useState(true);
  
  const [scores, setScores] = useState([
    { label: "Technical Depth", value: 0, icon: Code2 },
    { label: "Communication", value: 0, icon: MessageSquare },
    { label: "Code Quality", value: 0, icon: Brain },
    { label: "Resume Match", value: 0, icon: Eye },
  ]);
  const [overallScore, setOverallScore] = useState(0);
  const [verdict, setVerdict] = useState("CALCULATING...");

  useEffect(() => {
    const fetchReport = async () => {
      // Use URL param ID, fallback to localStorage if needed
      const sid = id || localStorage.getItem("smarthire_session");
      if (!sid) {
        setVerdict("NO SESSION DATA");
        setTimeout(() => { setScanning(false); setRevealed(true); }, 1500);
        return;
      }
      
      try {
        const data = await getFinalReport(sid);
        setScores([
          { label: "Technical Depth", value: Math.round(data.avg_technical_score || 0), icon: Code2 },
          { label: "Communication", value: Math.round(data.avg_communication_score || 0), icon: MessageSquare },
          { label: "Code Quality", value: Math.round(data.coding_quality_score || 0), icon: Brain },
          { label: "Resume Match", value: Math.round(data.resume_score || 0), icon: Eye },
        ]);
        
        const weighted = 
          (data.avg_technical_score || 0) * 0.3 + 
          (data.coding_quality_score || 0) * 0.3 + 
          (data.avg_communication_score || 0) * 0.2 + 
          (data.resume_score || 0) * 0.2;
        
        setOverallScore(Math.round(weighted));
        setVerdict(data.final_decision?.final_decision?.toUpperCase() === "HIRE" ? "HIRE" : "REJECT");
        
      } catch (e) {
        console.error(e);
        setVerdict("EVALUATION ERROR");
      } finally {
        setTimeout(() => {
          setScanning(false);
          setRevealed(true);
          localStorage.removeItem("smarthire_session");
        }, 2000); // 2 second scan animation regardless of how fast API is
      }
    };
    
    fetchReport();
  }, []);

  const verdictColor = verdict === "HIRE" ? "primary" : "destructive";

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(185_100%_50%/0.04)_0%,_transparent_50%)]" />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 gap-8">
        {scanning ? (
          /* Scanning animation */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-6"
          >
            <motion.div
              className="w-32 h-32 rounded-full border-2 border-primary/40 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1], borderColor: ["hsl(185 100% 50% / 0.4)", "hsl(185 100% 50% / 0.8)", "hsl(185 100% 50% / 0.4)"] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Shield className="w-12 h-12 text-primary animate-pulse-glow" />
            </motion.div>
            <motion.p
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="font-display text-sm text-primary tracking-widest text-glow-cyan"
            >
              AI EVALUATION IN PROGRESS…
            </motion.p>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(i => (
                <motion.div
                  key={i}
                  className="w-2 h-6 bg-primary/30 rounded-full"
                  animate={{ height: [8, 24, 8], backgroundColor: ["hsl(185 100% 50% / 0.3)", "hsl(185 100% 50% / 0.8)", "hsl(185 100% 50% / 0.3)"] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        ) : (
          /* Results */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center gap-8 max-w-2xl w-full"
          >
            {/* Overall score circle */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="70" fill="none" stroke="hsl(215 30% 18%)" strokeWidth="4" />
                <motion.circle
                  cx="80" cy="80" r="70" fill="none"
                  stroke={verdict === "HIRE" ? "hsl(185 100% 50%)" : "hsl(340 100% 50%)"}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={440}
                  initial={{ strokeDashoffset: 440 }}
                  animate={{ strokeDashoffset: 440 - (440 * overallScore / 100) }}
                  transition={{ duration: 2, ease: "easeOut" }}
                  transform="rotate(-90 80 80)"
                />
              </svg>
              <div className="text-center">
                <motion.span
                  className={`font-display text-4xl text-${verdictColor}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  {overallScore}
                </motion.span>
                <p className="text-[10px] text-muted-foreground font-body mt-1">OVERALL</p>
              </div>
            </div>

            {/* Category scores */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {scores.map((s, i) => (
                <GlassPanel key={s.label} glow={s.value >= 85 ? "cyan" : "purple"} className="p-4" delay={0.5 + i * 0.15}>
                  <div className="flex items-center gap-3">
                    <s.icon className={`w-4 h-4 ${s.value >= 85 ? "text-primary" : "text-secondary"}`} />
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] font-body mb-1">
                        <span className="text-foreground">{s.label}</span>
                        <span className={s.value >= 85 ? "text-primary" : "text-secondary"}>{s.value}%</span>
                      </div>
                      <div className="h-1 bg-muted rounded-full">
                        <motion.div
                          className={`h-full rounded-full ${s.value >= 85 ? "bg-primary" : "bg-secondary"}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${s.value}%` }}
                          transition={{ duration: 1.5, delay: 0.8 + i * 0.15 }}
                        />
                      </div>
                    </div>
                  </div>
                </GlassPanel>
              ))}
            </div>

            {/* Verdict */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2, type: "spring", bounce: 0.4 }}
              className={`flex items-center gap-3 px-10 py-4 rounded-lg border ${
                verdict === "HIRE"
                  ? "border-primary/50 shadow-[0_0_40px_hsl(185_100%_50%/0.3)]"
                  : "border-destructive/50 shadow-[0_0_40px_hsl(340_100%_50%/0.3)]"
              } bg-card/40 backdrop-blur-sm`}
            >
              <ShieldCheck className={`w-8 h-8 ${verdict === "HIRE" ? "text-primary" : "text-destructive"}`} />
              <div>
                <p className="text-[10px] text-muted-foreground font-body">AI RECOMMENDATION</p>
                <p className={`font-display text-2xl tracking-widest ${
                  verdict === "HIRE" ? "text-primary text-glow-cyan" : "text-destructive text-glow-pink"
                }`}>
                  {verdict}
                </p>
              </div>
            </motion.div>

            <div className="flex gap-4 mt-4">
              <GlowButton variant="cyan" onClick={() => navigate("/")}>
                Return to Portal
              </GlowButton>
              <GlowButton variant="purple" onClick={() => navigate("/dashboard")}>
                Candidate Dashboard
              </GlowButton>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default EvaluationChamber;
