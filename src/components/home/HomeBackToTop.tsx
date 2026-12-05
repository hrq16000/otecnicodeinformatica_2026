import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useOverlayObstructed } from "@/components/ConsentBanner";

export function HomeBackToTop() {
  const [visible, setVisible] = useState(false);
  const obstructed = useOverlayObstructed(visible);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 600);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  function goToTop() {
    const reducedMotion = typeof window.matchMedia !== "function" || window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches || document.documentElement.dataset.reducedMotion === "true";
    document
      .querySelector<HTMLElement>(
        '[data-home-local-first="active"] [data-testid="site-header"] a[href="/"]',
      )
      ?.focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  if (!visible || obstructed) return null;
  return (
    <button
      type="button"
      className="home-back-to-top"
      aria-label="Voltar ao topo"
      onClick={goToTop}
    >
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  );
}
