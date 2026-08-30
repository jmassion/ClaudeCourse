import { color } from "../../tokens";

// Deterministic PRNG (mulberry32) so a seed always reproduces the same
// critter — no external service, no cost, no wait, infinitely repeatable.
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type BodyShape = "round" | "tall" | "wide";
export type EyeStyle = "dot" | "wide" | "sleepy";
export type EarStyle = "round" | "pointy" | "none";
export type Pattern = "solid" | "spots" | "stripes";

export interface CritterTraits {
  seed: number;
  bodyShape: BodyShape;
  bodyColor: string;
  accentColor: string;
  eyeStyle: EyeStyle;
  earStyle: EarStyle;
  hasTail: boolean;
  pattern: Pattern;
  scale: number;
}

// Palette is derived from design-system tokens plus a handful of extra hues
// so critters stay visually part of the same system as the rest of the UI
// without every one of them being a monochrome clone.
const palette = [
  color.primary,
  color.success,
  color.danger,
  "#ffb454",
  "#54c7ff",
  "#ff8ad8",
  color.textMuted,
];

function pick<T>(rng: () => number, options: readonly T[]): T {
  return options[Math.floor(rng() * options.length)];
}

export function generateTraits(seed: number): CritterTraits {
  const rng = mulberry32(seed);
  const bodyColor = pick(rng, palette);
  let accentColor = pick(rng, palette);
  if (accentColor === bodyColor) {
    accentColor = palette[(palette.indexOf(bodyColor) + 1) % palette.length];
  }
  return {
    seed,
    bodyShape: pick(rng, ["round", "tall", "wide"] as const),
    bodyColor,
    accentColor,
    eyeStyle: pick(rng, ["dot", "wide", "sleepy"] as const),
    earStyle: rng() > 0.25 ? pick(rng, ["round", "pointy"] as const) : "none",
    hasTail: rng() > 0.4,
    pattern: pick(rng, ["solid", "spots", "stripes"] as const),
    scale: 0.85 + rng() * 0.35,
  };
}
