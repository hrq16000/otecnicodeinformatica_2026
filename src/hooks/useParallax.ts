import { useEffect, type RefObject } from "react";
import { useMotionPolicy } from "@/components/MotionProvider";

/**
 * API legada: sem listener de scroll e sem leitura de layout.
 * Somente decoração explicitamente inerte. Prefira ScrollScene em código novo.
 */
export function useParallax(root?: RefObject<HTMLElement | null>) {
  const { desktopFine } = useMotionPolicy();
  useEffect(() => {
    if (!desktopFine) return;
    const scope = root ? root.current : document;
    if (!scope) return;
    const selector = '[data-parallax][aria-hidden="true"][inert]';
    const elements = Array.from(scope.querySelectorAll<HTMLElement>(selector));
    if (scope instanceof HTMLElement && scope.matches(selector)) elements.push(scope);
    elements.forEach((element) => { element.dataset.otiParallax = "true"; });
    return () => elements.forEach((element) => { delete element.dataset.otiParallax; });
  }, [desktopFine, root]);
}
