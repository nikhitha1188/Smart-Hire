import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

interface GlowButtonProps extends HTMLMotionProps<"button"> {
  children: ReactNode;
  variant?: "cyan" | "purple" | "pink";
  className?: string;
}

const glowMap = {
  cyan: {
    border: "border-primary/40",
    shadow: "shadow-[0_0_20px_hsl(185_100%_50%/0.3)]",
    hoverShadow: "hover:shadow-[0_0_40px_hsl(185_100%_50%/0.5)]",
    text: "text-primary",
    bg: "bg-primary/5",
    hoverBg: "hover:bg-primary/10",
  },
  purple: {
    border: "border-secondary/40",
    shadow: "shadow-[0_0_20px_hsl(268_100%_50%/0.3)]",
    hoverShadow: "hover:shadow-[0_0_40px_hsl(268_100%_50%/0.5)]",
    text: "text-secondary",
    bg: "bg-secondary/5",
    hoverBg: "hover:bg-secondary/10",
  },
  pink: {
    border: "border-destructive/40",
    shadow: "shadow-[0_0_20px_hsl(340_100%_50%/0.3)]",
    hoverShadow: "hover:shadow-[0_0_40px_hsl(340_100%_50%/0.5)]",
    text: "text-destructive",
    bg: "bg-destructive/5",
    hoverBg: "hover:bg-destructive/10",
  },
};

const GlowButton = ({ children, variant = "cyan", className = "", ...props }: GlowButtonProps) => {
  const s = glowMap[variant];
  return (
    <motion.button
      whileHover={{ scale: props.disabled ? 1 : 1.05 }}
      whileTap={{ scale: props.disabled ? 1 : 0.97 }}
      className={`
        relative px-8 py-3 rounded-lg font-display text-sm tracking-widest uppercase
        border ${s.border} ${s.shadow} ${props.disabled ? '' : s.hoverShadow} ${s.text} ${s.bg} ${props.disabled ? '' : s.hoverBg}
        backdrop-blur-sm transition-all duration-300
        ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default GlowButton;
