import { CritterTraits, generateTraits } from "../lib/sprites/traits";
import { AnimationState } from "../lib/sprites/animation";

export type BehaviorState = "idle" | "wander" | "greet" | "sleep";

export interface Entity {
  id: string;
  traits: CritterTraits;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  behavior: BehaviorState;
  animState: AnimationState;
  behaviorTimer: number;
  // Each entity keeps its own animation clock, seeded to a different phase,
  // so N pets with identical traits+state still never look synchronized —
  // a single spritesheet loop can't offer that without per-instance offset
  // tracking, which most sprite runtimes don't bother with.
  clock: number;
}

let nextId = 0;

export function createEntity(x: number, y: number, seed = Date.now() + nextId): Entity {
  const id = `pet-${nextId++}`;
  return {
    id,
    traits: generateTraits(seed),
    x,
    y,
    targetX: x,
    targetY: y,
    speed: 18 + (seed % 25),
    behavior: "idle",
    animState: "idle",
    behaviorTimer: Math.random() * 2,
    clock: Math.random() * 10,
  };
}

export function regenerateTraits(entity: Entity, seed = Date.now() + Math.random() * 1000): void {
  entity.traits = generateTraits(seed);
}
