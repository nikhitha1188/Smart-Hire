import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import { useAuth } from "@/contexts/AuthContext";
import api, { deleteInterview } from "@/services/api";
import { Play, LogOut, Clock, Activity, CheckCircle2, ChevronRight, FileText, Trash2 } from "lucide-react";

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/interview/me");
        setSessions(res.data);
      } catch (err) {
        console.error("Failed to fetch interview history", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      await deleteInterview(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Failed to delete interview", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "text-emerald-400 border-emerald-400/30 bg-emerald-400/10";
      case "in_progress": return "text-yellow-400 border-yellow-400/30 bg-yellow-400/10";
      default: return "text-muted-foreground border-border/40 bg-muted/10";
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(185_100%_50%/0.04)_0%,_transparent_60%)]" />

      <div className="relative z-10 min-h-screen flex flex-col p-6 max-w-5xl mx-auto space-y-6">
        
        {/* Top Navbar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between glass-panel p-4 rounded-xl border-x-0 border-t-0"
        >
          <div className="flex items-center gap-4">
            <span className="font-display text-xs text-primary tracking-[0.3em] text-glow-cyan">Smart Hire CANDIDATE</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
              <span className="text-[10px] font-display text-foreground tracking-wider">{user?.name?.toUpperCase()}</span>
              {user?.target_role && (
                <span className="text-[9px] font-body px-2 py-0.5 rounded tracking-widest uppercase bg-primary/10 text-primary border border-primary/30">
                  {user.target_role}
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md border border-destructive/30 text-destructive/60 hover:text-destructive hover:border-destructive/60 transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </motion.div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Action Card */}
          <GlassPanel glow="cyan" className="col-span-1 md:col-span-2 p-8 flex flex-col justify-center items-start relative overflow-hidden">
            <div className="absolute right-[-10%] top-[-20%] opacity-20 pointer-events-none">
              <OrbCore size={250} label="AI" />
            </div>
            <div className="relative z-10 max-w-md">
              <h2 className="font-display text-2xl text-foreground tracking-wide mb-2">Ready to prove your skills?</h2>
              <p className="text-sm font-body text-muted-foreground mb-6">
                Start a new AI-driven mock interview to practice for your next big role, or take a real evaluation initiated by your recruiter.
              </p>
              <div className="flex flex-wrap gap-4">
                <GlowButton onClick={() => navigate("/setup")} variant="cyan" className="flex items-center gap-2">
                  <Play className="w-4 h-4 fill-primary" /> Start New Interview
                </GlowButton>
                <GlowButton onClick={() => navigate("/practice")} variant="purple" className="flex items-center gap-2">
                  Code Practice Lab
                </GlowButton>
                <GlowButton onClick={() => navigate("/resume-scan")} variant="pink" className="flex items-center gap-2">
                  Resume Scanner
                </GlowButton>
              </div>
            </div>
          </GlassPanel>

          {/* Quick Stats */}
          <GlassPanel className="p-6 flex flex-col justify-between">
            <div>
              <span className="font-display text-[10px] text-muted-foreground tracking-widest uppercase">Career Metrics</span>
              <div className="mt-4 flex items-center gap-3">
                <Activity className="w-5 h-5 text-primary" />
                <div>
                  <div className="text-xl font-display text-foreground">{sessions.length}</div>
                  <div className="text-[9px] font-body text-muted-foreground uppercase">Interviews Taken</div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3">
               <CheckCircle2 className="w-5 h-5 text-emerald-400" />
               <div>
                  <div className="text-xl font-display text-foreground">
                    {sessions.filter(s => s.status === "completed").length}
                  </div>
                  <div className="text-[9px] font-body text-muted-foreground uppercase">Completed Evaluations</div>
                </div>
            </div>
          </GlassPanel>
        </motion.div>

        {/* History List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-display text-sm tracking-wider text-muted-foreground uppercase">Interview History</h3>
          </div>

          <div className="space-y-3">
            {isLoading ? (
              <GlassPanel className="p-8 text-center text-sm font-body text-muted-foreground">
                Syncing with neural core...
              </GlassPanel>
            ) : sessions.length === 0 ? (
              <GlassPanel className="p-8 text-center text-sm font-body text-muted-foreground flex flex-col items-center">
                <FileText className="w-8 h-8 opacity-20 mb-3" />
                No interviews recorded yet. Start one above.
              </GlassPanel>
            ) : (
              sessions.map((session, i) => (
                <GlassPanel
                  key={session.id}
                  glow={session.status === "completed" ? "cyan" : "none"}
                  className="p-4 cursor-pointer hover:scale-[1.01] transition-transform"
                >
                  <div className="flex items-center justify-between" onClick={() => session.status === "completed" ? navigate(`/evaluation/${session.id}`) : navigate(`/setup?resume=${session.id}`)}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <span className="font-display text-xs text-primary">{session.is_mock ? "M" : "R"}</span>
                      </div>
                      <div>
                        <h4 className="font-display text-sm text-foreground tracking-wider">
                          {session.role_applied_for || "General Assessment"} {session.is_mock ? "(Mock)" : ""}
                        </h4>
                        <p className="text-[10px] font-body text-muted-foreground uppercase tracking-widest">
                          ID: SSN-{session.id.toString().padStart(4, "0")} • {session.mode} • {session.difficulty}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      {session.overall_score && (
                        <div className="text-right hidden sm:block">
                          <span className="font-display text-lg text-primary text-glow-cyan">{session.overall_score.toFixed(0)}</span>
                          <p className="text-[9px] font-body text-muted-foreground uppercase">Overall Score</p>
                        </div>
                      )}
                      
                      <span className={`px-2.5 py-1 rounded text-[9px] font-display tracking-widest uppercase border ${getStatusColor(session.status)}`}>
                        {session.status.replace("_", " ")}
                      </span>
                      
                      <button
                        onClick={(e) => handleDelete(e, session.id)}
                        className="p-1.5 rounded-md hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors mr-2"
                        title="Delete Interview"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </GlassPanel>
              ))
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default CandidateDashboard;
