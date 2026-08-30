import { useEffect, useRef, useState } from "react";
import { color, space, font } from "../../tokens";
import { Navbar } from "../../organisms/Navbar/Navbar";
import { Button } from "../../atoms/Button/Button";
import { Entity, createEntity, regenerateTraits } from "../../game/entity";
import { updateEntity } from "../../game/behavior";
import { drawCritter } from "../../lib/sprites/render";

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 420;
const INITIAL_PET_COUNT = 8;

function spawnEntity(): Entity {
  return createEntity(
    40 + Math.random() * (CANVAS_WIDTH - 80),
    60 + Math.random() * (CANVAS_HEIGHT - 120)
  );
}

// Demonstrates the multi-pet engine: N procedurally-generated critters,
// each with its own traits, position, behavior state, and animation clock,
// running simultaneously on one shared canvas. This replaces the "one AI
// image per pet, one pet at a time" pipeline with a runtime that natively
// supports a whole room of independently-alive companions.
export function PetsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const entitiesRef = useRef<Entity[]>(
    Array.from({ length: INITIAL_PET_COUNT }, spawnEntity)
  );
  const [count, setCount] = useState(entitiesRef.current.length);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let raf = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const entities = entitiesRef.current;
      const bounds = { width: CANVAS_WIDTH, height: CANVAS_HEIGHT };
      for (const entity of entities) {
        updateEntity(entity, dt, bounds, entities);
      }

      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = color.surface;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const sorted = [...entities].sort((a, b) => a.y - b.y);
      for (const entity of sorted) {
        drawCritter(ctx, entity.traits, entity.animState, entity.clock, entity.x, entity.y);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const addPet = () => {
    entitiesRef.current = [...entitiesRef.current, spawnEntity()];
    setCount(entitiesRef.current.length);
  };

  const removePet = () => {
    if (entitiesRef.current.length === 0) return;
    entitiesRef.current = entitiesRef.current.slice(0, -1);
    setCount(entitiesRef.current.length);
  };

  const regenerateAll = () => {
    entitiesRef.current.forEach((entity) => regenerateTraits(entity));
  };

  return (
    <div style={{ minHeight: "100vh", background: color.bg }}>
      <Navbar title="Pets Playground" />
      <div style={{ padding: space.xl, display: "flex", flexDirection: "column", gap: space.md }}>
        <div style={{ display: "flex", gap: space.sm, alignItems: "center" }}>
          <Button onClick={addPet}>+ Pet</Button>
          <Button variant="secondary" onClick={removePet}>
            - Pet
          </Button>
          <Button variant="secondary" onClick={regenerateAll}>
            Regenerate traits
          </Button>
          <span style={{ fontFamily: font.family, fontSize: font.size.sm, color: color.textMuted }}>
            {count} pets, each independently generated and animated
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{ borderRadius: 12, border: `1px solid ${color.border}` }}
        />
      </div>
    </div>
  );
}
