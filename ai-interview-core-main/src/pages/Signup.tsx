import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import OrbCore from "@/components/OrbCore";
import TypewriterText from "@/components/TypewriterText";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Mail, Lock, User, Building2, ShieldCheck, Briefcase } from "lucide-react";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [role, setRole] = useState<UserRole>("candidate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [organization, setOrganization] = useState("");
  const [candidateType, setCandidateType] = useState<"student" | "job_seeker">("job_seeker");
  const [targetRole, setTargetRole] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!organization) {
      setError("Organization name is required");
      return;
    }
    if (role === "candidate" && !targetRole) {
      setError("Please specify your target role");
      return;
    }
    
    setIsLoading(true);
    try {
      await signup(name, email, password, role, organization, candidateType, targetRole);
      navigate(role === "candidate" ? "/" : "/recruiter/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Registration failed. Node may be offline or identity in use.");
    } finally {
      setIsLoading(false);
    }
  };

  const isCyan = role === "candidate";

  const inputClass = `
    w-full h-11 pl-10 pr-4 rounded-lg font-body text-sm text-foreground
    bg-background/60 backdrop-blur-sm
    border ${isCyan ? "border-primary/20 focus:border-primary/50 focus:shadow-[0_0_15px_hsl(185_100%_50%/0.15)]" : "border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)]"}
    placeholder:text-muted-foreground/50
    outline-none transition-all duration-300
  `;

  const iconClass = `absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isCyan ? "text-primary/50" : "text-secondary/50"}`;

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <ParticleField />

      {/* Radial glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(268_100%_50%/0.05)_0%,_transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_hsl(185_100%_50%/0.06)_0%,_transparent_50%)]" />
      <div className="absolute inset-0 scanline opacity-20 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.2 }}
        className="relative z-10 w-full max-w-md px-4 my-8"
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
          <div className="flex justify-center mb-4">
            <OrbCore size={70} label="S" />
          </div>

          {/* Status line */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isCyan ? "bg-primary" : "bg-secondary"} animate-pulse-glow`} />
            <span className="text-[10px] font-body text-muted-foreground tracking-widest uppercase">
              New Agent Registration
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-xl text-center text-foreground mb-5 tracking-wider">
            <TypewriterText text="Create Account" speed={60} />
          </h1>

          {/* Role toggle */}
          <div className="flex gap-2 mb-5">
            <button
              type="button"
              onClick={() => setRole("candidate")}
              className={`
                flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-display text-[11px] tracking-widest uppercase
                border transition-all duration-300 cursor-pointer
                ${role === "candidate"
                  ? "border-primary/60 bg-primary/10 text-primary shadow-[0_0_25px_hsl(185_100%_50%/0.3)] text-glow-cyan"
                  : "border-border/40 bg-transparent text-muted-foreground hover:border-primary/30 hover:text-primary/60"
                }
              `}
            >
              <User className="w-3.5 h-3.5" />
              Candidate
            </button>
            <button
              type="button"
              onClick={() => setRole("recruiter")}
              className={`
                flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-display text-[11px] tracking-widest uppercase
                border transition-all duration-300 cursor-pointer
                ${role === "recruiter"
                  ? "border-secondary/60 bg-secondary/10 text-secondary shadow-[0_0_25px_hsl(268_100%_50%/0.3)] text-glow-purple"
                  : "border-border/40 bg-transparent text-muted-foreground hover:border-secondary/30 hover:text-secondary/60"
                }
              `}
            >
              <Building2 className="w-3.5 h-3.5" />
              Recruiter
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Full Name */}
            <div className="relative">
              <User className={iconClass} />
              <input
                id="signup-name"
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className={iconClass} />
              <input
                id="signup-email"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Organization — Required for Both */}
            <div className="relative">
              <Building2 className={iconClass} />
              <input
                id="signup-organization"
                type="text"
                placeholder={role === "recruiter" ? "Organization Name" : "Recruiting Organization"}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Candidate Extra Fields */}
            <AnimatePresence>
              {role === "candidate" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCandidateType("student")}
                      className={`flex-1 py-2 text-[10px] font-display tracking-widest uppercase border rounded-lg transition-all ${
                        candidateType === "student" ? "bg-primary/20 border-primary text-primary shadow-[0_0_15px_hsl(185_100%_50%/0.2)]" : "border-border/40 text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setCandidateType("job_seeker")}
                      className={`flex-1 py-2 text-[10px] font-display tracking-widest uppercase border rounded-lg transition-all ${
                        candidateType === "job_seeker" ? "bg-primary/20 border-primary text-primary shadow-[0_0_15px_hsl(185_100%_50%/0.2)]" : "border-border/40 text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      Job Seeker
                    </button>
                  </div>
                  <div className="relative">
                    <Briefcase className={iconClass} />
                    <input
                      id="signup-target-role"
                      type="text"
                      placeholder="Target Role (e.g., Backend Developer)"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Password */}
            <div className="relative">
              <Lock className={iconClass} />
              <input
                id="signup-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <ShieldCheck className={iconClass} />
              <input
                id="signup-confirm-password"
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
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
              type="submit"
              variant={isCyan ? "cyan" : "purple"}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 text-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {isLoading ? "Encoding Identity..." : (role === "candidate" ? "Register as Candidate" : "Register as Recruiter")}
            </GlowButton>
          </form>

          {/* Footer link */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-[11px] text-muted-foreground font-body mt-5"
          >
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className={`${isCyan ? "text-primary" : "text-secondary"} underline underline-offset-4 cursor-pointer transition-all font-display tracking-wider`}
            >
              LOG IN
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
            <span className={`${isCyan ? "text-primary/50" : "text-secondary/50"}`}>
              {role === "candidate" ? "Candidate Portal" : "Recruiter Portal"}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
};

export default Signup;
