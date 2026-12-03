import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { clampMotion, durationFor, motion, staggerDelay } from "./motion";

describe("tokens F1", () => {
  it("preserva durações existentes e neutraliza qualquer duração reduzida", () => {
    expect(motion.duration).toEqual({ instant: 100, fast: 160, normal: 220, slow: 300 });
    for (const key of Object.keys(motion.duration) as (keyof typeof motion.duration)[]) {
      expect(durationFor(key, true)).toBe(0);
      expect(durationFor(key, false)).toBe(motion.duration[key]);
    }
  });
  it("mantém tokens sincronizados com o CSS isolado e o override local", () => {
    const css = readFileSync(new URL("../components/motion/engine.css", import.meta.url), "utf8");
    for (const [name, value] of Object.entries(motion.duration)) {
      expect(css).toContain(`--oti-motion-${name}: ${value}ms;`);
    }
    for (const [name, value] of Object.entries(motion.ease)) {
      expect(css).toContain(`--oti-motion-${name}: ${value};`);
    }
    expect(css).toContain(`--oti-motion-stagger-max: ${motion.stagger.maxItems};`);
    expect(css).toContain(`--oti-motion-tilt-max: ${motion.intensity.tiltMaxDeg}deg;`);
    expect(css).toContain(`min-width: ${motion.intensity.desktopMinWidth}px`);
    expect(css).toContain('html[data-reduced-motion="true"]');
    expect(css).not.toMatch(/opacity:\s*0(?:[;}]|\s)/);
  });

  it("limita o stagger a seis itens e 200ms, inclusive parâmetros legados", () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => staggerDelay(i))).toEqual([0, 40, 80, 120, 160, 200]);
    expect(staggerDelay(6)).toBe(0);
    expect(staggerDelay(7, 500, 100)).toBe(0);
    expect(staggerDelay(5, 500)).toBe(200);
    for (const value of [-1, NaN, Infinity, 1.5]) expect(staggerDelay(value)).toBe(0);
  });
  it("limita a intensidade e evita valores não finitos", () => {
    expect(clampMotion(30, 3)).toBe(3);
    expect(clampMotion(-40, 3)).toBe(-3);
    expect(clampMotion(1.5, 3)).toBe(1.5);
    expect(clampMotion(NaN, 3)).toBe(0);
    expect(clampMotion(1, -3)).toBe(0);
  });
});
