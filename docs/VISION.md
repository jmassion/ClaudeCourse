# Vision: Claude Front-End Experience v2

The v1 game (now in [`legacy/`](../legacy/)) is retired. This document is the
working roadmap for the rebuild: a canvas-based atomic design system, run by
specialized agents, backed by a swappable database, that grows into a small
game engine with generative image/video layers — and a set of loops that keep
improving the skills and tricks that power it.

This is a long-horizon vision. Nothing below is built in one pass; each phase
should land as its own reviewable slice. Treat the order as priority, not a
rigid gate — phases can overlap once their prerequisites exist.

## Phase 0 — Foundation (this PR)

- Preserve v1 as `legacy/`.
- Stand up `design-system/`: an atomic design system (atoms → molecules →
  organisms → templates → pages) as a real, buildable app, not just folders.
- Define specialized agents (`.claude/agents/`) scoped to one part of the
  system each, so work can be parallelized without one agent trampling
  another's area.
- Research and document the closest prior art for "desktop toy" companions
  (OpenAI's `hatch-pet` skill) as the baseline to refine, not copy.
- Skeleton a Supabase project as the current database backend, behind an
  interface designed to be swapped later.
- Seed a tricks library for interactive video/motion effects.

## Phase 1 — Atomic Design System on Canvas

- `design-system/` is the source of truth for every visual primitive:
  - **Atoms**: buttons, inputs, icons, tokens (color/spacing/type scale).
  - **Molecules**: form fields, cards, list items — atoms composed with intent.
  - **Organisms**: nav bars, panels, HUDs — molecules assembled into UI chunks.
  - **Templates**: page skeletons with layout but no real content.
  - **Pages**: templates + real data.
- A canvas playground (`design-system/src/pages/Canvas`) is the visual
  workbench: drag components onto a pan/zoom surface, inspect props, see
  states (default/hover/active/disabled) side by side.
- Design tokens live in one place (`design-system/src/tokens`) and are the
  only source of color/spacing/type — no ad-hoc values in components.

## Phase 2 — Specialized Agents

Each agent in `.claude/agents/` owns one slice and should be dispatched for
work in its lane instead of one generalist touching everything:

| Agent | Owns |
|---|---|
| `canvas-design-agent` | atoms/molecules/organisms, tokens, Storybook-style docs |
| `database-agent` | Supabase schema, migrations, RLS policies, the swappable data-adapter interface |
| `game-engine-agent` | the runtime loop, entity/component system, input, scene graph |
| `media-pipeline-agent` | image-generation overlay pipeline, video loop/transition generation |
| `desktop-companion-agent` | the desktop toy character skill and its spritesheet pipeline |
| `tricks-library-agent` | curating and expanding the interactive-video tricks library |

## Phase 3 — Self-Evolving Data Layer

- Start on Supabase (Postgres + auth + storage + realtime) — chosen because
  it's a managed, globally-present, mature standard that "just works" without
  us running infrastructure.
- Access goes through one adapter interface (`design-system/src/data/adapter.ts`,
  to be built), not raw Supabase calls scattered through the app. The interface
  is protocol-agnostic (reads/writes/subscribes/queries) so the backend can
  change later without touching feature code.
- "Self-evolving" starts small and honest: migrations are agent-authored and
  reviewed, schema drift is detected automatically, and the adapter layer is
  what would let a future swap (another Postgres host, a different protocol
  entirely) happen without a rewrite. This is a design constraint now, not a
  promise of literal autonomous schema mutation later.

## Phase 4 — Game Engine + Generative Layers

Think of the front end as a game engine with three cooperating layers:

1. **Structure layer** (code + data): layout, component tree, entity state —
   deterministic, versioned, reviewable.
2. **Frame generation** (image model): given the structure layer's layout and
   data, generate the initial visual frame/scene as an overlay — the "art
   pass" on top of the skeleton.
3. **Live refinement** (real-time image model): small, targeted visual edits
   driven by a text instruction file (location + intent) plus the current
   visual composition of components, without regenerating the whole frame.
4. **Motion layer** (video model): looping "aliveness" (idle animation,
   ambient motion), transitions between states/scenes, and other motion
   effects layered on top of the structure + frame.

Each layer should be replaceable independently — swapping the image model
shouldn't require touching the structure layer, and vice versa.

## Phase 5 — Desktop Toy Character Skill

OpenAI ships a skill (`hatch-pet`, in `openai/skills`) that generates
Codex-compatible animated desktop pets, one at a time, via a per-row AI
image-generation + QA pipeline. Findings are in
[`research/desktop-toy-skill.md`](research/desktop-toy-skill.md).

**Status: built, and deliberately not a copy.** `.claude/skills/desktop-companion/`
replaces the AI-image pipeline with a procedural engine
(`design-system/src/lib/sprites/` + `design-system/src/game/`): seeded trait
generation, closed-form pose functions per animation state, and canvas
rendering — all free, instant, and reproducible from a seed, with no
external model call in the default path. Because it's plain code instead of
generated assets, it is natively multi-instance: `design-system/src/pages/Pets/PetsPage.tsx`
runs a whole room of independently-positioned, independently-animated,
independently-behaving pets on one canvas, which is not something the
one-pet-per-overlay baseline supports at all.

What's kept from the baseline: identity consistency across animation states
and small-size readability — both now enforced structurally (one trait
object drives every pose; simple shapes by construction) rather than by
QA-reviewing generated images.

An AI-generated "skin" layer remains a legitimate future addition (Phase 4's
media pipeline, applied as a texture over the procedural silhouette) for
tasks that want a bespoke, non-procedural look — but it's additive, not a
replacement for the default engine.

## Phase 6 — Interactive Video Tricks Library

A living reference (`docs/tricks-library/`) of techniques for making static
UI feel alive: idle loops, hover/press micro-motion, state transitions,
parallax, particle accents. Starts small (see the seeded doc) and is meant to
grow — every agent that discovers a technique worth reusing adds it here
instead of leaving it buried in a component.

## Phase 7 — Self-Improving Loops

Two loops, kept distinct:

1. **Build loop**: agents build a feature → it's used → gaps/friction are
   found → the relevant skill or tricks-library entry is updated → the next
   build benefits. This is the ordinary feedback loop of doing the work and
   writing down what was learned, not a separate mechanism.
2. **Scheduled review loop**: a recurring Routine (see the `loop` skill /
   `create_trigger`) periodically re-reads the tricks library and skill
   definitions and looks for entries that are stale, redundant, or now
   superseded by a better technique, and proposes updates. This is opt-in
   infrastructure — set it up when there's enough real content in the library
   to make review worthwhile, not before.

## Non-goals (for now)

- Literal free-form "adapts to any protocol" database — we commit to
  Supabase behind an adapter interface; broader protocol-agnosticism is a
  design property of the interface, not a feature we build today.
- Fully autonomous schema mutation without review.
- Building our own video/image foundation models — we integrate existing
  ones behind the media pipeline.
