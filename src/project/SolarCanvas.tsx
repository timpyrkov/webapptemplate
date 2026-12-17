"use client";
/** The animation area: a canvas that fills the top of the main panel. Click a body to select it. */
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { sweepPerFrame } from "@/layout/lib/animation";
import { usePlaybackTime } from "@/layout/playback";
import { useTheme } from "@/layout/theme/ThemeProvider";
import { BODIES, BODY, SCENE_RADIUS, type Body } from "./bodies";
import { useSimulation } from "./SimulationProvider";

interface Drawn { id: string; x: number; y: number; r: number }

/** Fixed pseudo-random background stars, in 0..1 coordinates. */
const STARS = Array.from({ length: 160 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: r(1), y: r(2), s: r(3) * 1.1 + 0.3, a: r(4) * 0.6 + 0.2 };
});

/** Radians per frame above which a body is drawn smeared instead of as a jumping dot. */
const BLUR_FROM = 0.3;

const angle = (b: Body, days: number) => b.phase + (b.period ? (2 * Math.PI * days) / b.period : 0);

export function SolarCanvas() {
  const { t } = useI18n();
  const { palette, mode } = useTheme();
  const { selected, setSelected, settings, zoom } = useSimulation();
  const { time: days, step } = usePlaybackTime();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawn = useRef<Drawn[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    // Drawn on the next frame: the theme writes its colours to :root in an effect that runs after this one.
    const frame = requestAnimationFrame(() => {
      const c = canvas.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx || !size.w || !size.h) return;
      const dpr = window.devicePixelRatio || 1;
      if (c.width !== Math.round(size.w * dpr)) c.width = Math.round(size.w * dpr);
      if (c.height !== Math.round(size.h * dpr)) c.height = Math.round(size.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.w, size.h);

      const css = getComputedStyle(document.documentElement);
      const v = (name: string) => css.getPropertyValue(name).trim();
      const [starCol, orbitCol, labelCol, accent] = [v("--neutral-8"), v("--neutral-5"), v("--neutral-9"), v("--primary-1")];

      for (const s of STARS) {
        ctx.globalAlpha = s.a;
        ctx.fillStyle = starCol;
        ctx.fillRect(s.x * size.w, s.y * size.h, s.s, s.s);
      }
      ctx.globalAlpha = 1;

      const cx = size.w / 2, cy = size.h / 2;
      const fit = (Math.min(size.w, size.h) / 2) / SCENE_RADIUS;
      const scale = fit * zoom;
      // bodies grow slower than distances, so zooming in separates crowded orbits
      const bodyScale = Math.min(Math.max(fit, 0.6), 1.6) * settings.size * Math.sqrt(zoom);
      const pos: Record<string, { x: number; y: number }> = { sun: { x: cx, y: cy } };
      const out: Drawn[] = [];

      for (const b of BODIES) {
        if (b.kind === "moon" && !settings.moons) continue;
        let x = cx, y = cy, orbitR = 0;
        const parent = b.parent ? pos[b.parent] : pos.sun;
        if (b.kind === "planet") orbitR = b.orbit * scale;
        if (b.kind === "moon") orbitR = (BODY[b.parent!].radius + b.orbit) * bodyScale;
        const a = angle(b, days);
        if (b.kind !== "star") {
          x = parent.x + orbitR * Math.cos(a);
          y = parent.y - orbitR * Math.sin(a);
        }
        pos[b.id] = { x, y };
        // Faster than the eye can follow at this frame rate: smear along the path swept since the last frame.
        const sweep = sweepPerFrame(b.period, step);
        const blurred = sweep > BLUR_FROM;

        if (settings.orbits && orbitR) {
          ctx.strokeStyle = orbitCol;
          ctx.lineWidth = 1;
          ctx.globalAlpha = b.kind === "moon" ? 0.45 : 0.8;
          ctx.beginPath(); ctx.arc(parent.x, parent.y, orbitR, 0, 2 * Math.PI); ctx.stroke();
          ctx.globalAlpha = 1;
        }

        const r = Math.max(b.radius * bodyScale, 1);
        if (b.kind === "star") {
          const glow = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6);
          // fade to the same colour at zero alpha: "transparent" is transparent black and greys the glow on light themes
          glow.addColorStop(0, b.color); glow.addColorStop(1, `${b.color}00`);
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 2 * Math.PI); ctx.fill();
        }
        if (b.ring) {
          ctx.strokeStyle = b.color; ctx.lineWidth = Math.max(1, r * 0.25); ctx.globalAlpha = 0.7;
          ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.7, -0.35, 0, 2 * Math.PI); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (blurred) {
          // canvas y points down, so canvas angle = -a; the trail runs back to where the body was a frame ago
          const back = -a + Math.sign(b.period) * sweep;
          ctx.strokeStyle = b.color; ctx.lineWidth = 2 * r; ctx.lineCap = "round";
          ctx.globalAlpha = 0.25 + 0.35 * (1 - sweep / (2 * Math.PI));
          ctx.beginPath(); ctx.arc(parent.x, parent.y, orbitR, Math.min(-a, back), Math.max(-a, back)); ctx.stroke();
          ctx.lineCap = "butt";
        }
        // the dot fades as the smear lengthens; past half a turn per frame its position means nothing
        ctx.globalAlpha = blurred ? Math.max(0, 1 - sweep / Math.PI) : 1;
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
        ctx.globalAlpha = 1;

        if (b.id === selected) {
          ctx.strokeStyle = accent; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 2 * Math.PI); ctx.stroke();
        }
        if (settings.labels && (b.kind !== "moon" || b.id === selected)) {
          ctx.fillStyle = b.id === selected ? accent : labelCol;
          ctx.font = `${b.kind === "moon" ? 10 : 11}px ${css.getPropertyValue("--font-ui") || "system-ui"}, system-ui, sans-serif`;
          ctx.fillText(t(`demo.body.${b.id}.name`), x + r + 4, y - r - 2);
        }
        out.push({ id: b.id, x, y, r });
      }
      drawn.current = out;
    });
    return () => cancelAnimationFrame(frame);
  }, [days, step, size, zoom, settings, selected, palette, mode, t]);

  const onClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const [mx, my] = [e.clientX - box.left, e.clientY - box.top];
    let best: Drawn | null = null, bestD = Infinity;
    for (const d of drawn.current) {
      const dist = Math.hypot(d.x - mx, d.y - my);
      if (dist <= Math.max(d.r + 4, 9) && dist < bestD) { best = d; bestD = dist; }
    }
    setSelected(best ? best.id : null);
  };

  return (
    <div ref={wrap} className="sky">
      <canvas ref={canvas} onClick={onClick} role="img" aria-label={t("demo.canvas")} />
    </div>
  );
}
