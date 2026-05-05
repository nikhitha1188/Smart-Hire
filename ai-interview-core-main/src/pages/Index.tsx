import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlowButton from "@/components/GlowButton";
import TypewriterText from "@/components/TypewriterText";
import OrbCore from "@/components/OrbCore";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [headlineDone, setHeadlineDone] = useState(false);

  const isRecruiter = user?.role === "recruiter";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <ParticleField />

      {/* Radial gradient background layers */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(185_100%_50%/0.05)_0%,_transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(268_100%_50%/0.08)_0%,_transparent_50%)]" />

      {/* Scan line overlay */}
      <div className="absolute inset-0 scanline opacity-30 pointer-events-none" />

      {/* Top-right user badge & logout */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="fixed top-4 right-6 z-20 flex items-center gap-3"
      >
        <div className="glass-panel px-4 py-2 flex items-center gap-3">
          <span className={`w-2 h-2 rounded-full ${isRecruiter ? "bg-secondary" : "bg-primary"} animate-pulse-glow`} />
          <div className="flex flex-col">
            <span className="text-[10px] font-display text-foreground tracking-wider">
              {user?.name?.toUpperCase()}
            </span>
            <span className={`text-[9px] font-body tracking-widest uppercase ${isRecruiter ? "text-secondary" : "text-primary"}`}>
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="ml-2 p-1.5 rounded-md border border-destructive/30 text-destructive/60 hover:text-destructive hover:border-destructive/60 hover:shadow-[0_0_15px_hsl(340_100%_50%/0.2)] transition-all cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-3 h-3" />
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative z-10 flex flex-col items-center gap-8 px-6 text-center"
      >
        {/* Central orb */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8, type: "spring", bounce: 0.3 }}
        >
          <OrbCore size={180} label="Smart Hire" />
        </motion.div>

        {/* Status line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-2 text-[11px] font-body text-muted-foreground tracking-widest uppercase"
        >
          <span className={`w-2 h-2 rounded-full ${isRecruiter ? "bg-secondary" : "bg-primary"} animate-pulse-glow`} />
          <span>
            AI Interview System v3.7 — Welcome, {user?.name}
            <span className={`ml-2 px-2 py-0.5 rounded text-[9px] font-display tracking-wider ${
              isRecruiter
                ? "bg-secondary/10 text-secondary border border-secondary/30"
                : "bg-primary/10 text-primary border border-primary/30"
            }`}>
              {user?.role?.toUpperCase()}
            </span>
          </span>
        </motion.div>

        {/* Headline */}
        <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight max-w-4xl">
          <TypewriterText
            text={isRecruiter ? "Command Your Talent Pipeline" : "Enter the Future of AI Interviews"}
            speed={50}
            onComplete={() => setHeadlineDone(true)}
          />
        </h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={headlineDone ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-sm text-muted-foreground max-w-xl font-body leading-relaxed"
        >
          {isRecruiter
            ? "Monitor interviews, analyze candidate performance, and make data-driven hiring decisions with AI-powered insights."
            : "Multimodal evaluation powered by neural networks. Voice analysis. Code assessment. Real-time behavioral scoring."
          }
        </motion.p>

        {/* CTA — role-dependent */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={headlineDone ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex gap-4 flex-wrap justify-center"
        >
          {isRecruiter ? (
            <>
              <GlowButton variant="purple" onClick={() => navigate("/recruiter/dashboard")}>
                Manage Candidates
              </GlowButton>
              <GlowButton variant="cyan" onClick={() => navigate("/recruiter/dashboard")}>
                View Applicants
              </GlowButton>
            </>
          ) : (
            <>
              <GlowButton variant="cyan" onClick={() => navigate("/dashboard")}>
                Candidate Dashboard
              </GlowButton>
            </>
          )}
        </motion.div>

        {/* Bottom HUD stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={headlineDone ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
          className="flex gap-8 mt-8 text-[10px] font-body text-muted-foreground tracking-widest uppercase"
        >
          {(isRecruiter
            ? [
                { label: "Candidates Evaluated", value: "12,847" },
                { label: "Open Positions", value: "38" },
                { label: "Active Sessions", value: "42" },
              ]
            : [
                { label: "Candidates Evaluated", value: "12,847" },
                { label: "AI Accuracy", value: "97.3%" },
                { label: "Active Sessions", value: "42" },
              ]
          ).map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <span className={`text-sm font-display ${isRecruiter ? "text-secondary text-glow-purple" : "text-primary text-glow-cyan"}`}>{stat.value}</span>
              <span>{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
};

export default Index;
