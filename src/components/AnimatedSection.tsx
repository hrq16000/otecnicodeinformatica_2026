import { type ReactNode } from "react";
import { Reveal } from "./motion/FadeIn";

export interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Compatibilidade: os três nomes usam o mesmo reveal estável e sutil. */
  animation?: "fade-up" | "fade-in" | "fade-soft";
}

export const AnimatedSection = ({ children, className, delay }: AnimatedSectionProps) => (
  <Reveal trigger="intersection" className={className} delay={delay}>{children}</Reveal>
);
