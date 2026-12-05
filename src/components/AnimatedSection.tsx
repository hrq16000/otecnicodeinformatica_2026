import { type ReactNode, useEffect, useRef } from "react";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  animation?: "fade-up" | "fade-in" | "fade-soft";
}

/**
 * Scroll-triggered animation wrapper using IntersectionObserver.
 * Content is visible during SSR, hydration and unsupported observer states.
 * Only the decorative entrance animates after a successful intersection.
 * Focus, reduced motion and cleanup always restore the static presentation.
 */
export const AnimatedSection = ({
  children,
  className = "",
  delay = 0,
  animation = "fade-up",
}: AnimatedSectionProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof window.matchMedia !== "function" || typeof IntersectionObserver !== "function") return;
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    } catch {
      return; // Optional browser APIs must never break semantic content.
    }
    const reduced = () => mq.matches || document.documentElement.dataset.reducedMotion === "true";
    if (reduced()) return;

    let observer: IntersectionObserver | undefined;
    let entrance: Animation | undefined;
    let stopped = false;
    const restore = () => {
      stopped = true;
      observer?.disconnect();
      entrance?.cancel();
      el.classList.remove("anim-ready", "anim-visible");
      el.style.removeProperty("transition-delay");
    };

    // Keep content in (or already near) the initial viewport entirely static.
    if (el.getBoundingClientRect().top <= window.innerHeight) return;

    try {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (stopped || !entry?.isIntersecting) return;
          observer?.disconnect();
          if (reduced() || el.contains(document.activeElement)) return;
          // Never use the legacy hidden state. A brief opacity-only transition
          // keeps semantic content readable even if animation APIs are absent.
          if (typeof el.animate === "function") {
            try {
              entrance = el.animate([{ opacity: 0.96 }, { opacity: 1 }], {
                duration: 180,
                delay: Math.min(Math.max(delay, 0), 120),
                easing: "ease-out",
              });
            } catch {
              restore();
            }
          }
        },
        { threshold: 0, rootMargin: "0px" },
      );
      observer.observe(el);
    } catch {
      restore();
      return;
    }
    const onFocus = restore;
    const onMotionChange = () => { if (reduced()) onFocus(); };
    el.addEventListener("focusin", onFocus);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onMotionChange);
    } else {
      mq.addListener?.(onMotionChange);
    }
    return () => {
      el.removeEventListener("focusin", onFocus);
      if (typeof mq.removeEventListener === "function") {
        mq.removeEventListener("change", onMotionChange);
      } else {
        mq.removeListener?.(onMotionChange);
      }
      onFocus();
    };
  }, [delay]);

  const animClass = `anim-${animation}`;

  return (
    <div ref={ref} className={`${animClass} ${className}`.trim() || undefined}>
      {children}
    </div>
  );
};
