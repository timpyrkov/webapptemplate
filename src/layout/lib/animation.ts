"use client";
/**
 * Animation timing for projects (see README, "Animation").
 *
 * - `useAnimationLoop` runs one requestAnimationFrame loop. rAF fires once per display refresh
 *   (16.7 ms at 60 Hz, 8.3 ms at 120 Hz) and pauses in hidden tabs; drawing more often than
 *   that is never seen, so the display rate is the ceiling. (The ~4 ms floor people remember
 *   belongs to nested setTimeout/setInterval, which should not drive animation.)
 * - Simulated time advances by real elapsed time × speed, so speed never depends on frame rate.
 * - `createFixedStepper` is for simulations that must integrate in fixed steps (physics):
 *   many steps per drawn frame at high speed (frames are skipped, steps are not), within a
 *   budget; past the budget the steps get longer instead of the simulation slowing down.
 */
import { useEffect, useRef } from "react";

export interface Frame {
  /** Real seconds since the previous frame, at most `maxDt`. */
  dt: number;
  /** rAF timestamp, ms. */
  now: number;
}

export interface LoopOptions {
  /** Cap on frames per second (e.g. 30 to save battery); default: the display rate. */
  maxFps?: number;
  /** Longest frame step, s: after a stall or a hidden tab the animation resumes instead of jumping. */
  maxDt?: number;
}

/** Calls `onFrame` once per display frame while `active`. The callback may change between renders. */
export function useAnimationLoop(onFrame: (f: Frame) => void, active = true, { maxFps, maxDt = 0.1 }: LoopOptions = {}) {
  const cb = useRef(onFrame);
  useEffect(() => { cb.current = onFrame; });
  useEffect(() => {
    if (!active) return;
    const minGap = maxFps ? 1000 / maxFps - 1 : 0;  // 1 ms slack: rAF timestamps jitter
    let last: number | null = null;
    let id = requestAnimationFrame(function tick(now) {
      id = requestAnimationFrame(tick);
      if (last === null) { last = now; return; }
      if (now - last < minGap) return;  // skip this display frame
      const dt = Math.min((now - last) / 1000, maxDt);
      last = now;
      cb.current({ dt, now });
    });
    return () => cancelAnimationFrame(id);
  }, [active, maxFps, maxDt]);
}

export interface StepResult {
  /** Steps run this frame. */
  steps: number;
  /** Length of each step this frame (simulated units); longer than `step` when `coarse`. */
  h: number;
  /** 0..1: how far between the last step and the next one the frame falls; for interpolated drawing. */
  alpha: number;
  /** True when the budget forced longer steps: same speed, less accuracy. */
  coarse: boolean;
}

/**
 * Fixed-step clock. `advance(simDt, step)` runs `step(h)` as many times as `simDt` covers, carrying
 * the remainder to the next frame. At most `maxSteps` run per frame; beyond that each step covers
 * more simulated time, so the effective speed is kept.
 */
export function createFixedStepper({ step, maxSteps = 240 }: { step: number; maxSteps?: number }) {
  let carry = 0;
  return {
    advance(simDt: number, stepFn: (h: number) => void): StepResult {
      carry += Math.max(simDt, 0);
      let n = Math.floor(carry / step);
      let h = step;
      const coarse = n > maxSteps;
      if (coarse) { h = carry / maxSteps; n = maxSteps; }
      for (let i = 0; i < n; i++) stepFn(h);
      carry = coarse ? 0 : carry - n * step;
      return { steps: n, h, alpha: coarse ? 0 : carry / step, coarse };
    },
    reset() { carry = 0; },
  };
}

/**
 * Angle (radians) a body with this period sweeps during one frame. Above about 0.3 rad per frame
 * the eye no longer sees motion, only jumps (and wheel-spoke aliasing); draw a motion-blur arc
 * of this length instead of a dot. Capped at a full turn.
 */
export function sweepPerFrame(period: number, simDtPerFrame: number): number {
  return period ? Math.min((2 * Math.PI * Math.abs(simDtPerFrame)) / Math.abs(period), 2 * Math.PI) : 0;
}
