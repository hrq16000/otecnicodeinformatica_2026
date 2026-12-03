import { useEffect, useRef } from "react";

/** Native 3D projection on a bounded 2D canvas. Static SVG is the initial SSR
 * artwork and the reduced-motion/touch fallback. No perpetual render loop. */
export function CinematicCore() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = host.current;
    const target = canvas.current;
    if (!el || !target || typeof window.matchMedia !== "function") return;
    const motion = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let raf = 0;
    let visible = false;
    let x = 0,
      y = 0;
    let rect: DOMRect | undefined;
    const draw = () => {
      raf = 0;
      if (!motion.matches || !visible || document.hidden) return;
      const ctx = target.getContext("2d");
      if (!ctx) return;
      rect = el.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (
        target.width !== Math.round(width * dpr) ||
        target.height !== Math.round(height * dpr)
      ) {
        target.width = Math.round(width * dpr);
        target.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const progress = Math.max(
        0,
        Math.min(1, (0 - rect.top) / Math.max(1, rect.height)),
      );
      const unit = Math.min(width / 290, height / 225);
      const a = Math.PI / 4 + x * 0.24 + progress * 0.35;
      const project = (px: number, py: number, pz: number) => {
        const u = px * Math.cos(a) - py * Math.sin(a);
        const v = px * Math.sin(a) + py * Math.cos(a);
        return [
          width * 0.5 + u * unit,
          height * 0.57 + (v * (0.46 + y * 0.1) - pz) * unit,
        ];
      };
      const polygon = (points: number[][], fill: string, stroke: string) => {
        ctx.beginPath();
        points.forEach(([px, py], i) =>
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py),
        );
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      };
      for (let level = 0; level < 4; level++) {
        const size = 88 - level * 15;
        const z = level * (13 + progress * 15);
        const pts = [
          [-size, -size],
          [size, -size],
          [size, size],
          [-size, size],
        ].map(([px, py]) => project(px, py, z));
        polygon(
          pts,
          level === 3 ? "#12635d" : "#071e2b",
          level === 3 ? "#c6fff0" : "#56c4b5",
        );
        if (level === 0) {
          ctx.strokeStyle = "#40ead2";
          for (let pin = -6; pin <= 6; pin++) {
            const d = pin * 12;
            for (const [sx, sy, ex, ey] of [
              [d, -size, d, -size - 12],
              [d, size, d, size + 12],
              [-size, d, -size - 12, d],
              [size, d, size + 12, d],
            ]) {
              const [px, py] = project(sx, sy, z);
              const [qx, qy] = project(ex, ey, z);
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(qx, qy);
              ctx.stroke();
            }
          }
        }
      }
      const top = 3 * (13 + progress * 15);
      const core = 25;
      polygon(
        [
          [-core, -core],
          [core, -core],
          [core, core],
          [-core, core],
        ].map(([px, py]) => project(px, py, top)),
        "#8af7d9",
        "#e7fff5",
      );
      el.dataset.rendered = "true";
    };
    const schedule = () => {
      if (!raf && visible && motion.matches && !document.hidden)
        raf = requestAnimationFrame(draw);
    };
    const reset = () => {
      x = 0;
      y = 0;
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (!rect || event.pointerType !== "mouse") return;
      x = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
      );
      y = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1),
      );
      schedule();
    };
    const syncMotion = () => {
      if (!motion.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        delete el.dataset.rendered;
      } else schedule();
    };
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    observer.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", syncMotion);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", syncMotion);
    };
  }, []);
  return (
    <div ref={host} className="oti-core" aria-hidden="true">
      <svg
        className="oti-core__static"
        viewBox="0 0 320 240"
        fill="none"
        focusable="false"
      >
        <path
          d="M160 156 32 99 160 42l128 57-128 57Z"
          fill="#071e2b"
          stroke="#54c6b4"
        />
        <path
          d="M160 170 32 113V99l128 57 128-57v14l-128 57Z"
          fill="#102d39"
          stroke="#54c6b4"
        />
        <path
          d="m160 128-103-46 103-46 103 46-103 46Z"
          fill="#10333d"
          stroke="#6ae8d0"
        />
        <path
          d="m160 94-78-35 78-35 78 35-78 35Z"
          fill="#176056"
          stroke="#b5ffe8"
        />
        <path
          d="m160 69-29-13 29-13 29 13-29 13Z"
          fill="#a0f9db"
          stroke="#e4fff1"
        />
        <path
          d="m42 122-16 6m36 4-16 6m36 4-16 6m36 4-16 6m154-36 16 6m-36 4 16 6m-36 4 16 6m-36 4 16 6"
          stroke="#56ddca"
          strokeWidth="2"
        />
        <path
          d="M160 170v28M32 113 8 123m280-10 24 10"
          stroke="#56ddca"
          strokeDasharray="4 6"
        />
      </svg>
      <canvas
        ref={canvas}
        width={320}
        height={240}
        className="oti-core__canvas"
      />
      <span className="oti-core__label">OTI / NÚCLEO TÉCNICO</span>
    </div>
  );
}
