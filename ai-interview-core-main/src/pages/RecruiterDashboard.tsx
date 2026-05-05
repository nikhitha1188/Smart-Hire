import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "@/components/ParticleField";
import GlassPanel from "@/components/GlassPanel";
import GlowButton from "@/components/GlowButton";
import HudFrame from "@/components/HudFrame";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";
import { CandidateStatus, Candidate } from "@/data/mockCandidates";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Clock,
  LogOut,
  ChevronRight,
  BarChart3,
} from "lucide-react";

const statusConfig: Record<CandidateStatus, { label: string; color: string; bg: string; border: string }> = {
  pending: {
    label: "PENDING",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    border: "border-yellow-400/30",
  },
  interviewed: {
    label: "INTERVIEWED",
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/30",
  },
  hired: {
    label: "HIRED",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/30",
  },
  rejected: {
    label: "REJECTED",
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
  },
};

/** Map backend interview status to frontend CandidateStatus */
const mapBackendStatus = (backendStatus: string | null | undefined): CandidateStatus => {
  switch (backendStatus) {
    case "interviewed":
      return "interviewed";
    case "hired":
      return "hired";
    case "rejected":
      return "rejected";
    case "pending":
    default:
      return "pending";
  }
};

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<CandidateStatus | "all">("all");

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await api.get('/report/candidates');
        // Map backend users to frontend candidate structure
        const mapped: Candidate[] = response.data.map((u: any) => ({
          id: `C-${u.id.toString().padStart(4, '0')}`,
          name: u.name,
          role: "Smart Hire Candidate",
          status: mapBackendStatus(u.interview_status),
          appliedDate: new Date().toLocaleDateString(),
          avatar: u.name.substring(0, 2).toUpperCase(),
          scores: null,
          aiRecommendation: u.interview_status === "interviewed" ? "Review" : "Pending"
        }));
        setCandidates(mapped);
      } catch (err) {
        console.error("Failed to fetch candidates:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.role.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === "all" || c.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [candidates, search, filterStatus]);

  const stats = useMemo(() => ({
    total: candidates.length,
    pending: candidates.filter((c) => c.status === "pending").length,
    interviewed: candidates.filter((c) => c.status === "interviewed").length,
    hired: candidates.filter((c) => c.status === "hired").length,
    rejected: candidates.filter((c) => c.status === "rejected").length,
  }), [candidates]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(268_100%_50%/0.04)_0%,_transparent_60%)]" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-6 md:px-8 py-4 glass-panel rounded-none border-x-0 border-t-0"
        >
          <div className="flex items-center gap-4">
            <span className="font-display text-xs text-secondary tracking-[0.3em] text-glow-purple">
              Smart Hire RECRUITER
            </span>
            <span className="text-[10px] font-body text-muted-foreground hidden md:inline">
              ▪ {user?.organization?.toUpperCase() || "COMPANY"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse-glow" />
              <span className="text-[10px] font-display text-foreground tracking-wider hidden sm:inline">
                {user?.name?.toUpperCase()}
              </span>
              <span className="text-[9px] font-body px-2 py-0.5 rounded tracking-widest uppercase bg-secondary/10 text-secondary border border-secondary/30">
                RECRUITER
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md border border-destructive/30 text-destructive/60 hover:text-destructive hover:border-destructive/60 hover:shadow-[0_0_15px_hsl(340_100%_50%/0.2)] transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </motion.div>

        <div className="flex-1 p-4 md:p-6 space-y-5 max-w-7xl mx-auto w-full">
          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-5 gap-3"
          >
            {[
              { label: "Total Applicants", value: stats.total, icon: Users, color: "text-foreground" },
              { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-400" },
              { label: "Interviewed", value: stats.interviewed, icon: BarChart3, color: "text-primary" },
              { label: "Hired", value: stats.hired, icon: UserCheck, color: "text-emerald-400" },
              { label: "Rejected", value: stats.rejected, icon: UserX, color: "text-destructive" },
            ].map((s, i) => (
              <GlassPanel key={s.label} className="p-4" delay={0.1 + i * 0.05}>
                <div className="flex items-center gap-3">
                  <s.icon className={`w-4 h-4 ${s.color} flex-shrink-0`} />
                  <div>
                    <span className={`font-display text-lg ${s.color}`}>{s.value}</span>
                    <p className="text-[9px] font-body text-muted-foreground tracking-widest uppercase mt-0.5">
                      {s.label}
                    </p>
                  </div>
                </div>
              </GlassPanel>
            ))}
          </motion.div>

          {/* Search + Filter bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary/50" />
              <input
                type="text"
                placeholder="Search candidates by name, role, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-lg font-body text-sm text-foreground bg-background/60 backdrop-blur-sm border border-secondary/20 focus:border-secondary/50 focus:shadow-[0_0_15px_hsl(268_100%_50%/0.15)] placeholder:text-muted-foreground/50 outline-none transition-all duration-300"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "pending", "interviewed", "hired", "rejected"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2 rounded-lg font-display text-[9px] tracking-widest uppercase border transition-all cursor-pointer ${
                    filterStatus === s
                      ? "border-secondary/60 bg-secondary/10 text-secondary shadow-[0_0_15px_hsl(268_100%_50%/0.2)]"
                      : "border-border/40 text-muted-foreground hover:border-secondary/30"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Candidate list */}
          <div className="space-y-3">
            {isLoading ? (
              <GlassPanel className="p-8 text-center" delay={0.4}>
                <p className="text-muted-foreground font-body text-sm">Loading candidates from database...</p>
              </GlassPanel>
            ) : filtered.length === 0 ? (
              <GlassPanel className="p-8 text-center" delay={0.4}>
                <p className="text-muted-foreground font-body text-sm">No candidates match your search or your organization has 0 candidates.</p>
              </GlassPanel>
            ) : (
              filtered.map((candidate, i) => {
                const sc = statusConfig[candidate.status];
                return (
                  <motion.div
                    key={candidate.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.07 }}
                  >
                    <GlassPanel
                      className="p-4 md:p-5 cursor-pointer hover:scale-[1.01] transition-transform"
                      glow={candidate.status === "hired" ? "cyan" : candidate.status === "rejected" ? "pink" : "none"}
                      delay={0}
                    >
                      <div
                        className="flex items-center gap-4"
                        onClick={() => navigate(`/recruiter/candidate/${candidate.id}`)}
                      >
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full bg-secondary/10 border border-secondary/30 flex items-center justify-center flex-shrink-0">
                          <span className="font-display text-xs text-secondary">{candidate.avatar}</span>
                        </div>
  
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display text-sm text-foreground tracking-wider">
                              {candidate.name}
                            </span>
                            <span className="text-[9px] font-body text-muted-foreground">
                              {candidate.id}
                            </span>
                          </div>
                          <p className="text-[10px] font-body text-muted-foreground mt-0.5 truncate">
                            {candidate.role} • Applied {candidate.appliedDate}
                          </p>
                        </div>
  
                        {/* Score */}
                        <div className="hidden md:flex items-center gap-4">
                          {candidate.scores ? (
                            <HudFrame label="Score" className="px-4 py-2 !p-3">
                              <span
                                className={`font-display text-lg ${
                                  candidate.scores.overall >= 80
                                    ? "text-primary text-glow-cyan"
                                    : candidate.scores.overall >= 60
                                    ? "text-yellow-400"
                                    : "text-destructive"
                                }`}
                              >
                                {candidate.scores.overall}
                              </span>
                            </HudFrame>
                          ) : (
                            <span className="text-[10px] font-body text-muted-foreground/50 italic">
                              Pending evaluation
                            </span>
                          )}
                        </div>
  
                        {/* Status badge */}
                        <span
                          className={`px-3 py-1 rounded text-[9px] font-display tracking-widest ${sc.color} ${sc.bg} border ${sc.border}`}
                        >
                          {sc.label}
                        </span>
  
                        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      </div>
                    </GlassPanel>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
