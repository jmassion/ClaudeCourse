# Claude Front-End Experience

The original prototype ("Claude World", a canvas platformer + chat sidebar)
is retired and kept for historical reference in [`legacy/`](legacy/).

This repo is now the v2 rebuild: an atomic design system, run by specialized
agents, backed by Supabase behind a swappable data interface, growing toward
a small game engine with generative image/video layers.

Start here: **[`docs/VISION.md`](docs/VISION.md)** — the full roadmap.

- [`design-system/`](design-system/) — the atomic design system (atoms →
  molecules → organisms → templates → pages) and canvas playground.
- [`supabase/`](supabase/) — database backend, behind a swappable adapter.
- [`.claude/agents/`](.claude/agents/) — specialized agents, one per subsystem.
- [`.claude/skills/desktop-companion/`](.claude/skills/desktop-companion/) —
  the desktop toy character generation skill.
- [`docs/research/`](docs/research/) — prior-art research backing design
  decisions (e.g. OpenAI's `hatch-pet` skill).
- [`docs/tricks-library/`](docs/tricks-library/) — reusable interactive-video
  / motion techniques.
