/**
 * Sun, planets and their main moons. `orbit` and `radius` are display sizes (compressed so all
 * eight planets fit on one screen); `period` is the real sidereal period in days (negative =
 * retrograde). `distance` and `km` are real values shown in the details panel.
 * Names and descriptions are in the i18n files: demo.body.<id>.name / .desc
 */
export type BodyKind = "star" | "planet" | "moon";

export interface Body {
  id: string;
  kind: BodyKind;
  parent?: string;
  color: string;
  /** display radius, px at size 1 */
  radius: number;
  /** display orbit radius: planets in scene units (fits 400), moons in px beyond the planet's edge */
  orbit: number;
  /** sidereal period, days */
  period: number;
  /** real distance from the parent: AU for planets, km for moons */
  distance: number;
  /** real mean radius, km */
  km: number;
  /** starting angle, radians */
  phase: number;
  ring?: boolean;
}

export const BODIES: Body[] = [
  { id: "sun", kind: "star", color: "#ffcc4d", radius: 14, orbit: 0, period: 0, distance: 0, km: 696_000, phase: 0 },
  { id: "mercury", kind: "planet", color: "#a8a29a", radius: 2.6, orbit: 40, period: 87.97, distance: 0.387, km: 2_440, phase: 0.4 },
  { id: "venus", kind: "planet", color: "#e8c27a", radius: 4, orbit: 62, period: 224.7, distance: 0.723, km: 6_052, phase: 2.1 },
  { id: "earth", kind: "planet", color: "#4f8fe0", radius: 4.2, orbit: 88, period: 365.26, distance: 1, km: 6_371, phase: 4.0 },
  { id: "moon", kind: "moon", parent: "earth", color: "#c9c9c9", radius: 1.4, orbit: 6, period: 27.32, distance: 384_400, km: 1_737, phase: 0 },
  { id: "mars", kind: "planet", color: "#d0603a", radius: 3.3, orbit: 118, period: 686.98, distance: 1.524, km: 3_390, phase: 5.3 },
  { id: "phobos", kind: "moon", parent: "mars", color: "#9b8c7d", radius: 1, orbit: 3, period: 0.319, distance: 9_376, km: 11, phase: 0 },
  { id: "deimos", kind: "moon", parent: "mars", color: "#b3a593", radius: 1, orbit: 6, period: 1.263, distance: 23_463, km: 6, phase: 2 },
  { id: "jupiter", kind: "planet", color: "#d8a878", radius: 9, orbit: 178, period: 4_332.59, distance: 5.203, km: 69_911, phase: 1.2 },
  { id: "io", kind: "moon", parent: "jupiter", color: "#e8d25a", radius: 1.5, orbit: 4, period: 1.769, distance: 421_700, km: 1_822, phase: 0 },
  { id: "europa", kind: "moon", parent: "jupiter", color: "#d9cbb0", radius: 1.4, orbit: 8, period: 3.551, distance: 671_034, km: 1_561, phase: 1.5 },
  { id: "ganymede", kind: "moon", parent: "jupiter", color: "#a99c8c", radius: 1.8, orbit: 12, period: 7.155, distance: 1_070_412, km: 2_634, phase: 3 },
  { id: "callisto", kind: "moon", parent: "jupiter", color: "#7d6f63", radius: 1.7, orbit: 17, period: 16.689, distance: 1_882_709, km: 2_410, phase: 4.5 },
  { id: "saturn", kind: "planet", color: "#e3c88f", radius: 8, orbit: 238, period: 10_759.22, distance: 9.537, km: 58_232, phase: 3.6, ring: true },
  { id: "rhea", kind: "moon", parent: "saturn", color: "#cfcac2", radius: 1.2, orbit: 9, period: 4.518, distance: 527_108, km: 764, phase: 1 },
  { id: "titan", kind: "moon", parent: "saturn", color: "#e0a64a", radius: 1.8, orbit: 15, period: 15.945, distance: 1_221_870, km: 2_575, phase: 4 },
  { id: "uranus", kind: "planet", color: "#9fdde3", radius: 6, orbit: 300, period: 30_688.5, distance: 19.19, km: 25_362, phase: 0.8 },
  { id: "titania", kind: "moon", parent: "uranus", color: "#c2b8ad", radius: 1.2, orbit: 5, period: 8.706, distance: 435_910, km: 789, phase: 0 },
  { id: "oberon", kind: "moon", parent: "uranus", color: "#a89c92", radius: 1.2, orbit: 9, period: 13.463, distance: 583_520, km: 761, phase: 2.5 },
  { id: "neptune", kind: "planet", color: "#4c6ee6", radius: 5.8, orbit: 360, period: 60_190, distance: 30.07, km: 24_622, phase: 5.9 },
  { id: "triton", kind: "moon", parent: "neptune", color: "#d7c9c0", radius: 1.4, orbit: 6, period: -5.877, distance: 354_759, km: 1_353, phase: 0 },
];

export const BODY = Object.fromEntries(BODIES.map((b) => [b.id, b])) as Record<string, Body>;
/** Scene radius that must fit in the canvas: Neptune's orbit plus a margin. */
export const SCENE_RADIUS = 385;
/** Days in a year. */
export const YEAR = 365.25;
/** Length of the time bar: one Neptune year. */
export const MAX_DAYS = BODY.neptune.period;
