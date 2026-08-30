# supabase/

The current database backend for the v2 front end (see
[`../docs/VISION.md`](../docs/VISION.md) Phase 3).

## Why Supabase

Managed Postgres + auth + storage + realtime, with enough maturity and
global presence to trust as the default backend without us running
infrastructure. It's the concrete implementation behind an interface that's
designed to outlive it.

## How it's used

Nothing in `design-system/` (or any future app) talks to the Supabase client
directly. Everything goes through `design-system/src/data/adapter.ts`
(`DataAdapter`) — a small, protocol-agnostic interface (get/list/put/
remove/subscribe). The Supabase-backed implementation of that interface is
what lives in `design-system/src/data/`; it's an implementation detail
behind the interface, not something callers import.

This is what "self-evolving, doesn't care what tool or protocol" means in
practice for now: not literal runtime backend-swapping, but a seam that
makes swapping backends later a matter of writing a new adapter rather than
rewriting every feature that touches data.

## Conventions

- Every schema change is a new file in `migrations/`, numbered/timestamped,
  never a hand-edit against a live project.
- Every table holding user data gets a Row Level Security policy defined in
  the same migration that creates the table.
- Local dev: `supabase start` (requires the Supabase CLI) once `project_id`
  in `config.toml` is set to a real linked project.
