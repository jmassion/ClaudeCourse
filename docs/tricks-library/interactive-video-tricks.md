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

## Seeded procedural trait generation (instant, infinite character variety)

**Effect**: an unlimited number of visually distinct characters, each
reproducible on demand, with no waiting and no per-character generation
cost.

**Mechanism**: a deterministic PRNG (e.g. mulberry32) seeded per character,
used to pick trait values (shape, palette, features) from small enumerated
sets at generation time. The same seed always reproduces the same
character; a new seed is a new character for free.

**Works well when**: the visual style is simple/stylized enough to be
described by a handful of parametrized shape choices.
**Falls apart when**: the desired look needs painterly/photoreal detail that
a parametrized shape set can't express — that's where an AI image "skin"
layer belongs instead (see docs/VISION.md Phase 4/5).

**Used in**: `design-system/src/lib/sprites/traits.ts`, underlying
`.claude/skills/desktop-companion/`.

---

## Closed-form pose functions instead of pre-rendered animation frames

**Effect**: any number of characters can be mid-animation at any phase,
simultaneously, without pre-rendering or storing frames.

**Mechanism**: express each animation state as a pure function of time
(sums/products of sine waves for bob/squash/tilt/etc.) rather than a
sequence of authored or generated frames. Rendering a pose is evaluating the
function at the entity's own clock value, so per-entity phase offsets are
free — no synchronized-animatronic look even across many identical
characters.

**Works well when**: the motion is rhythmic/cyclical (idle bob, walk cycle,
wave, jump) and doesn't need frame-by-frame authored detail.
**Falls apart when**: the motion is a one-off, non-cyclical performance
(a specific scripted gesture) that a closed-form function can't capture
naturally — that likely wants authored keyframes instead.

**Used in**: `design-system/src/lib/sprites/animation.ts`.

---

## Independent per-entity behavior loop for "a room full of" anything

**Effect**: N instances of a character type, all alive at once, each making
its own decisions (wander, idle, react to a nearby neighbor) without one
instance's state depending on a shared singleton.

**Mechanism**: give every entity its own state (position, behavior enum,
timers, animation clock) and run one update function per entity per frame,
reading only that entity's state plus a read-only view of others (for
proximity checks). Never route entity decisions through shared mutable
state.

**Works well when**: instances should feel independently alive rather than
choreographed.
**Falls apart when**: the desired effect specifically *is* group
choreography (synchronized dance, flocking toward one destination) — that
needs a shared coordination signal layered on top, not a replacement for
independent state.

**Used in**: `design-system/src/game/entity.ts` +
`design-system/src/game/behavior.ts`, demonstrated in
`design-system/src/pages/Pets/PetsPage.tsx`.

---

<!-- Add new entries above this line. Keep the format consistent so the
     scheduled review loop (docs/VISION.md Phase 7) can scan for staleness
     and redundancy. -->
