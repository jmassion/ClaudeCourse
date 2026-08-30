import { Entity } from "./entity";

export interface Bounds {
  width: number;
  height: number;
}

const GREET_RADIUS = 42;
const MARGIN = 24;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function distance(a: Entity, b: Entity): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// One independent behavior tick per entity per frame. There's no shared
// "the pet" singleton state anywhere — this is what makes running many pets
// at once a non-event instead of a special mode: it's just calling this once
// per entity in a loop.
export function updateEntity(entity: Entity, dt: number, bounds: Bounds, others: Entity[]): void {
  entity.clock += dt;
  entity.behaviorTimer -= dt;

  const neighbor = others.find(
    (other) => other !== entity && distance(entity, other) < GREET_RADIUS
  );

  if (neighbor && entity.behavior !== "greet") {
    entity.behavior = "greet";
    entity.animState = "wave";
    entity.behaviorTimer = 1.1 + Math.random() * 0.6;
  } else if (entity.behaviorTimer <= 0) {
    advanceBehavior(entity, bounds);
  }

  if (entity.behavior === "wander") {
    const dx = entity.targetX - entity.x;
    const dy = entity.targetY - entity.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      entity.x += (dx / d) * entity.speed * dt;
      entity.y += (dy / d) * entity.speed * dt;
    } else {
      entity.behaviorTimer = Math.min(entity.behaviorTimer, 0.2);
    }
  }
}

function advanceBehavior(entity: Entity, bounds: Bounds): void {
  const roll = Math.random();
  if (entity.behavior === "wander" || entity.behavior === "greet") {
    if (roll < 0.15) {
      entity.behavior = "sleep";
      entity.animState = "sleep";
      entity.behaviorTimer = 2 + Math.random() * 3;
    } else {
      entity.behavior = "idle";
      entity.animState = "idle";
      entity.behaviorTimer = 1 + Math.random() * 2;
    }
    return;
  }

  // idle or sleep -> wander to a new random point within bounds
  entity.behavior = "wander";
  entity.animState = "walk";
  entity.targetX = clamp(entity.x + (Math.random() - 0.5) * 180, MARGIN, bounds.width - MARGIN);
  entity.targetY = clamp(entity.y + (Math.random() - 0.5) * 120, MARGIN, bounds.height - MARGIN);
  entity.behaviorTimer = 2 + Math.random() * 3;
}
