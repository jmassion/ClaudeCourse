// Claude World — World 1-1 engine.
// Low-res pixel canvas scaled up via CSS. Tile size = 16 internal px.

const TILE = 16;
const GRAVITY = 0.5;
const JUMP_V = -7.5;
const MOVE_A = 0.4;
const MAX_VX = 2.2;
const FRICTION = 0.82;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const VIEW_W = canvas.width;   // 512
const VIEW_H = canvas.height;  // 288

// Parse level into a tile grid + entity list.
const grid = LEVEL_1_1.map(row => row.split(''));
const LEVEL_W = grid[0].length * TILE;
const LEVEL_H = grid.length * TILE;

let player, tokens, signs, flag, lessonsSeen, cameraX;
let keys = {}, lessonOpen = false, currentLesson = null, won = false;

function reset() {
  tokens = [];
  signs = [];
  flag = null;
  lessonsSeen = 0;
  cameraX = 0;
  won = false;

  let spawnX = 32, spawnY = 32;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c];
      const x = c * TILE, y = r * TILE;
      if (ch === 'P') { spawnX = x; spawnY = y; grid[r][c] = '.'; }
      else if (ch === 'T') { tokens.push({ x, y, taken: false, phase: Math.random() * 6.28 }); grid[r][c] = '.'; }
      else if (ch === 'S') { signs.push({ x, y, lessonIdx: signs.length }); grid[r][c] = '.'; }
      else if (ch === 'F') { flag = { x, y }; grid[r][c] = '.'; }
    }
  }
  player = {
    x: spawnX, y: spawnY, vx: 0, vy: 0,
    w: 12, h: 14, onGround: false, facing: 1, walkFrame: 0, animTick: 0,
  };
  updateHUD();
}

function isSolid(tx, ty) {
  if (ty < 0) return false;
  if (tx < 0 || tx >= grid[0].length) return true; // walls
  if (ty >= grid.length) return true; // floor
  const ch = grid[ty][tx];
  return ch === '#' || ch === '=';
}

function collidesRect(x, y, w, h) {
  const tx1 = Math.floor(x / TILE);
  const ty1 = Math.floor(y / TILE);
  const tx2 = Math.floor((x + w - 1) / TILE);
  const ty2 = Math.floor((y + h - 1) / TILE);
  for (let ty = ty1; ty <= ty2; ty++)
    for (let tx = tx1; tx <= tx2; tx++)
      if (isSolid(tx, ty)) return true;
  return false;
}

function update() {
  if (lessonOpen || won) return;

  // Horizontal input
  if (keys['ArrowLeft'] || keys['a']) { player.vx -= MOVE_A; player.facing = -1; }
  if (keys['ArrowRight'] || keys['d']) { player.vx += MOVE_A; player.facing = 1; }
  if (!keys['ArrowLeft'] && !keys['ArrowRight'] && !keys['a'] && !keys['d']) player.vx *= FRICTION;
  player.vx = Math.max(-MAX_VX, Math.min(MAX_VX, player.vx));

  // Jump
  if ((keys[' '] || keys['ArrowUp'] || keys['w']) && player.onGround) {
    player.vy = JUMP_V;
    player.onGround = false;
  }

  // Gravity
  player.vy += GRAVITY;
  if (player.vy > 10) player.vy = 10;

  // Move X with collision
  let newX = player.x + player.vx;
  if (!collidesRect(newX, player.y, player.w, player.h)) player.x = newX;
  else player.vx = 0;

  // Move Y with collision
  let newY = player.y + player.vy;
  if (!collidesRect(player.x, newY, player.w, player.h)) {
    player.y = newY;
    player.onGround = false;
  } else {
    if (player.vy > 0) player.onGround = true;
    player.vy = 0;
  }

  // Death pit
  if (player.y > LEVEL_H + 40) { player.x = 32; player.y = 32; player.vx = 0; player.vy = 0; loseLife(); }

  // Camera
  cameraX = Math.max(0, Math.min(LEVEL_W - VIEW_W, player.x - VIEW_W / 2));

  // Token pickup
  for (const t of tokens) {
    if (t.taken) continue;
    if (player.x < t.x + 12 && player.x + player.w > t.x + 2 &&
        player.y < t.y + 12 && player.y + player.h > t.y + 2) {
      t.taken = true;
      gameState.tokens++;
      updateHUD();
    }
    t.phase += 0.1;
  }

  // Sign interaction
  if (keys['e'] || keys['E']) {
    for (const s of signs) {
      if (Math.abs(player.x - s.x) < 14 && Math.abs(player.y - s.y) < 20) {
        openLesson(s.lessonIdx);
        break;
      }
    }
  }

  // Flag
  if (flag && player.x > flag.x - 8 && player.x < flag.x + 16 && player.y < flag.y + 32) {
    winLevel();
  }

  // Anim
  player.animTick++;
  if (Math.abs(player.vx) > 0.3) {
    if (player.animTick % 6 === 0) player.walkFrame ^= 1;
  } else player.walkFrame = 0;
}

function draw() {
  // Sky
  ctx.fillStyle = '#5c94fc';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Clouds (parallax)
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 180) - cameraX * 0.3) % (LEVEL_W + 200);
    const cy = 30 + (i % 3) * 20;
    drawCloud(cx, cy);
  }

  // Hills (parallax)
  ctx.fillStyle = '#4ea24e';
  for (let i = 0; i < 8; i++) {
    const hx = ((i * 160) - cameraX * 0.5) % (LEVEL_W + 200);
    drawHill(hx, VIEW_H - 64);
  }

  // Tiles
  const startCol = Math.floor(cameraX / TILE);
  const endCol = startCol + Math.ceil(VIEW_W / TILE) + 1;
  for (let r = 0; r < grid.length; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (c < 0 || c >= grid[0].length) continue;
      const ch = grid[r][c];
      const x = c * TILE - cameraX, y = r * TILE;
      if (ch === '#') drawBrick(x, y);
      else if (ch === '=') drawPlatform(x, y);
    }
  }

  // Signs
  for (const s of signs) {
    drawSprite(ctx, SPR_SIGN, PAL_SIGN, s.x - cameraX, s.y, 1);
  }

  // Tokens
  for (const t of tokens) {
    if (t.taken) continue;
    const bob = Math.sin(t.phase) * 2;
    drawSprite(ctx, SPR_TOKEN, PAL_TOKEN, t.x - cameraX, t.y + bob, 1);
  }

  // Flag
  if (flag) drawSprite(ctx, SPR_FLAG, PAL_FLAG, flag.x - cameraX, flag.y, 1);

  // Player
  let spr = SPR_CLAUDIO_IDLE;
  if (!player.onGround) spr = SPR_CLAUDIO_JUMP;
  else if (Math.abs(player.vx) > 0.3) spr = player.walkFrame ? SPR_CLAUDIO_WALK : SPR_CLAUDIO_IDLE;
  drawSprite(ctx, spr, PAL_CLAUDIO, Math.round(player.x - cameraX) - 2, Math.round(player.y) - 2, 1, player.facing === -1);

  if (won) {
    ctx.fillStyle = 'rgba(0,0,0,.7)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WORLD CLEAR!', VIEW_W / 2, VIEW_H / 2 - 10);
    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.fillText('Tokens: ' + gameState.tokens + '   Press R to replay', VIEW_W / 2, VIEW_H / 2 + 16);
  }
}

function drawCloud(x, y) {
  ctx.fillRect(x, y, 24, 8);
  ctx.fillRect(x + 4, y - 4, 16, 4);
  ctx.fillRect(x + 8, y - 8, 8, 4);
}
function drawHill(x, y) {
  for (let i = 0; i < 20; i++) {
    ctx.fillRect(x + i * 2, y + i, 40 - i * 4, 2);
  }
}
function drawBrick(x, y) {
  ctx.fillStyle = '#b8661a';
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = '#7a3e0e';
  ctx.fillRect(x, y, 16, 2);
  ctx.fillRect(x + 8, y + 2, 1, 6);
  ctx.fillRect(x, y + 8, 16, 1);
  ctx.fillRect(x + 4, y + 9, 1, 6);
  ctx.fillRect(x + 12, y + 9, 1, 6);
}
function drawPlatform(x, y) {
  ctx.fillStyle = '#4ea24e';
  ctx.fillRect(x, y, 16, 8);
  ctx.fillStyle = '#2a6a2a';
  ctx.fillRect(x, y + 6, 16, 2);
}

const gameState = { tokens: 0, lives: 3, model: 'claude-sonnet-4-6' };

function updateHUD() {
  document.getElementById('token-count').textContent = gameState.tokens;
  document.getElementById('lives').textContent = gameState.lives;
  const label = { 'claude-opus-4-7': 'Opus', 'claude-sonnet-4-6': 'Sonnet', 'claude-haiku-4-5-20251001': 'Haiku' }[gameState.model] || 'Sonnet';
  document.getElementById('model-name').textContent = label;
}

function openLesson(idx) {
  if (idx >= LESSONS.length) return;
  const lesson = LESSONS[idx];
  currentLesson = idx;
  lessonOpen = true;
  const el = document.getElementById('lesson');
  el.innerHTML = `<h2>${lesson.title}</h2><div>${lesson.body}</div>`;
  el.classList.remove('hidden');
}

function closeLesson() {
  lessonOpen = false;
  document.getElementById('lesson').classList.add('hidden');
}

function loseLife() {
  gameState.lives--;
  if (gameState.lives < 0) { gameState.lives = 3; gameState.tokens = 0; }
  updateHUD();
}

function winLevel() {
  won = true;
  // Signal chat
  window.dispatchEvent(new CustomEvent('claude-world-win', { detail: { tokens: gameState.tokens } }));
}

// Input
window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === 'e' || e.key === 'E') {
    if (lessonOpen) closeLesson();
  }
  if (e.key === 'r' || e.key === 'R') {
    if (won) { gameState.tokens = 0; reset(); }
  }
  if (e.key === '1') { gameState.model = 'claude-opus-4-7'; document.getElementById('model-select').value = gameState.model; updateHUD(); }
  if (e.key === '2') { gameState.model = 'claude-sonnet-4-6'; document.getElementById('model-select').value = gameState.model; updateHUD(); }
  if (e.key === '3') { gameState.model = 'claude-haiku-4-5-20251001'; document.getElementById('model-select').value = gameState.model; updateHUD(); }
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.key] = false; });

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

reset();
loop();
