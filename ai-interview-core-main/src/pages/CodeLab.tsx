import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import TypewriterText from "@/components/TypewriterText";
import { Play, Terminal, ArrowRight } from "lucide-react";
import api, { submitCode } from "@/services/api";

const LANGUAGE_BOILERPLATE: Record<string, string> = {
  "C": '#include <stdio.h>\n\nint main() {\n    // Start coding here...\n    printf("Hello, World!\\n");\n    return 0;\n}',
  "C++": '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Start coding here...\n    cout << "Hello, World!" << endl;\n    return 0;\n}',
  "Java": 'public class Main {\n    public static void main(String[] args) {\n        // Start coding here...\n        System.out.println("Hello, World!");\n    }\n}',
  "JavaScript": '// Start coding here...\nconsole.log("Hello, World!");',
  "Python": '# Start coding here...\nprint("Hello, World!")',
};

const CodeLab = () => {
  const navigate = useNavigate();
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [challenge, setChallenge] = useState<any>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchChallenge = async () => {
      const storedSession = localStorage.getItem("smarthire_session");
      if (storedSession) {
        setSessionId(storedSession);
        try {
          const res = await api.get(`/interview/${storedSession}`);
          if (res.data.coding_challenge) {
            setChallenge(res.data.coding_challenge);
            setCode(res.data.coding_challenge.initial_code || "// Start coding here...");
          }
        } catch (err) {
          console.error("Failed to load session challenge", err);
          setOutputLines(["> Error: Failed to fetch AI coding challenge."]);
        }
      } else {
        setOutputLines(["> ERRROR: No active session context."]);
      }
      setLoading(false);
    };
    
    fetchChallenge();
  }, []);

  // Reset editor code to language-appropriate boilerplate when language changes
  useEffect(() => {
    setCode(LANGUAGE_BOILERPLATE[language] || "// Start coding here...");
  }, [language]);

  const runSimulation = async () => {
    if (!sessionId) {
      setOutputLines([
        "> ERRROR: No active session context.",
        "> Please initialize an interview back at the Interview Room."
      ]);
      return;
    }

    setRunning(true);
    setOutputLines(["> Compiling sequence...", "> Connecting to execution node..."]);
    
    try {
      // Bypassing fixed integer Judge0 refs to rely entirely on Gemini AI Evaluation
      const response = await submitCode(sessionId, code, language, challenge.test_cases || []);
      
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

      <div className="relative z-10 min-h-screen flex flex-col p-4 md:p-6 gap-4">
        {/* Top bar */}
         <div className="flex items-center justify-between">
          <span className="font-display text-xs text-secondary tracking-[0.3em] text-glow-purple">CODE SIMULATION LAB</span>
          <div className="flex items-center gap-3">
             {sessionId && <span className="font-display text-[10px] text-muted-foreground mr-4">SID: {sessionId.substring(0,8).toUpperCase()}</span>}
             <GlowButton variant="cyan" onClick={() => navigate("/dashboard")} className="text-[10px] py-2 px-4">
               ← Dashboard
             </GlowButton>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
          {/* Mission brief */}
          <GlassPanel glow="purple" className="p-6" delay={0.1}>
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="w-4 h-4 text-secondary" />
              <span className="font-display text-[10px] text-secondary/70 tracking-widest">MISSION BRIEFING</span>
            </div>
            <div className="text-sm font-body text-foreground leading-relaxed">
               {loading ? (
                <span className="text-muted-foreground animate-pulse">Generating custom challenge...</span>
               ) : (
                <TypewriterText
                  text={challenge?.question || "Error generating challenge prompt. Please try again."}
                  speed={15}
                />
               )}
            </div>
            <div className="mt-6 space-y-2 text-[10px] font-body text-muted-foreground">
              <div className="flex justify-between"><span>Category</span><span className="text-primary">Dynamic AI Generated</span></div>
              <div className="flex justify-between"><span>Compiler</span><span className="text-primary">Gemini LLM Simulation</span></div>
            </div>
          </GlassPanel>

          {/* Editor + Output */}
          <div className="flex flex-col gap-4">
            <GlassPanel glow="cyan" className="p-4 flex-1 relative flex flex-col" delay={0.2}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-display text-[10px] text-primary/70 tracking-widest uppercase">EDITOR</span>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-background/50 border border-primary/20 text-foreground text-xs p-1 rounded focus:outline-none"
                >
                  <option value="C">C</option>
                  <option value="C++">C++</option>
                  <option value="Java">Java</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Python">Python</option>
                </select>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-destructive/60" />
                  <div className="w-2 h-2 rounded-full bg-secondary/60" />
                  <div className="w-2 h-2 rounded-full bg-primary/60" />
                </div>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full flex-1 bg-background/30 border border-primary/20 rounded-md p-4 font-mono text-xs text-foreground/90 resize-none focus:outline-none focus:border-primary/50 focus:shadow-[0_0_15px_hsl(185_100%_50%/0.1)] transition-all"
                spellCheck="false"
              />
            </GlassPanel>

            {/* Output Console */}
            <GlassPanel className="p-4 min-h-[160px] flex flex-col" delay={0.3}>
              <div className="flex items-center justify-between mb-3">
                <span className="font-display text-[10px] text-muted-foreground tracking-widest">STANDARD OUTPUT</span>
                <GlowButton
                  variant="cyan"
                  onClick={runSimulation}
                  disabled={running}
                  className="text-[10px] py-1 px-4 flex items-center gap-2"
                >
                  <Play className="w-3 h-3" />
                  {running ? "Compiling..." : "Run Tests & AI Eval"}
                </GlowButton>
              </div>
              <div className="space-y-1 font-body text-xs overflow-y-auto flex-1 bg-black/20 p-3 rounded-md border border-white/5">
                <AnimatePresence>
                  {outputLines.length === 0 && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground/40 italic">Waiting for execution...</motion.p>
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

        <div className="flex justify-center mt-2">
          <GlowButton variant="pink" onClick={() => navigate(`/evaluation/${sessionId}`)} className="flex items-center gap-2">
            Finalize Evaluation <ArrowRight className="w-4 h-4"/>
          </GlowButton>
        </div>
      </div>
    </div>
  );
};

export default CodeLab;
