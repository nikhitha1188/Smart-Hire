import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import TypewriterText from "@/components/TypewriterText";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Mail, Lock, User, Building2 } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const role: UserRole = "candidate";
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
      navigate(role === "candidate" ? "/" : "/recruiter/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Authentication system failure. Check credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const isCyan = true;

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
        {/* Main card */}
        <GlassPanel
          glow={isCyan ? "cyan" : "purple"}
          className="p-8 relative overflow-hidden"
        >
          {/* Scan line inside card */}
          <motion.div
            className={`absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent ${isCyan ? "via-primary/20" : "via-secondary/20"} to-transparent`}
            animate={{ top: ["0%", "100%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          />

          {/* Orb branding */}
          <div className="flex justify-center mb-6">
            <OrbCore size={80} label="S" />
          </div>

          {/* Status line */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isCyan ? "bg-primary" : "bg-secondary"} animate-pulse-glow`} />
            <span className="text-[10px] font-body text-muted-foreground tracking-widest uppercase">
              Secure Authentication Portal
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-xl text-center text-foreground mb-6 tracking-wider">
            <TypewriterText text="System Login" speed={60} />
          </h1>

          {/* Role toggle removed - candidates use this page, recruiters use /recruiter/login */}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isCyan ? "text-primary/50" : "text-secondary/50"}`} />
              <input
                id="login-email"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`
                  w-full h-11 pl-10 pr-4 rounded-lg font-body text-sm text-foreground
                  bg-background/60 backdrop-blur-sm
                  border ${isCyan ? "border-primary/20 focus:border-primary/50 focus:shadow-[0_0_15px_hsl(185_100%_50%/0.15)]" : "border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)]"}
                  placeholder:text-muted-foreground/50
                  outline-none transition-all duration-300
                `}
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isCyan ? "text-primary/50" : "text-secondary/50"}`} />
              <input
                id="login-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`
                  w-full h-11 pl-10 pr-4 rounded-lg font-body text-sm text-foreground
                  bg-background/60 backdrop-blur-sm
                  border ${isCyan ? "border-primary/20 focus:border-primary/50 focus:shadow-[0_0_15px_hsl(185_100%_50%/0.15)]" : "border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)]"}
                  placeholder:text-muted-foreground/50
                  outline-none transition-all duration-300
                `}
              />
            </div>

            {/* Error */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-destructive text-xs font-body text-center"
              >
                {error}
              </motion.p>
            )}

            {/* Submit */}
            <GlowButton
              variant={isCyan ? "cyan" : "purple"}
              onClick={() => {}}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 text-xs"
            >
              <Lock className="w-3.5 h-3.5" />
              {isLoading ? "Authenticating..." : "Enter Portal"}
            </GlowButton>
          </form>

          {/* Footer link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-[11px] text-muted-foreground font-body mt-6"
          >
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-primary hover:text-glow-cyan underline underline-offset-4 cursor-pointer transition-all font-display tracking-wider"
            >
              SIGN UP
            </button>
            <br /><br />
            Are you a recruiter?{" "}
            <button
              onClick={() => navigate("/recruiter/login")}
              className="text-secondary hover:text-glow-purple underline underline-offset-4 cursor-pointer transition-all font-display tracking-wider"
            >
              RECRUITER LOGIN
            </button>
          </motion.p>
        </GlassPanel>

        {/* Bottom HUD info */}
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
            <span className="text-primary/50">
              Candidate Portal
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
};

export default Login;
