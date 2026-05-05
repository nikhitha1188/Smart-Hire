import { ReactNode } from "react";

interface HudFrameProps {
  children: ReactNode;
  label?: string;
  className?: string;
}

const HudFrame = ({ children, label, className = "" }: HudFrameProps) => (
  <div className={`relative p-4 ${className}`}>
    {/* Corner brackets */}
    <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-primary/50" />
    <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-primary/50" />
    <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-primary/50" />
    <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-primary/50" />
    {label && (
      <div className="absolute -top-3 left-6 px-2 bg-background text-[10px] font-display text-primary/70 tracking-widest uppercase">
        {label}
      </div>
    )}
    {children}
  </div>
);

export default HudFrame;
