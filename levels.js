// Tilemap for World 1-1: SKILLS.
// Tile codes:
// . = empty sky
// # = ground/brick
// = = floating platform
// ? = question block (future: power-up)
// T = skill token (coin)
// S = sign block (teaches lesson; index into LESSONS by order encountered)
// F = flag (goal)
// P = player spawn

const LEVEL_1_1 = [
  "................................................................",
  "................................................................",
  "................................................................",
  "................................................................",
  "........................T.......................T...............",
  "........................T.......................T...............",
  "...............====.............====............................",
  "......T..........................................T.T.T.........",
  "......T............S.....==............S........................",
  "...............===.....................===...........==.........",
  "P....................................................==.........",
  "..............T................T.......................T.......F",
  "######..######...#######..#####...#######.....##########.#######",
  "######..######...#######..#####...#######.....##########.#######",
];

// Lessons triggered by S tiles — in order of appearance (left to right, top to bottom).
const LESSONS = [
  {
    title: "WORLD 1-1 · SKILLS",
    body: `<b>Skills</b> are bundles of instructions Claude Code can invoke on demand.
You call one by typing <code>/skill-name</code> (e.g. <code>/init</code>, <code>/review</code>).
<br><br>
They live in <code>~/.claude/skills/</code> or inside plugins.
Think of them as <i>fire flowers</i> — you pick one up, it unlocks a new move.
<br><br>
<span class="hint">Press E to close. Ask Professor Claude in the sidebar: "how do I write a skill?"</span>`,
  },
  {
    title: "POWER-UP · MODEL SWITCHING",
    body: `You can switch models mid-session:
<br>• <b>Opus 4.7</b> — hardest puzzles, biggest brain (expensive)
<br>• <b>Sonnet 4.6</b> — your daily driver
<br>• <b>Haiku 4.5</b> — speedy, cheap, great for quick edits
<br><br>
Press <code>1</code>, <code>2</code>, or <code>3</code> to swap. The HUD shows who's active.
<br><br>
<span class="hint">In real Claude Code: <code>/model</code> or configure per-agent.</span>`,
  },
];
