import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import HudFrame from "@/components/HudFrame";
import { useAuth } from "@/contexts/AuthContext";
import { Brain, FileText, Mic, Code2, BarChart3, Zap, LogOut } from "lucide-react";

const allModules = [
  { icon: FileText, label: "Resume Scan", status: "Analyzed", color: "text-primary" as const, progress: 92, roles: ["candidate", "recruiter"] },
  { icon: Mic, label: "Voice Module", status: "Ready", color: "text-primary" as const, progress: 100, roles: ["candidate", "recruiter"] },
  { icon: Code2, label: "Code Lab", status: "Standby", color: "text-secondary" as const, progress: 0, roles: ["candidate", "recruiter"] },
  { icon: BarChart3, label: "AI Insights", status: "Processing", color: "text-secondary" as const, progress: 67, roles: ["recruiter"] },
  { icon: Brain, label: "Neural Eval", status: "Calibrating", color: "text-primary" as const, progress: 45, roles: ["recruiter"] },
  { icon: Zap, label: "Live Session", status: "Available", color: "text-primary" as const, progress: 100, roles: ["candidate", "recruiter"] },
];

const CommandCenter = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isRecruiter = user?.role === "recruiter";
  const modules = allModules.filter((m) => m.roles.includes(user?.role ?? "candidate"));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(268_100%_50%/0.06)_0%,_transparent_60%)]" />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 gap-8">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-0 left-0 right-0 flex items-center justify-between px-8 py-4 glass-panel rounded-none border-x-0 border-t-0 z-20"
        >
          <span className="font-display text-xs text-primary tracking-[0.3em] text-glow-cyan">Smart Hire COMMAND</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isRecruiter ? "bg-secondary" : "bg-primary"} animate-pulse-glow`} />
              <span className="text-[10px] font-display text-foreground tracking-wider">{user?.name?.toUpperCase()}</span>
              <span className={`text-[9px] font-body px-2 py-0.5 rounded tracking-widest uppercase ${
                isRecruiter
                  ? "bg-secondary/10 text-secondary border border-secondary/30"
                  : "bg-primary/10 text-primary border border-primary/30"
              }`}>
                {user?.role}
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground font-body">SESSION: SH-7842</span>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md border border-destructive/30 text-destructive/60 hover:text-destructive hover:border-destructive/60 hover:shadow-[0_0_15px_hsl(340_100%_50%/0.2)] transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </motion.div>

        {/* Central orb */}
        <OrbCore size={140} label="CORE" />

        {/* Module ring */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl w-full">
          {modules.map((mod, i) => (
            <GlassPanel key={mod.label} glow={i % 2 === 0 ? "cyan" : "purple"} delay={i * 0.1} className="p-5 cursor-pointer hover:scale-105 transition-transform">
              <div className="flex items-start gap-3">
                <mod.icon className={`w-5 h-5 ${mod.color} flex-shrink-0`} />
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-display text-[11px] text-foreground tracking-wider">{mod.label}</span>
                  <span className="text-[10px] text-muted-foreground font-body">{mod.status}</span>
                  {/* Progress bar */}
                  <div className="h-[2px] w-full bg-muted rounded-full mt-1">
                    <motion.div
                      className={`h-full rounded-full ${i % 2 === 0 ? "bg-primary" : "bg-secondary"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${mod.progress}%` }}
                      transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                    />
                  </div>
                </div>
              </div>
            </GlassPanel>
          ))}
        </div>

        {/* Action row */}
        <div className="flex gap-4 flex-wrap justify-center mt-4">
          <GlowButton variant="cyan" onClick={() => navigate("/interview")}>
            {isRecruiter ? "Monitor Interview" : "Launch Interview"}
          </GlowButton>
          <GlowButton variant="purple" onClick={() => navigate("/code-lab")}>
            Code Lab
          </GlowButton>
          <GlowButton variant="pink" onClick={() => navigate("/evaluation")}>
            View Report
          </GlowButton>
        </div>

        {/* Bottom HUD info */}
        <HudFrame label="System Telemetry" className="max-w-2xl w-full mt-4">
          <div className="flex justify-between text-[10px] font-body text-muted-foreground">
            <span>CPU: 23% ▪ GPU: 47% ▪ MEM: 8.2GB</span>
            <span>Latency: 12ms ▪ Uptime: 99.97%</span>
          </div>
        </HudFrame>
      </div>
    </div>
  );
};

export default CommandCenter;
