import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import TypewriterText from "@/components/TypewriterText";
import { Play, Terminal, Cpu } from "lucide-react";
import { generatePracticeChallenge, runStandaloneCode } from "@/services/api";

const PracticeLab = () => {
  const navigate = useNavigate();
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupMode, setSetupMode] = useState(true);
  
  const [role, setRole] = useState("Software Engineer");
  const [language, setLanguage] = useState("JavaScript");
  const [difficulty, setDifficulty] = useState("Medium");
  
  const [challenge, setChallenge] = useState<any>(null);
  const [code, setCode] = useState("");
  const [outputLines, setOutputLines] = useState<string[]>([]);

  const handleGenerate = async () => {
    setLoading(true);
    setSetupMode(false);
    setOutputLines(["> Requesting tailored practice scenario from Neural Core..."]);
    try {
      const res = await generatePracticeChallenge(role, language, difficulty);
      setChallenge(res);
      setCode(res.initial_code || "// Start coding here...");
      setOutputLines(["> Practice scenario initialized."]);
    } catch (err: any) {
      console.error(err);
      setOutputLines(["> ERROR: Failed to generate challenge. System offline."]);
    }
    setLoading(false);
  };

  const runSimulation = async () => {
    if (!challenge) return;
    setRunning(true);
    setOutputLines(["> Compiling sequence...", "> Connecting to execution node..."]);
    
    try {
      const response = await runStandaloneCode(code, language, challenge.test_cases || []);
      
      const lines: string[] = [];
      let passedCount = 0;
      
      if (response.results && response.results.length > 0) {
        response.results.forEach((res: any, idx: number) => {
          if (res.passed) {
             passedCount++;
             lines.push(`> Test Case ${idx + 1}: PASS ✓`);
          } else {
             lines.push(`> Test Case ${idx + 1}: FAIL ✗ (${res.actual_output || res.status})`);
          }
        });
        
        lines.push(`> Execution completed: ${passedCount} / ${(challenge.test_cases || []).length} tests passed.`);
        if (response.feedback) {
           lines.push(`> --- AI CODE ANALYSIS ---`);
           lines.push(`> Quality Score: ${response.feedback.quality_score}/100`);
           lines.push(`> Efficiency Score: ${response.feedback.efficiency_score}/100`);
           lines.push(`> Suggestions: ${response.feedback.suggestions}`);
        }
      } else {
        lines.push("> Syntax Error / Connection Failed");
      }
      
      setOutputLines(lines);
    } catch (err: any) {
      setOutputLines(["> ERROR EXECUTING CODE:", err.message]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_hsl(268_100%_50%/0.06)_0%,_transparent_60%)]" />

      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 gap-4 max-w-7xl mx-auto w-full">
        {/* Top bar */}
         <div className="flex items-center justify-between">
          <span className="font-display text-xs text-secondary tracking-[0.3em] text-glow-purple flex items-center gap-2">
            <Cpu className="w-4 h-4"/> Smart Hire PRACTICE LAB
          </span>
          <div className="flex items-center gap-3">
             <GlowButton variant="cyan" onClick={() => navigate("/dashboard")} className="text-[10px] py-2 px-4">
               ← Dashboard
             </GlowButton>
          </div>
        </div>

        {setupMode ? (
          /* SETUP MODE UI */
          <div className="flex-1 flex flex-col items-center justify-center">
             <GlassPanel glow="cyan" className="p-8 max-w-md w-full">
                <h2 className="font-display text-xl mb-4 text-center tracking-widest text-primary">CONFIGURE MODULE</h2>
                <div className="space-y-4 font-body text-sm">
                   <div>
                     <label className="text-muted-foreground text-xs uppercase tracking-widest block mb-1">Target Role</label>
                     <input type="text" value={role} onChange={e => setRole(e.target.value)} className="w-full bg-background/50 border border-border p-2 rounded focus:outline-none focus:border-primary/50 text-foreground" />
                   </div>
                   <div>
                     <label className="text-muted-foreground text-xs uppercase tracking-widest block mb-1">Programming Language</label>
                     <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full bg-background/50 border border-border p-2 rounded focus:outline-none focus:border-primary/50 text-foreground">
                        <option value="C">C</option>
                        <option value="C++">C++</option>
                        <option value="Java">Java</option>
                        <option value="JavaScript">JavaScript (Node.js)</option>
                        <option value="Python">Python (3.x)</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-muted-foreground text-xs uppercase tracking-widest block mb-1">Difficulty</label>
                     <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full bg-background/50 border border-border p-2 rounded focus:outline-none focus:border-primary/50 text-foreground">
                        <option value="Easy">Routine Setup</option>
                        <option value="Medium">Standard Operation</option>
                        <option value="Hard">Architectural Audit</option>
                     </select>
                   </div>
                   <GlowButton variant="cyan" className="w-full mt-4" onClick={handleGenerate}>
                     Initialize Challenge
                   </GlowButton>
                </div>
             </GlassPanel>
          </div>
        ) : (
          /* LAB EXECUTION UI */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
            {/* Mission brief */}
            <GlassPanel glow="purple" className="p-6 flex flex-col" delay={0.1}>
              <div className="flex items-center gap-2 mb-4">
                <Terminal className="w-4 h-4 text-secondary" />
                <span className="font-display text-[10px] text-secondary/70 tracking-widest">MISSION BRIEFING</span>
              </div>
              <div className="text-sm font-body text-foreground leading-relaxed flex-1">
                 {loading ? (
                  <span className="text-muted-foreground animate-pulse leading-relaxed tracking-wider">Compiling neural requirements...</span>
                 ) : (
                  <TypewriterText
                    text={challenge?.question || "No data received."}
                    speed={15}
                  />
                 )}
              </div>
              <div className="mt-6 space-y-2 text-[10px] font-body text-muted-foreground border-t border-border/50 pt-4">
                <div className="flex justify-between"><span>Target Profile</span><span className="text-primary">{role}</span></div>
                <div className="flex justify-between"><span>Difficulty</span><span className="text-secondary">{difficulty}</span></div>
                <div className="flex justify-between"><span>Compiler Binding</span><span className="text-primary">{language} (Judge0)</span></div>
              </div>
            </GlassPanel>

            {/* Editor + Output */}
            <div className="flex flex-col gap-4">
              <GlassPanel glow="cyan" className="p-4 flex-1 relative flex flex-col" delay={0.2}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-[10px] text-primary/70 tracking-widest uppercase">EDITOR ({language})</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={loading}
                  className="w-full flex-1 bg-background/30 border border-primary/20 rounded-md p-4 font-mono text-xs text-foreground/90 resize-none focus:outline-none focus:border-primary/50 focus:shadow-[0_0_15px_hsl(185_100%_50%/0.1)] transition-all"
                  spellCheck="false"
                />
              </GlassPanel>

              {/* Output Console */}
              <GlassPanel className="p-4 min-h-[200px] flex flex-col" delay={0.3}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-[10px] text-muted-foreground tracking-widest">STANDARD OUTPUT</span>
                  <div className="flex items-center gap-2">
                    <GlowButton variant="pink" onClick={() => { setSetupMode(true); setChallenge(null); setCode(""); setOutputLines([]); }} className="text-[10px] py-1 px-4">
                      Reset Generator
                    </GlowButton>
                    <GlowButton
                      variant="cyan"
                      onClick={runSimulation}
                      disabled={running || loading}
                      className="text-[10px] py-1 px-4 flex items-center gap-2"
                    >
                      <Play className="w-3 h-3" />
                      {running ? "Simulating..." : "Execute & Evaluate"}
                    </GlowButton>
                  </div>
                </div>
                <div className="space-y-1 font-body text-xs overflow-y-auto flex-1 bg-black/20 p-3 rounded-md border border-white/5">
                  <AnimatePresence>
                    {outputLines.length === 0 && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground/40 italic">Waiting for execution instructions...</motion.p>
                    )}
                    {outputLines.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`${line.includes("PASS") ? "text-primary" : line.includes("FAIL") || line.includes("ERROR") ? "text-destructive" : line.includes("AI") || line.includes("Score") ? "text-secondary text-glow-purple" : "text-muted-foreground"}`}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </AnimatePresence>
                </div>
              </GlassPanel>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticeLab;
