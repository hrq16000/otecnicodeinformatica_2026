import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { clampMotion, motion } from "@/lib/motion";
import { useMotionPolicy } from "@/components/MotionProvider";

export interface DecorativeSceneProps {
  children: ReactNode;
  /** Somente arte decorativa; nunca texto essencial, links ou controles. */
  decorative: ReactNode;
  className?: string;
  decorativeClassName?: string;
  enabled?: boolean;
}
export type ScrollSceneProps = DecorativeSceneProps;
export type TiltCardProps = DecorativeSceneProps;

/** Parallax nativo progressivo. O CSS decide suporte à view timeline. */
export function ScrollScene({ children, decorative, className, decorativeClassName, enabled = true }: ScrollSceneProps) {
  const { desktopFine } = useMotionPolicy();
  return (
    <div className={cn("oti-motion-frame", className)} data-oti-desktop={enabled && desktopFine ? "true" : undefined}>
      <div aria-hidden="true" inert className={cn("oti-motion-decoration oti-motion-scroll", decorativeClassName)}>
        {decorative}
      </div>
      {children}
    </div>
  );
}

/** Nunca inclina o card/CTA: só a camada inerte de decoração. */
export function TiltCard({ children, decorative, className, decorativeClassName, enabled = true }: TiltCardProps) {
  const { desktopFine } = useMotionPolicy();
  const allowed = enabled && desktopFine;
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const pending = useRef<number | null>(null);
  const point = useRef({ x: 0, y: 0 });

  const reset = () => {
    if (pending.current !== null) window.cancelAnimationFrame?.(pending.current);
    pending.current = null;
    layer.current?.style.removeProperty("--oti-tilt-x");
    layer.current?.style.removeProperty("--oti-tilt-y");
  };

  useEffect(() => {
    const element = layer.current;
    if (!allowed) reset();
    return () => {
      if (pending.current !== null) window.cancelAnimationFrame?.(pending.current);
      pending.current = null;
      element?.style.removeProperty("--oti-tilt-x");
      element?.style.removeProperty("--oti-tilt-y");
    };
  }, [allowed]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!allowed || document.documentElement.dataset.reducedMotion === "true" || event.pointerType !== "mouse" || typeof window.requestAnimationFrame !== "function" ||
        typeof window.cancelAnimationFrame !== "function" || frame.current?.contains(document.activeElement)) return;
    point.current = { x: event.clientX, y: event.clientY };
    if (pending.current !== null) return;
    pending.current = window.requestAnimationFrame(() => {
      pending.current = null;
      const rect = frame.current?.getBoundingClientRect();
      const element = layer.current;
      if (!rect?.width || !rect.height || !element) return;
      const max = motion.intensity.tiltMaxDeg;
      const x = clampMotion((0.5 - (point.current.y - rect.top) / rect.height) * 2 * max, max);
      const y = clampMotion(((point.current.x - rect.left) / rect.width - 0.5) * 2 * max, max);
      element.style.setProperty("--oti-tilt-x", `${x}deg`);
      element.style.setProperty("--oti-tilt-y", `${y}deg`);
    });
  };

  return (
    <div ref={frame} className={cn("oti-motion-frame", className)}
      data-oti-desktop={allowed ? "true" : undefined}
      onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset} onFocusCapture={reset}>
      <div ref={layer} aria-hidden="true" inert className={cn("oti-motion-decoration oti-motion-tilt", decorativeClassName)}>
        {decorative}
      </div>
      {children}
    </div>
  );
}
