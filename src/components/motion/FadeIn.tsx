import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion, staggerDelay } from "@/lib/motion";
import { useMotionPolicy } from "@/components/MotionProvider";

export interface RevealProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  index?: number;
  /** Compatibilidade legada. O conteúdo semântico não sofre deslocamento. */
  y?: number;
  as?: ElementType;
  trigger?: "mount" | "intersection";
  delay?: number;
  enabled?: boolean;
}
export type FadeInProps = RevealProps;

/** Uma única primitiva: conteúdo sempre visível, sem deslocar controles ou ocultar texto. */
export function Reveal({
  children, index = 0, y: _legacyY, as: Tag = "div", trigger = "intersection",
  delay, enabled = true, className, style, ...rest
}: RevealProps) {
  const { ready, reducedMotion } = useMotionPolicy();
  const target = useRef<HTMLElement>(null);
  const played = useRef(false);
  const [active, setActive] = useState(false);
  const allowed = enabled && ready && !reducedMotion;
  const delayMs = delay === undefined ? staggerDelay(index) :
    Number.isFinite(delay) ? Math.max(0, Math.min(delay, (motion.stagger.maxItems - 1) * motion.stagger.step)) : 0;

  useEffect(() => {
    if (!allowed) {
      setActive(false);
      return;
    }
    if (played.current) return;
    const play = () => { played.current = true; setActive(true); };
    if (trigger === "mount") { play(); return; }
    const element = target.current;
    if (!element || typeof IntersectionObserver !== "function") return;
    let observer: IntersectionObserver | undefined;
    let live = true;
    let firstEntry = true;
    try {
      observer = new IntersectionObserver((entries) => {
        if (!live) return;
        const entry = entries.find((item) => item.target === element);
        if (!entry) return;
        const initiallyVisible = firstEntry && entry.isIntersecting;
        firstEntry = false;
        if (!entry.isIntersecting) return;
        if (initiallyVisible) played.current = true;
        else play();
        observer?.disconnect();
      }, { threshold: 0.1 });
      observer.observe(element);
    } catch {
      observer?.disconnect();
    }
    return () => { live = false; observer?.disconnect(); };
  }, [allowed, trigger]);

  useEffect(() => {
    if (!active || !allowed) return;
    const timer = window.setTimeout(() => setActive(false), delayMs + motion.duration.fast);
    return () => window.clearTimeout(timer);
  }, [active, allowed, delayMs]);

  return (
    <Tag {...rest} ref={target} className={cn("oti-motion-reveal", className)}
      data-oti-reveal={allowed && active ? "active" : undefined}
      style={{ ...style, "--oti-motion-delay": `${delayMs}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** API histórica com o mesmo DOM; apenas o trigger padrão difere de Reveal. */
export function FadeIn(props: FadeInProps) {
  return <Reveal trigger="mount" {...props} />;
}
export default FadeIn;
