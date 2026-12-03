import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionPolicy } from "@/components/MotionProvider";
import { motion } from "@/lib/motion";

export interface RouteTransitionProps {
  routeKey: string;
  children: ReactNode;
  className?: string;
  /** Opt-in em regiões editoriais, nunca no shell global ou contêiner de overlays. */
  enabled?: boolean;
}

/** Sem key no wrapper: preserva estado e foco. O progresso real segue RouteProgress. */
export const RouteTransition = ({ routeKey, children, className = "", enabled = false }: RouteTransitionProps) => {
  const { ready, reducedMotion } = useMotionPolicy();
  const previous = useRef(routeKey);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const allowed = enabled && ready && !reducedMotion;
  useEffect(() => {
    const changed = previous.current !== routeKey;
    previous.current = routeKey;
    if (!allowed) { setActiveKey(null); return; }
    if (!changed) return;
    setActiveKey(routeKey);
    const timer = window.setTimeout(() => setActiveKey(null), motion.duration.fast);
    return () => window.clearTimeout(timer);
  }, [routeKey, allowed]);

  return <div className={className} data-oti-route={allowed && activeKey === routeKey ? "active" : undefined}>{children}</div>;
};
