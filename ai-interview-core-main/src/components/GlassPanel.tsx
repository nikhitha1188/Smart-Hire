import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  glow?: "cyan" | "purple" | "pink" | "none";
  hud?: boolean;
  delay?: number;
}

const GlassPanel = ({ children, className = "", glow = "none", hud = false, delay = 0 }: GlassPanelProps) => {
  const glowClass = glow === "cyan" ? "glow-border-cyan" : glow === "purple" ? "glow-border-purple" : glow === "pink" ? "glow-border-pink" : "";
  const hudClass = hud ? "hud-corner" : "";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={`glass-panel ${glowClass} ${hudClass} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default GlassPanel;
