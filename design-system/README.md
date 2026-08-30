# design-system

The v2 front end, built as an atomic design system:

```
src/
  tokens/       design tokens — the only source of color/spacing/type
  atoms/        smallest reusable primitives (Button, Input, ...)
  molecules/    atoms composed with intent (Card, ...)
  organisms/    assembled UI chunks (Navbar, ...)
  templates/    page layout skeletons, no real data
  pages/        templates + real data (Canvas playground lives here)
  data/         swappable data-adapter interface (Supabase-backed for now)
```

Rules:
- No component reaches for a raw color/spacing/font value — everything comes
  from `src/tokens`.
- An atom never imports a molecule or organism; dependencies only point
  "up" the ladder (atoms → molecules → organisms → templates → pages).
- The Canvas page (`src/pages/Canvas`) is the visual workbench for browsing
  every component and its states side by side — treat it as living
  documentation, not a demo to delete later.

## Getting started

```
npm install
npm run dev
```

See [`../docs/VISION.md`](../docs/VISION.md) for where this fits in the
bigger rebuild.
