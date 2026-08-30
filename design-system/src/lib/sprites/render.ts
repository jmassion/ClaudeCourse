import { CritterTraits } from "./traits";
import { AnimationState, getPose } from "./animation";

// Renders one critter, in one pose, directly with canvas 2D drawing calls —
// there is no pre-baked spritesheet to generate or QA. The same function
// draws every frame of every animation state for every trait combination,
// so adding a state or a trait dimension is a code change, not a new asset
// pipeline run.
export function drawCritter(
  ctx: CanvasRenderingContext2D,
  traits: CritterTraits,
  state: AnimationState,
  t: number,
  x: number,
  y: number
) {
  const pose = getPose(state, t);
  const s = traits.scale;

  ctx.save();
  ctx.translate(x, y + pose.bobY);
  ctx.rotate(pose.tilt);
  ctx.scale(s, s);

  const w = traits.bodyShape === "wide" ? 46 : traits.bodyShape === "tall" ? 30 : 38;
  const h = (traits.bodyShape === "tall" ? 50 : 36) * pose.squash;

  drawTail(ctx, traits, w, h);
  drawEars(ctx, traits, w, h);
  drawBody(ctx, traits, w, h);
  drawPattern(ctx, traits, w, h);
  drawFace(ctx, traits, w, h, pose);
  drawArm(ctx, traits, w, h, pose);

  ctx.restore();
}

function drawBody(ctx: CanvasRenderingContext2D, traits: CritterTraits, w: number, h: number) {
  ctx.fillStyle = traits.bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPattern(ctx: CanvasRenderingContext2D, traits: CritterTraits, w: number, h: number) {
  if (traits.pattern === "solid") return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = traits.accentColor;
  if (traits.pattern === "spots") {
    const spots = [
      [-w * 0.15, -h * 0.1, w * 0.09],
      [w * 0.18, h * 0.12, w * 0.07],
      [-w * 0.05, h * 0.22, w * 0.06],
    ];
    for (const [sx, sy, r] of spots) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (traits.pattern === "stripes") {
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(i * (w / 5) - 2, -h / 2, 4, h);
    }
  }
  ctx.restore();
}

function drawEars(ctx: CanvasRenderingContext2D, traits: CritterTraits, w: number, h: number) {
  if (traits.earStyle === "none") return;
  ctx.fillStyle = traits.bodyColor;
  const earY = -h / 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    if (traits.earStyle === "pointy") {
      ctx.moveTo(side * w * 0.28, earY + 4);
      ctx.lineTo(side * w * 0.4, earY - h * 0.28);
      ctx.lineTo(side * w * 0.15, earY);
    } else {
      ctx.ellipse(side * w * 0.3, earY + 2, w * 0.12, h * 0.14, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawTail(ctx: CanvasRenderingContext2D, traits: CritterTraits, w: number, h: number) {
  if (!traits.hasTail) return;
  ctx.strokeStyle = traits.accentColor;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.4, h * 0.2);
  ctx.quadraticCurveTo(w * 0.75, h * 0.1, w * 0.7, -h * 0.15);
  ctx.stroke();
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  traits: CritterTraits,
  w: number,
  h: number,
  pose: ReturnType<typeof getPose>
) {
  ctx.fillStyle = "#0b0d12";
  const eyeY = -h * 0.08;
  for (const side of [-1, 1]) {
    const ex = side * w * 0.18;
    if (pose.eyeClosed) {
      ctx.strokeStyle = "#0b0d12";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 4, eyeY);
      ctx.lineTo(ex + 4, eyeY);
      ctx.stroke();
      continue;
    }
    ctx.beginPath();
    if (traits.eyeStyle === "dot") {
      ctx.arc(ex, eyeY, 2.5, 0, Math.PI * 2);
    } else if (traits.eyeStyle === "wide") {
      ctx.arc(ex, eyeY, 4.5, 0, Math.PI * 2);
    } else {
      ctx.ellipse(ex, eyeY + 1, 4, 2, 0, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  const mouthY = h * 0.1;
  ctx.beginPath();
  if (pose.mouthOpen) {
    ctx.ellipse(0, mouthY, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#0b0d12";
    ctx.lineWidth = 1.5;
    ctx.arc(0, mouthY - 2, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  traits: CritterTraits,
  w: number,
  h: number,
  pose: ReturnType<typeof getPose>
) {
  if (pose.armRaise <= 0) return;
  ctx.strokeStyle = traits.bodyColor;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const baseX = w * 0.35;
  const baseY = h * 0.05;
  const raise = pose.armRaise;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(baseX + 6, baseY - h * 0.35 * raise);
  ctx.stroke();
}
