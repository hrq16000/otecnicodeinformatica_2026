/** Tokens do motor existente. Os valores CSS correspondentes vivem em motion/engine.css. */
export const motion = {
  duration: { instant: 100, fast: 160, normal: 220, slow: 300 },
  ease: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    enter: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    spring: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  distance: { light: 4, normal: 8, parallaxMax: 12 },
  intensity: { revealOpacity: 0.98, tiltMaxDeg: 3, desktopMinWidth: 1024 },
  stagger: { step: 40, maxItems: 6 },
} as const;

export type MotionDuration = keyof typeof motion.duration;
export const durationFor = (key: MotionDuration, reducedMotion: boolean) =>
  reducedMotion ? 0 : motion.duration[key];

/** Mantém a assinatura legada; índices fora do orçamento não recebem atraso. */
export function staggerDelay(index: number, step: number = motion.stagger.step, max: number = motion.stagger.maxItems) {
  if (!Number.isInteger(index) || index < 0 || !Number.isFinite(max) || index >= Math.min(max, motion.stagger.maxItems)) return 0;
  return index * (Number.isFinite(step) ? Math.max(0, Math.min(step, motion.stagger.step)) : 0);
}

export function clampMotion(value: number, limit: number) {
  return Number.isFinite(value) && Number.isFinite(limit) && limit >= 0
    ? Math.max(-limit, Math.min(limit, value)) : 0;
}
