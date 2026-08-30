# Interactive Video / Motion Tricks Library

A living reference of techniques for making static UI/characters feel alive.
Owned by `tricks-library-agent` (see `.claude/agents/tricks-library-agent.md`).
Entries are added when a technique is actually used somewhere, not as
speculative ideas — see `docs/VISION.md` Phase 6 for the ground rules.

Format for each entry: **Effect** (what the viewer perceives), **Mechanism**
(how it's actually produced), **Works well when / falls apart when**, **Used
in** (link back to the code or skill that first used it).

---

## Idle loop ("aliveness")

**Effect**: a character/element that's not being interacted with still reads
as alive rather than frozen — a breathing chest, a blinking eye, subtle sway.

**Mechanism**: a short (1–3s), seamlessly looping low-amplitude animation
cycle, distinct from any "active" animation state. Amplitude and frequency
should be small enough to not compete for attention with real interactions.

**Works well when**: the idle cycle loops without a visible seam (first and
last frame match) and stays subtle enough to not distract from content next
to it.
**Falls apart when**: the loop is long/large enough that repetition becomes
noticeable, or amplitude is high enough to read as an active/urgent state.

**Used in**: baseline pattern from `hatch-pet`'s "idle" row (see
`docs/research/desktop-toy-skill.md`) — "idle requires subtle variation
only."

---

## Directional drag movement (running/walking without literal foot-motion)

**Effect**: a character reads as moving in a direction without needing
accurate per-frame foot-strike animation.

**Mechanism**: alternate the character's whole-body position/lean on a
cadence (drag-style movement) rather than animating individual limbs.
Mirror a "right" cycle to get "left" instead of authoring both.

**Works well when**: the character is small/stylized enough that literal
gait animation would be wasted detail.
**Falls apart when**: the character is large/detailed enough that missing
limb motion reads as broken rather than stylized.

**Used in**: `hatch-pet` running-row constraint (see
`docs/research/desktop-toy-skill.md`).

---

## Silhouette-attached effects

**Effect**: sparkles, motion lines, glows, or shadows read as part of the
character rather than a separate decorative layer.

**Mechanism**: constrain generated/authored effects to originate from and
move with the character's silhouette — never place them as detached
elements that could drift or clip independently.

**Works well when**: effects are meant to feel like an extension of the
character (celebration, impact, effort).
**Falls apart when**: an effect needs to persist after the character leaves
frame (e.g. a trail) — that's a different technique, not covered here yet.

**Used in**: `hatch-pet` effect constraint (see
`docs/research/desktop-toy-skill.md`).

---

## Targeted re-generation over full re-generation

**Effect**: fixing one broken animation state doesn't risk breaking the ones
that already passed QA.

**Mechanism**: keep each animation state as an independently generated/
validated unit (its own strip → frames → row in the atlas). On a QA
failure, regenerate and re-validate only the failing row.

**Works well when**: states are independent enough that one doesn't need
information from another to render correctly.
**Falls apart when**: states must stay visually continuous with each other
(e.g. a crossfade between two specific states) — then they need to be
validated as a pair, not independently.

**Used in**: `hatch-pet` QA/repair loop (see
`docs/research/desktop-toy-skill.md`); adopted by
`.claude/skills/desktop-companion/SKILL.md`.

---

<!-- Add new entries above this line. Keep the format consistent so the
     scheduled review loop (docs/VISION.md Phase 7) can scan for staleness
     and redundancy. -->
