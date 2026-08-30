---
name: desktop-companion
description: Generate an animated desktop companion character (a spritesheet + metadata) from a concept, description, or reference image, styled to match the current design-system tokens. Use when the user asks to create, hatch, design, or refine a desktop pet/toy/companion character.
---

# Desktop Companion

Generates an animated companion spritesheet, refined from OpenAI's `hatch-pet`
skill (see `docs/research/desktop-toy-skill.md` for the full baseline
write-up and sources) to fit this project's stack: our design-system tokens
for style, our media pipeline for generation, and our game engine's
entity/animation contract for animation states instead of a fixed row list.

## When to use

The user wants a new desktop companion character, or wants to refine/re-roll
one that already exists. Not for placing an *existing* companion into a
scene — that's the game engine's job once the spritesheet exists.

## Inputs

- **Name** (inferred from the description if omitted).
- **Description or concept** (required if no reference image is given).
- **Reference image(s)** (optional).
- **Style**: defaults to deriving from `design-system/src/tokens` (palette,
  corner radii, stroke weight) so the companion matches the current visual
  identity. An explicit style request overrides the derived default.
- **Animation states**: defaults to the game engine's current
  entity/animation contract. If the engine has no contract yet, fall back to
  the baseline set (idle, running-right, running-left, waving, jumping,
  failed, waiting, celebration) documented in the research doc.

## Workflow

1. **Resolve style**: read `design-system/src/tokens/index.ts` and translate
   the palette/radius/weight values into a short style brief (this replaces
   `hatch-pet`'s fixed preset enum).
2. **Resolve animation states**: check for a game-engine animation contract;
   otherwise use the baseline set from the research doc.
3. **Delegate generation** to the media pipeline (see
   `.claude/agents/media-pipeline-agent.md`) — this skill describes *what*
   to generate and validates the result; it does not own a second image-gen
   integration:
   - a base character image
   - one row/strip per animation state (mirror `running-left` from
     `running-right` when the pipeline supports directional sprites, rather
     than regenerating it)
4. **Assemble deterministically** (no model calls in this step): extract
   frames from each strip, validate frame structure, compose the final
   atlas, validate the atlas (no residual RGB in transparent pixels,
   correct transparency).
5. **QA**: build a contact sheet (all frames, one view) and a short animated
   preview per row. Check for: identity consistency across every row (same
   face/proportions/palette/props), effects attached to the character's
   silhouette only (no detached sparkles/shadows/motion lines), and
   readability at small size.
6. **Targeted repair**: if a row fails QA, regenerate only that row — never
   the whole atlas. Re-run steps 4–5 for the repaired row before continuing.
7. **Package**: write the atlas image plus a metadata file (id, display
   name, description, animation-state → row mapping, spritesheet path) to
   the project's companion-assets location.
8. **Log learnings**: if this run surfaces a reusable technique (a QA check,
   a layout trick, a style-derivation rule), add it to
   `docs/tricks-library/` per `.claude/agents/tricks-library-agent.md`
   rather than letting it live only in this run's history.

## Non-goals

- This skill does not decide *where* or *when* a companion appears on
  screen — that's the game engine's/app's call.
- This skill does not implement its own image-generation backend — it
  delegates to the media pipeline.
