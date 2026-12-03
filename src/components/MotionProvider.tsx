import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { motion } from "@/lib/motion";
import "./motion/engine.css";

export const MOTION_PREFERENCE_QUERY = "(prefers-reduced-motion: no-preference)";
export const MOTION_DESKTOP_QUERY = `(min-width: ${motion.intensity.desktopMinWidth}px) and (hover: hover) and (pointer: fine)`;

export interface MotionPolicy {
  ready: boolean;
  reducedMotion: boolean;
  desktopFine: boolean;
}

const STATIC: MotionPolicy = { ready: false, reducedMotion: true, desktopFine: false };
const MotionContext = createContext<MotionPolicy>(STATIC);
export const useMotionPolicy = () => useContext(MotionContext);
export const useReducedMotion = () => useMotionPolicy().reducedMotion;

function subscribe(query: MediaQueryList, listener: () => void): (() => void) | undefined {
  if (typeof query.addEventListener === "function" && typeof query.removeEventListener === "function") {
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }
  if (typeof query.addListener === "function" && typeof query.removeListener === "function") {
    query.addListener(listener);
    return () => query.removeListener(listener);
  }
}

/** SSR e primeira renderização de hidratação compartilham o estado estático. */
export const MotionProvider = ({ children }: { children: ReactNode }) => {
  const [policy, setPolicy] = useState<MotionPolicy>(STATIC);

  useEffect(() => {
    const stops: (() => void)[] = [];
    try {
      if (typeof window.matchMedia !== "function") return;
      const preference = window.matchMedia(MOTION_PREFERENCE_QUERY);
      const desktop = window.matchMedia(MOTION_DESKTOP_QUERY);
      const update = () => setPolicy({
        ready: true,
        reducedMotion: !preference.matches,
        desktopFine: preference.matches && desktop.matches,
      });
      for (const query of [preference, desktop]) {
        const stop = subscribe(query, update);
        if (!stop) {
          stops.forEach((dispose) => dispose());
          return;
        }
        stops.push(stop);
      }
      update();
    } catch {
      stops.forEach((dispose) => dispose());
      setPolicy(STATIC);
      return;
    }
    return () => stops.forEach((dispose) => dispose());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-reduced-motion");
    root.dataset.reducedMotion = String(policy.reducedMotion);
    root.dataset.otiMotion = policy.ready && !policy.reducedMotion ? "enabled" : "static";
    return () => {
      if (previous === null) root.removeAttribute("data-reduced-motion");
      else root.setAttribute("data-reduced-motion", previous);
      root.removeAttribute("data-oti-motion");
    };
  }, [policy.ready, policy.reducedMotion]);

  return <MotionContext.Provider value={policy}>{children}</MotionContext.Provider>;
};

export default MotionProvider;
