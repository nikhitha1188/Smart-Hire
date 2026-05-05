import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import TypewriterText from "@/components/TypewriterText";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Mail, Lock, Building2 } from "lucide-react";

const RecruiterLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const role: UserRole = "recruiter";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    
    setIsLoading(true);
    try {
      await login(email, password, role);
      navigate("/recruiter/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Authentication system failure. Check credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <ParticleField />

      {/* Radial glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(185_100%_50%/0.05)_0%,_transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(268_100%_50%/0.08)_0%,_transparent_50%)]" />
      <div className="absolute inset-0 scanline opacity-20 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.2 }}
        className="relative z-10 w-full max-w-md px-4"
      >
        <GlassPanel glow="purple" className="p-8 relative overflow-hidden">
          <motion.div
            className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-secondary/20 to-transparent"
            animate={{ top: ["0%", "100%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />

          <div className="flex justify-center mb-6">
            <OrbCore size={80} label="R" />
          </div>

          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse-glow" />
            <span className="text-[10px] font-body text-muted-foreground tracking-widest uppercase">
              Recruiter Secure Portal
            </span>
          </div>

          <h1 className="font-display text-xl text-center text-foreground mb-6 tracking-wider">
            <TypewriterText text="Recruiter Login" speed={60} />
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/50" />
              <input
                id="recruiter-login-email"
                type="email"
                placeholder="Work Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-lg font-body text-sm text-foreground bg-background/60 backdrop-blur-sm border border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)] placeholder:text-muted-foreground/50 outline-none transition-all duration-300"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/50" />
              <input
                id="recruiter-login-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-lg font-body text-sm text-foreground bg-background/60 backdrop-blur-sm border border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)] placeholder:text-muted-foreground/50 outline-none transition-all duration-300"
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-destructive text-xs font-body text-center"
              >
                {error}
              </motion.p>
            )}

            <GlowButton
              variant="purple"
              onClick={() => {}}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 text-xs"
            >
              <Building2 className="w-3.5 h-3.5" />
              {isLoading ? "Authenticating..." : "Enter Workspace"}
            </GlowButton>
          </form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-[11px] text-muted-foreground font-body mt-6"
          >
            Are you a candidate?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-primary hover:text-glow-cyan underline underline-offset-4 cursor-pointer transition-all font-display tracking-wider"
            >
              CANDIDATE LOGIN
            </button>
          </motion.p>
        </GlassPanel>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center mt-4"
        >
          <div className="flex items-center gap-4 text-[9px] font-body text-muted-foreground/50 tracking-widest uppercase">
            <span>Smart Hire v3.7</span>
            <span>•</span>
            <span>Encrypted</span>
            <span>•</span>
            <span className="text-secondary/50">Recruiter Portal</span>
          </div>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
};

export default RecruiterLogin;
