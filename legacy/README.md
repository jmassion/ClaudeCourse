# Legacy: "Claude World" Education Game

This is the original prototype from the first pass at this project — a plain-JS
canvas platformer ("Claude World") with a chat sidebar for asking about lessons
as you play. It's kept here **as-is, unmodified**, for historical reference and
context. It is not part of the new build and should not be extended further.

## Why it's considered a fail

- Single global-script architecture (`sprites.js` / `levels.js` / `game.js` /
  `chat.js` loaded as plain `<script>` tags) with no component boundaries,
  no design system, and no reusable primitives.
- No data layer — nothing persisted, nothing shared across sessions.
- No visual identity system — sprites and UI were hand-rolled with no atomic
  building blocks to compose from.
- No agent/automation loop — every change was manual, one-off, and didn't get
  smarter over time.

See [`../docs/VISION.md`](../docs/VISION.md) for what replaces it.
