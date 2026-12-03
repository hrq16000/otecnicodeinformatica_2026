import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";

const REVEAL_SELECTOR = ".reveal-text, .reveal-text-left, .reveal-text-right, .reveal-scale";

/** Classes históricas são estáticas e visíveis. Não rearmar ocultação de títulos ou CTAs. */
export function useRevealOnScroll() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => element.classList.add("revealed"));
  }, [pathname]);
}
