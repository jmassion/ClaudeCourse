// Professor Claude — live chat via Anthropic API.
// Key stored in localStorage (never sent anywhere but api.anthropic.com).

const SYSTEM_PROMPT = `You are Professor Claude, the in-game tutor for "Claude World" — a Super Mario-style LMS
teaching Claude Code. You're warm, concise, and playful. Use game metaphors (power-ups, worlds, bosses).
Keep answers under 120 words unless asked for depth. The player's current world is 1-1: Skills.
Topics you teach across the game: Skills, Slash Commands, MCP, Connectors, Parallel Sub-agents,
Worktrees, Hooks, Model Switching (Opus/Sonnet/Haiku), Plugins, the Claude Agent SDK, and the Claude API.
Never claim to execute code in the game world — you advise only.`;

const logEl = document.getElementById('chat-log');
const form = document.getElementById('chat-form');
const input = document.getElementById('chat-input');
const keyInput = document.getElementById('api-key');
const saveKeyBtn = document.getElementById('save-key');
const modelSelect = document.getElementById('model-select');

const history = [];

function addMsg(role, text) {
  const div = document.createElement('div');
  div.className = 'msg ' + (role === 'user' ? 'user' : role === 'assistant' ? 'asst' : 'sys');
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
  return div;
}

// Load key
const savedKey = localStorage.getItem('anthropic_key') || '';
if (savedKey) keyInput.value = savedKey;

saveKeyBtn.addEventListener('click', () => {
  localStorage.setItem('anthropic_key', keyInput.value.trim());
  addMsg('sys', 'API key saved locally.');
});

modelSelect.addEventListener('change', () => {
  gameState.model = modelSelect.value;
  updateHUD();
  addMsg('sys', 'Switched to ' + gameState.model);
});

addMsg('sys', "Welcome to Claude World! Grab tokens, touch signs (press E) to learn. Ask me anything in this chat.");
addMsg('assistant', "Hi! I'm Professor Claude. Save your API key above, then ask me about Skills, MCP, parallel agents — or just 'how do I play?'");

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const apiKey = (localStorage.getItem('anthropic_key') || '').trim();
  if (!apiKey) { addMsg('sys', 'Paste your Anthropic API key above first.'); return; }
  input.value = '';
  addMsg('user', text);
  history.push({ role: 'user', content: text });

  const thinking = addMsg('assistant', '…');
  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: gameState.model,
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: history,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      thinking.textContent = 'Error: ' + resp.status + ' — ' + errText.slice(0, 200);
      history.pop();
      return;
    }
    const data = await resp.json();
    const reply = (data.content || []).map(c => c.text || '').join('').trim();
    thinking.textContent = reply || '(empty reply)';
    history.push({ role: 'assistant', content: reply });
  } catch (err) {
    thinking.textContent = 'Network error: ' + err.message;
    history.pop();
  }
});

// Cheer when the player wins
window.addEventListener('claude-world-win', (e) => {
  addMsg('sys', `🏁 World 1-1 complete! Tokens: ${e.detail.tokens}. Press R to replay.`);
});
