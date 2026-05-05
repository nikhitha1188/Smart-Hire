import { motion } from "framer-motion";

interface WaveformProps {
  active?: boolean;
  color?: "cyan" | "purple";
  bars?: number;
}

const Waveform = ({ active = true, color = "cyan", bars = 24 }: WaveformProps) => {
  const colorClass = color === "cyan" ? "bg-primary" : "bg-secondary";

  return (
    <div className="flex items-center justify-center gap-[2px] h-12">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className={`w-[3px] rounded-full ${colorClass}`}
          animate={active ? {
            height: [8, Math.random() * 32 + 8, 8],
          } : { height: 4 }}
          transition={{
            duration: 0.4 + Math.random() * 0.4,
            repeat: active ? Infinity : 0,
            repeatType: "reverse",
            delay: i * 0.05,
          }}
          style={{ height: 4 }}
        />
      ))}
    </div>
  );
};

export default Waveform;
