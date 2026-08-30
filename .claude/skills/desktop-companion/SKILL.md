---
name: desktop-companion
description: Generate one or many animated desktop companion characters using the procedural trait/pose/render engine (no image-model call needed), styled to match the current design-system tokens. Use when the user asks to create, hatch, design, or refine a desktop pet/toy/companion character, or wants several distinct companions active at once.
---

# Desktop Companion

Generates animated companion characters, refined from OpenAI's `hatch-pet`
skill (see `docs/research/desktop-toy-skill.md` for the full baseline
write-up and sources) — but built around a **procedural, multi-instance
engine** instead of hatch-pet's one-shot-AI-image, one-pet-at-a-time
pipeline. That's the concrete upgrade over the baseline:

| | `hatch-pet` (baseline) | This skill |
|---|---|---|
| Generation | AI image model, one call per row | Deterministic canvas draw calls (`design-system/src/lib/sprites/render.ts`), instant |
| Variation | Fixed style presets | Seeded trait system (`traits.ts`) — every seed is a distinct, reproducible character |
| Cost/latency | Model call + QA loop per pet | Free, real-time, no external dependency |
| Runtime | One pet, one floating overlay | N entities simultaneously, each with independent position/behavior/animation clock (`design-system/src/game/`) |
| New animation state | Regenerate a row, re-run QA | Add a pose function in `animation.ts` — applies to every existing trait combination immediately |

The engine lives in `design-system/src/lib/sprites/` (traits + pose +
render) and `design-system/src/game/` (entity + behavior), demonstrated in
`design-system/src/pages/Pets/PetsPage.tsx`.

## When to use

The user wants one or more desktop companion characters — a single pet, a
re-roll of one, or a whole room of them behaving independently. Not for
deciding *where* a companion appears in the final app UI — that's the
consuming app's call once entities exist.

## Inputs

- **How many**: this engine is multi-instance by default — "give me 5 pets"
  is not a special case, it's `createEntity()` called 5 times.
- **Traits** (optional): a seed (for a specific, reproducible character) or
  explicit trait overrides (body shape, colors, ears, tail, pattern). Omit
  to get a random-but-reproducible seed.
- **Style**: colors default to `design-system/src/tokens` palette entries
  plus a small extended set (`traits.ts`), so companions read as part of the
  same visual system as the rest of the UI.
- **Animation states**: `idle`, `walk`, `wave`, `jump`, `sleep`, `talk`,
  `celebrate` today (`animation.ts`). Adding a new one is a new `case` in
  `getPose` — it does not require touching `traits.ts` or `render.ts`.
- **Behavior**: default behavior (`design-system/src/game/behavior.ts`) is
  idle/wander/sleep with a "greet" (wave) reaction when two entities get
  close — a starting point, not a fixed contract; a task can ask for
  different behavior logic per entity type.

## Workflow

1. **Resolve traits**: pick or generate a seed, call `generateTraits(seed)`.
   No model call — this is pure, deterministic code.
2. **Wire into the entity system**: `createEntity(x, y, seed)` for each
   companion; the behavior system (`updateEntity`) drives position and
   animation state per frame, independently per entity.
3. **Render**: `drawCritter(ctx, traits, animState, clock, x, y)` per entity,
   per frame — no atlas, no spritesheet file, no packaging step.
4. **Extending**: a new trait dimension (e.g. a hat) is a new field in
   `CritterTraits` plus a draw step in `render.ts`; a new animation state is
   a new `case` in `getPose`. Neither requires regenerating anything that
   already exists.
5. **Optional AI "skin" layer** (future, not yet built): for a task that
   specifically wants a bespoke, non-procedural look (e.g. matching a
   provided reference image closely), route through the media pipeline
   (`.claude/agents/media-pipeline-agent.md`) to generate a texture/skin
   applied on top of the procedural silhouette, rather than replacing the
   whole engine with a one-shot image pipeline. This keeps the multi-
   instance, real-time properties even when the art style is AI-generated.
6. **Log learnings**: a reusable technique discovered while extending this
   engine (a new procedural animation trick, a behavior pattern) goes in
   `docs/tricks-library/` per `.claude/agents/tricks-library-agent.md`.

## What's kept from the `hatch-pet` baseline

- Identity consistency across states — enforced here structurally (one
  trait object drives every pose) rather than by QA-checking generated
  images.
- Readability at small size — same design constraint, now enforced by
  keeping shapes simple in `render.ts` rather than by reviewing AI output.

## Non-goals

- This skill does not implement its own AI image-generation backend for the
  default path — the procedural engine is the default because it's faster,
  free, and natively multi-instance. AI generation is an optional future
  layer on top, not a replacement.
