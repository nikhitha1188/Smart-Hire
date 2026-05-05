import { motion } from "framer-motion";

interface OrbCoreProps {
  size?: number;
  label?: string;
}

const OrbCore = ({ size = 160, label }: OrbCoreProps) => {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-primary/30"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      {/* Middle ring */}
      <motion.div
        className="absolute rounded-full border border-secondary/20"
        style={{ width: size * 0.8, height: size * 0.8 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />
      {/* Core glow */}
      <div
        className="rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center glow-border-cyan"
        style={{ width: size * 0.5, height: size * 0.5 }}
      >
        {label && (
          <span className="font-display text-xs text-primary tracking-wider text-glow-cyan">
            {label}
          </span>
        )}
      </div>
      {/* Orbital dots */}
      {[0, 90, 180, 270].map((deg) => (
        <motion.div
          key={deg}
          className="absolute w-2 h-2 rounded-full bg-primary/60"
          style={{
            top: "50%",
            left: "50%",
            transformOrigin: `0 0`,
          }}
          animate={{ rotate: [deg, deg + 360] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
          <div
            className="w-2 h-2 rounded-full bg-primary"
            style={{ transform: `translate(-50%, -50%) translateX(${size * 0.45}px)` }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default OrbCore;
