// Procedural animation: every state is a closed-form function of time, not
// a set of pre-rendered frames. That's what makes adding a new animation
// state (or running hundreds of independently-phased instances of one) free
// — there's no atlas to regenerate or row to re-QA, just a new pose function.

export type AnimationState =
  | "idle"
  | "walk"
  | "wave"
  | "jump"
  | "sleep"
  | "talk"
  | "celebrate";

export interface Pose {
  bobY: number;
  squash: number;
  tilt: number;
  armRaise: number;
  eyeClosed: boolean;
  mouthOpen: boolean;
}

const IDENTITY_POSE: Pose = {
  bobY: 0,
  squash: 1,
  tilt: 0,
  armRaise: 0,
  eyeClosed: false,
  mouthOpen: false,
};

// `t` is a per-entity clock (seconds), intentionally never reset to 0 in
// sync across entities — see game/entity.ts — so identical traits+state
// still don't look like a synchronized animatronic troupe.
export function getPose(state: AnimationState, t: number): Pose {
  switch (state) {
    case "idle":
      return {
        ...IDENTITY_POSE,
        bobY: Math.sin(t * 2) * 1.5,
        tilt: Math.sin(t * 1.3) * 0.03,
      };
    case "walk":
      return {
        ...IDENTITY_POSE,
        bobY: Math.abs(Math.sin(t * 6)) * 3,
        squash: 1 + Math.sin(t * 6) * 0.04,
        tilt: Math.sin(t * 6) * 0.08,
      };
    case "wave":
      return {
        ...IDENTITY_POSE,
        bobY: Math.sin(t * 2),
        armRaise: Math.max(0, Math.sin(t * 8)),
      };
    case "jump": {
      const phase = (t * 3) % (Math.PI * 2);
      const height = Math.max(0, Math.sin(phase)) * 14;
      return {
        ...IDENTITY_POSE,
        bobY: -height,
        squash: 1 - Math.sin(phase) * 0.15,
      };
    }
    case "sleep":
      return {
        ...IDENTITY_POSE,
        bobY: Math.sin(t) * 1,
        tilt: 0.15,
        eyeClosed: true,
      };
    case "talk":
      return {
        ...IDENTITY_POSE,
        bobY: Math.sin(t * 2),
        mouthOpen: Math.sin(t * 10) > 0,
      };
    case "celebrate":
      return {
        ...IDENTITY_POSE,
        bobY: Math.abs(Math.sin(t * 8)) * 6,
        squash: 1 + Math.sin(t * 8) * 0.08,
        tilt: Math.sin(t * 8) * 0.15,
        armRaise: 1,
        mouthOpen: true,
      };
  }
}
