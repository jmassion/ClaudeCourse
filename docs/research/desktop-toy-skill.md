# Research: Desktop Toy Character Skills

Baseline research for [`.claude/skills/desktop-companion/`](../../.claude/skills/desktop-companion/SKILL.md).
The closest, most concrete prior art is OpenAI's `hatch-pet` skill, shipped in
[`openai/skills`](https://github.com/openai/skills/blob/main/skills/.curated/hatch-pet/SKILL.md)
and used by ChatGPT/Codex's "Pets" feature (an animated companion in the
desktop app that floats over other windows and shows agent-task status).

## What `hatch-pet` does

Generates a Codex-compatible animated pet spritesheet from a concept, brand
cue, name, and/or reference image(s).

### Workflow

1. **Prepare**: `prepare_pet_run.py` initializes a run folder and a job
   manifest (`imagegen-jobs.json`).
2. **Generate**: a base pet image, then per-row image strips for each
   animation state, delegated to an image-generation worker (`$imagegen` is
   the *only* generation layer — no local/manual synthesis). `running-left`
   is mirrored from `running-right` rather than regenerated, as long as
   identity stays intact.
3. **Process** (deterministic scripts, no model calls):
   - `extract_strip_frames.py` — split row strips into individual frames
   - `inspect_frames.py` — validate frame structure
   - `compose_atlas.py` — assemble the final atlas
   - `validate_atlas.py` — verify atlas integrity
   - `make_contact_sheet.py` — build a visual review sheet
   - `render_animation_previews.py` — per-row animated GIF previews
4. **QA**: a lightweight visual-review worker checks the contact sheet and
   previews; failures trigger **targeted repair of only the failing row**,
   never a full regenerate.
5. **Package**: `pet.json` + `spritesheet.webp` written to
   `~/.codex/pets/<pet-name>/`.

### Sprite specification

- Atlas: **1536×1872 px**, transparent-capable PNG/WebP.
- Grid: **192×208 px cells, 8 columns × 9 rows** (some sources say 9×9 —
  treat the exact grid as an implementation detail to verify against the
  live skill source if pixel-exact compatibility is ever needed).
- 9 animation states/rows: idle, running-right, running-left, waving,
  jumping, failed, waiting, running, review/celebration variants.
- Deterministic chroma-key background removal; no residual RGB in
  transparent pixels.

### Rules worth keeping

- Identity consistency enforced across every row: same face, proportions,
  palette, style, and props no matter the state.
- Effects (sparkles, motion lines, shadows) must attach to the pet's
  silhouette — no detached decoration.
- State-specific constraints keep animations readable at small size (e.g.
  idle = subtle variation only, running avoids literal foot-motion, running
  rows use alternating-cadence drag movement instead).
- Style presets: pixel, plush, clay, sticker, flat-vector, 3d-toy,
  painterly, brand-inspired, or auto.
- Failure handling regenerates only the broken row — cheap iteration.

## What we should change for our version

- **Style source**: pull from our own design-system tokens (palette, corner
  radii, stroke weights) instead of a fixed preset enum, so a companion
  automatically matches whatever visual identity the design system is on.
- **Generation layer**: route through our own `media-pipeline-agent` /ov image
  pipeline (Phase 4 of the vision doc) instead of a bespoke `$imagegen` call,
  so the same image-generation path is reused for scene art and companions.
- **Animation contract**: don't hardcode 9 named rows. Define animation
  states from the game engine's entity/animation contract, so a companion is
  just another entity that happens to be rendered as a floating overlay
  instead of a special case.
- **QA loop**: keep the contact-sheet + per-row GIF preview + targeted-row-
  repair pattern as-is — it's the strongest idea in the reference skill and
  directly reusable.

## Sources

- [openai/skills — hatch-pet SKILL.md](https://github.com/openai/skills/blob/main/skills/.curated/hatch-pet/SKILL.md)
- [Pets | ChatGPT Learn](https://learn.chatgpt.com/docs/pets)
- [Pets | Codex Docs](https://www.codex-docs.com/en/docs/pets)
- [PetGPT (third-party, Unity-based desktop pet)](https://github.com/ant-cantu/PetGPT)
