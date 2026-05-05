import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import { Upload, FileText, CheckCircle2, Navigation, BrainCircuit } from "lucide-react";
import { scanResumeStandalone } from "@/services/api";

const ResumeScanner = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError("");
    setScanResult(null);
    
    try {
      const data = await scanResumeStandalone(file);
      setScanResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to process the document. Check network connection.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(185_100%_50%/0.05)_0%,_transparent_60%)]" />

      <div className="relative z-10 min-h-screen flex flex-col p-6 max-w-4xl mx-auto space-y-6">
        
        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between glass-panel p-4 rounded-xl border-x-0 border-t-0"
        >
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-primary" />
            <span className="font-display text-xs text-primary tracking-[0.3em] text-glow-cyan">Smart Hire RESUME SCANNER</span>
          </div>
          <GlowButton variant="cyan" onClick={() => navigate("/dashboard")} className="text-[10px] py-1.5 px-4 shadow-[0_0_15px_hsl(185_100%_50%/0.2)]">
            ← Dashboard
          </GlowButton>
        </motion.div>

        {/* Core View */}
        <div className="flex-1 flex flex-col items-center justify-center py-10">
          <AnimatePresence mode="wait">
            {!scanResult ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md"
              >
                <GlassPanel glow="cyan" className="p-8 text-center flex flex-col items-center">
                  <OrbCore size={90} label="SCAN" />
                  <h2 className="font-display tracking-[0.2em] text-foreground mt-8 mb-4 uppercase">AI Profiling Node</h2>
                  <p className="font-body text-xs text-muted-foreground mb-8 leading-relaxed max-w-[300px]">
                    Upload a technical resume in PDF format. The neural core will parse it, extract key structural metadata, and formulate a targeted role prediction.
                  </p>

                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />

                  <GlowButton
                    variant="cyan"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full flex justify-center gap-2 items-center"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? "ANALYZING DOCUMENT..." : "UPLOAD RESUME (PDF)"}
                  </GlowButton>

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
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl"
              >
                <GlassPanel glow="purple" className="p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 blur-[50px] rounded-full pointer-events-none" />
                  
                  <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/10">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <h2 className="font-display tracking-[0.2em] text-foreground uppercase border-l-2 border-primary pl-3 py-1">Document Processed</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <span className="font-display text-[10px] text-muted-foreground tracking-widest uppercase">Target Role Prediction</span>
                        <div className="mt-2 flex items-center gap-2">
                          <Navigation className="w-4 h-4 text-primary" />
                          <p className="font-display text-lg text-primary text-glow-cyan">
                            {scanResult.suggested_role || "Unclassified"}
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <span className="font-display text-[10px] text-muted-foreground tracking-widest uppercase mb-3 block">Detected Signatures</span>
                        <div className="flex flex-wrap gap-2">
                          {scanResult.skills_detected?.map((skill: string, i: number) => (
                            <span key={i} className="px-2.5 py-1 rounded bg-background/50 border border-primary/20 text-[10px] font-body text-primary/80">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="glass-panel p-5 bg-black/20 rounded-lg">
                      <span className="font-display text-[10px] text-secondary tracking-widest uppercase">AI Synthesis</span>
                      <p className="text-xs font-body leading-relaxed text-muted-foreground mt-3">
                        The neural core has mapped the uploaded document structure against known technical competencies. Based on the extracted semantic tokens, the profile strongly aligns with <strong className="text-secondary">{scanResult.suggested_role || "the specified role"}</strong> parameters.
                      </p>
                      
                      <div className="mt-6 pt-4 border-t border-white/5 flex gap-3">
                         <GlowButton variant="pink" onClick={() => navigate("/setup")} className="flex-1 text-[10px] py-2">
                           Start Interview
                         </GlowButton>
                         <GlowButton variant="cyan" onClick={() => setScanResult(null)} className="flex-1 text-[10px] py-2 bg-transparent text-primary">
                           Scan Another
                         </GlowButton>
                      </div>
                    </div>
                  </div>

                </GlassPanel>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default ResumeScanner;
