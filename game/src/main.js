// main.js — Dua Senja, a spot-the-difference game in five pictures.
//
// Two near-identical scenes sit side by side; click (or move the keyboard
// cursor and press Enter) on anything that differs. Found differences are
// ringed on both panels and named in the strip below, a counter tracks how
// many remain, and each picture is timed against a par with three hints in
// reserve. Scenes unlock in order and keep their best star rating.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { chimeFind, buzzWrong, hintBell, fanfare, click, setMuted, isMuted } from './audio.js';

const VIEW_W = 1280;
const VIEW_H = 800;
const PANEL_X = [36, 672];
const PANEL_Y = 150;
const PANEL_SCALE = 572 / PANEL_W;
const PANEL_DRAW_H = PANEL_H * PANEL_SCALE;
const PAR = [150, 180, 180, 215, 215];

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const save = loadSave();
const state = {
  mode: 'title',
  scene: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  streak: 0,
  score: 0,
  totalScore: 0,
  elapsed: 0,
  startedAt: 0,
  hint: null,
  wrong: null,
  particles: [],
  rings: [],
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  mouse: { x: -99, y: -99 },
  message: '',
  messageUntil: 0,
  shakeUntil: 0,
  lastStars: 0,
  lastBonus: 0,
};
let buttons = [];

function loadSave() {
  try {
    const raw = localStorage.getItem('dua-senja');
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, stars: [0, 0, 0, 0, 0] };
}

function storeSave() {
  try {
    localStorage.setItem('dua-senja', JSON.stringify(save));
  } catch { /* ignore */ }
}

function scene() {
  return SCENES[state.scene];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function announce(text) {
  status.textContent = text;
}

function say(text, now) {
  state.message = text;
  state.messageUntil = now + 2.6;
  announce(text);
}

function startScene(index, now) {
  state.scene = index;
  state.mode = 'play';
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.streak = 0;
  state.score = 0;
  state.elapsed = 0;
  state.startedAt = now;
  state.hint = null;
  state.wrong = null;
  state.particles = [];
  state.rings = [];
  state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, active: false };
  say(`${scene().name} — find ${scene().diffs.length} differences.`, now);
}

function finishScene(now) {
  const par = PAR[state.scene];
  state.lastBonus = Math.max(0, Math.round(par - state.elapsed)) * 2;
  state.score += state.lastBonus;
  state.totalScore += state.score;
  let stars = 1;
  if (state.mistakes <= 3 && state.hintsUsed <= 1) stars = 2;
  if (state.mistakes <= 1 && state.hintsUsed === 0 && state.elapsed <= par) stars = 3;
  state.lastStars = stars;
  save.stars[state.scene] = Math.max(save.stars[state.scene], stars);
  save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, state.scene + 2));
  storeSave();
  state.mode = state.scene === SCENES.length - 1 ? 'gameDone' : 'levelDone';
  fanfare();
  announce(`${scene().name} complete in ${fmtTime(state.elapsed)}.`);
}

function burst(x, y, colour) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const speed = 40 + (i % 5) * 16;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 26,
      born: performance.now() / 1000,
      colour,
    });
  }
}

function mark(px, py, now) {
  if (state.mode !== 'play') return;
  const hit = scene().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 6,
  );
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 15;
    state.score += gained;
    state.rings.push({ x: hit.x, y: hit.y, r: hit.r, born: now });
    burst(hit.x, hit.y, '#2ec4b6');
    chimeFind(state.streak);
    say(`Found: ${hit.label}. +${gained} · ${remaining()} to go.`, now);
    if (remaining() === 0) finishScene(now);
    return;
  }
  const already = scene().diffs.some(
    (d) => state.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 6,
  );
  if (already) {
    say('Already ringed — that one is found.', now);
    return;
  }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 25);
  state.wrong = { x: px, y: py, until: now + 0.9 };
  state.shakeUntil = now + 0.32;
  buzzWrong();
  say('Nothing differs there. −25.', now);
}

function useHint(now) {
  if (state.mode !== 'play') return;
  if (state.hintsLeft <= 0) {
    say('No hints left in this picture.', now);
    return;
  }
  const left = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { x: pick.x, y: pick.y, until: now + 2.6 };
  hintBell();
  say(`Hint: look inside the pulsing ring. −50 · ${state.hintsLeft} hints left.`, now);
}

// ------------------------------------------------------------- drawing

function rr(x, y, w, h, r, fill) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
}

function text(str, x, y, size, colour, align = 'left', weight = '600', font = 'Georgia, serif') {
  g.fillStyle = colour;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w
    && state.mouse.y >= y && state.mouse.y <= y + h;
  rr(x, y, w, h, h / 2, opts.primary ? (hover ? '#e76f51' : '#d65f43') : (hover ? '#33415c' : '#26334d'));
  g.strokeStyle = opts.primary ? '#f4a261' : '#415a77';
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(x, y, w, h, h / 2);
  g.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size ?? 19, '#fdf6e3', 'center', '700',
    'system-ui, sans-serif');
  buttons.push({ x, y, w, h, action });
}

function drawPanel(index, now, t) {
  const x0 = PANEL_X[index];
  let shakeX = 0;
  if (now < state.shakeUntil) shakeX = Math.sin(now * 90) * 4;
  // Frame and shadow.
  rr(x0 - 7 + shakeX, PANEL_Y - 7, 572 + 14, PANEL_DRAW_H + 14, 18, 'rgba(0,0,0,0.38)');
  rr(x0 - 5 + shakeX, PANEL_Y - 5, 572 + 10, PANEL_DRAW_H + 10, 16, '#f2cc8f');
  g.save();
  g.beginPath();
  g.roundRect(x0 + shakeX, PANEL_Y, 572, PANEL_DRAW_H, 12);
  g.clip();
  g.translate(x0 + shakeX, PANEL_Y);
  g.scale(PANEL_SCALE, PANEL_SCALE);
  const variants = index === 1 ? new Set(scene().diffs.map((d) => d.id)) : new Set();
  scene().paint(g, (id) => variants.has(id), t);

  // Hint ring, pulsing on both panels.
  if (state.hint && now < state.hint.until) {
    const pulse = 30 + Math.sin(now * 7) * 8;
    g.beginPath();
    g.arc(state.hint.x, state.hint.y, pulse, 0, Math.PI * 2);
    g.lineWidth = 4;
    g.strokeStyle = '#ffd166';
    g.stroke();
    g.beginPath();
    g.arc(state.hint.x, state.hint.y, pulse + 9, 0, Math.PI * 2);
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(255,209,102,0.55)';
    g.stroke();
  }

  // Rings on everything found so far.
  for (const d of scene().diffs) {
    if (!state.found.has(d.id)) continue;
    const r = Math.max(27, d.r * 0.82);
    g.beginPath();
    g.arc(d.x, d.y, r, 0, Math.PI * 2);
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.stroke();
    g.beginPath();
    g.arc(d.x, d.y, r, 0, Math.PI * 2);
    g.lineWidth = 4;
    g.strokeStyle = '#06a77d';
    g.stroke();
    // Check badge at the ring's shoulder.
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    g.beginPath();
    g.arc(bx, by, 11, 0, Math.PI * 2);
    g.fillStyle = '#06a77d';
    g.fill();
    g.lineWidth = 2.4;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.beginPath();
    g.moveTo(bx - 5, by);
    g.lineTo(bx - 1.5, by + 4);
    g.lineTo(bx + 5.5, by - 4.5);
    g.lineWidth = 2.8;
    g.stroke();
  }

  // Expanding ring the moment something is found.
  for (const ring of state.rings) {
    const age = now - ring.born;
    if (age > 0.65) continue;
    g.beginPath();
    g.arc(ring.x, ring.y, ring.r * 0.82 + age * 90, 0, Math.PI * 2);
    g.lineWidth = 4 * (1 - age / 0.65);
    g.strokeStyle = `rgba(46,196,182,${1 - age / 0.65})`;
    g.stroke();
  }

  // Wrong-click cross.
  if (state.wrong && now < state.wrong.until) {
    const { x, y } = state.wrong;
    g.strokeStyle = '#e63946';
    g.lineWidth = 6;
    g.lineCap = 'round';
    for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + dx * 15, y + dy * 15);
      g.stroke();
    }
  }

  // Keyboard cursor, mirrored so it reads on either picture.
  if (state.mode === 'play' && state.cursor.active) {
    const { x, y } = state.cursor;
    g.beginPath();
    g.arc(x, y, 21, 0, Math.PI * 2);
    g.lineWidth = 3;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.beginPath();
    g.arc(x, y, 21, 0, Math.PI * 2);
    g.lineWidth = 1.6;
    g.strokeStyle = '#14213d';
    g.stroke();
    g.fillStyle = '#e63946';
    g.beginPath();
    g.arc(x, y, 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Particles live above the right panel only, in panel coordinates.
  if (index === 1) {
    g.save();
    g.translate(x0, PANEL_Y);
    g.scale(PANEL_SCALE, PANEL_SCALE);
    for (const p of state.particles) {
      const age = now - p.born;
      if (age > 0.8) continue;
      g.globalAlpha = 1 - age / 0.8;
      g.beginPath();
      g.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 3.4, 0, Math.PI * 2);
      g.fillStyle = p.colour;
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }
}

function drawHud(now) {
  text('DUA SENJA', 36, 42, 30, '#f2cc8f', 'left', '700');
  text('spot the difference', 38, 72, 16, '#9db2ce', 'left', '500', 'system-ui, sans-serif');
  text(`${state.scene + 1} · ${scene().name}`, VIEW_W / 2, 40, 30, '#fdf6e3', 'center', '700');
  text(scene().sub, VIEW_W / 2, 70, 16, '#9db2ce', 'center', '500', 'system-ui, sans-serif');

  // The remaining counter: the number the whole game hangs on.
  const left = remaining();
  rr(1052, 18, 192, 62, 16, left === 0 ? '#0b5d45' : left <= 2 ? '#7f1d2d' : '#26334d');
  g.strokeStyle = left === 0 ? '#06a77d' : left <= 2 ? '#e63946' : '#415a77';
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(1052, 18, 192, 62, 16);
  g.stroke();
  text(String(left), 1096, 50, 40, '#ffffff', 'center', '800', 'system-ui, sans-serif');
  text(left === 1 ? 'difference' : 'differences', 1186, 40, 15, '#c9d6e8',
    'center', '600', 'system-ui, sans-serif');
  text('left', 1186, 61, 15, '#c9d6e8', 'center', '600', 'system-ui, sans-serif');
  // Progress dots under the counter.
  const dotsW = (scene().diffs.length - 1) * 18;
  scene().diffs.forEach((d, i) => {
    g.beginPath();
    g.arc(VIEW_W / 2 - dotsW / 2 + i * 18, 124, 6, 0, Math.PI * 2);
    g.fillStyle = state.found.has(d.id) ? '#06a77d' : '#415a77';
    g.fill();
  });

  // Time, score, mistakes, streak.
  const overPar = state.elapsed > PAR[state.scene];
  text(fmtTime(state.elapsed), 36, 112, 21, overPar ? '#ff8fab' : '#fdf6e3',
    'left', '700', 'system-ui, sans-serif');
  text(`par ${fmtTime(PAR[state.scene])}`, 128, 113, 15, '#9db2ce', 'left', '500',
    'system-ui, sans-serif');
  text(`Score ${state.score} · ✕ ${state.mistakes}`, 300, 112, 21, '#fdf6e3', 'left', '700', 'system-ui, sans-serif');
  if (state.streak >= 2) {
    text(`streak ×${state.streak}`, 500, 112, 18, '#ffd166', 'left', '700',
      'system-ui, sans-serif');
  }

  button(716, 94, 150, 38, `Hint · ${state.hintsLeft} left`, () => useHint(now), { size: 17 });
  button(880, 94, 108, 38, state.mode === 'pause' ? 'Resume' : 'Pause', () => togglePause(now),
    { size: 17 });
  button(1002, 94, 108, 38, isMuted() ? 'Sound off' : 'Sound on', () => {
    setMuted(!isMuted());
    if (!isMuted()) click();
  }, { size: 17 });
  button(1124, 94, 120, 38, 'Pictures', () => { state.mode = 'title'; click(); }, { size: 17 });
}

function drawFooter(now) {
  const y = PANEL_Y + PANEL_DRAW_H + 34;
  if (state.message && now < state.messageUntil) {
    text(state.message, VIEW_W / 2, y, 21, '#ffd166', 'center', '600', 'system-ui, sans-serif');
  } else {
    text('Click a difference on either picture · arrow keys + Enter work too · H for a hint',
      VIEW_W / 2, y, 17, '#9db2ce', 'center', '500', 'system-ui, sans-serif');
  }
  // Names of the differences already found, as a keepsake strip.
  const foundLabels = scene().diffs.filter((d) => state.found.has(d.id)).map((d) => d.label);
  if (foundLabels.length) {
    const half = Math.ceil(foundLabels.length / 2);
    const rows = foundLabels.length > 4
      ? [foundLabels.slice(0, half), foundLabels.slice(half)]
      : [foundLabels];
    rows.forEach((row, i) => {
      text(`✓ ${row.join('  ·  ✓ ')}`, VIEW_W / 2, y + 34 + i * 24, 15, '#7fd8c9',
        'center', '500', 'system-ui, sans-serif');
    });
  }
}

function starRow(cx, y, filled, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size + 14);
    g.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 ? size * 0.45 : size;
      const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (p === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = i < filled ? '#ffd166' : '#33415c';
    g.fill();
    g.strokeStyle = i < filled ? '#f4a261' : '#415a77';
    g.lineWidth = 2;
    g.stroke();
  }
}

function drawTitle(now, t) {
  text('DUA SENJA', VIEW_W / 2, 92, 76, '#f2cc8f', 'center', '700');
  text('two twilights, five pictures, and everything that quietly changed',
    VIEW_W / 2, 146, 20, '#c9d6e8', 'center', '500', 'system-ui, sans-serif');

  // A live preview: the harbour, both ways, with three finds ringed.
  const keepScene = state.scene;
  const keepFound = state.found;
  state.scene = 0;
  state.found = new Set(['sail', 'lamp', 'crate']);
  g.save();
  g.translate(VIEW_W / 2, 196);
  g.scale(0.62, 0.62);
  g.translate(-VIEW_W / 2, -PANEL_Y);
  drawPanel(0, now, t);
  drawPanel(1, now, t);
  g.restore();
  state.scene = keepScene;
  state.found = keepFound;

  text('Click anything that differs between the two pictures. Wrong clicks cost 25,',
    VIEW_W / 2, 520, 19, '#e8eef7', 'center', '500', 'system-ui, sans-serif');
  text('hints cost 50, and beating par earns a time bonus. Arrow keys + Enter also mark.',
    VIEW_W / 2, 550, 19, '#e8eef7', 'center', '500', 'system-ui, sans-serif');

  button(VIEW_W / 2 - 130, 584, 260, 56, 'Start hunting', () => {
    click();
    startScene(Math.min(save.unlocked - 1, SCENES.length - 1), now);
  }, { primary: true, size: 23 });

  // Picture picker with locks and best stars.
  SCENES.forEach((s, i) => {
    const x = 196 + i * 182;
    const locked = i >= save.unlocked;
    rr(x, 668, 168, 96, 14, locked ? '#1a2438' : '#26334d');
    g.strokeStyle = '#415a77';
    g.lineWidth = 1.6;
    g.beginPath();
    g.roundRect(x, 668, 168, 96, 14);
    g.stroke();
    text(`${i + 1}`, x + 84, 694, 24, locked ? '#5a6c8c' : '#f2cc8f', 'center', '700');
    text(locked ? '🔒 locked' : s.name, x + 84, 724, 16.5, locked ? '#5a6c8c' : '#fdf6e3',
      'center', '600', 'system-ui, sans-serif');
    if (!locked) starRow(x + 84, 748, save.stars[i], 9);
    if (!locked) buttons.push({ x, y: 668, w: 168, h: 96, action: () => { click(); startScene(i, now); } });
  });
}

function drawCard(now, title, lines) {
  g.fillStyle = 'rgba(10,16,30,0.62)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(VIEW_W / 2 - 300, 196, 600, 380, 24, '#1d2a44');
  g.strokeStyle = '#f2cc8f';
  g.lineWidth = 2.4;
  g.beginPath();
  g.roundRect(VIEW_W / 2 - 300, 196, 600, 380, 24);
  g.stroke();
  text(title, VIEW_W / 2, 252, 40, '#f2cc8f', 'center', '700');
  starRow(VIEW_W / 2, 316, state.lastStars, 30);
  lines.forEach((lineStr, i) => {
    text(lineStr, VIEW_W / 2, 376 + i * 34, 20, '#e8eef7', 'center', '500',
      'system-ui, sans-serif');
  });
}

function drawLevelDone(now) {
  drawCard(now, `${scene().name} — complete!`, [
    `Time ${fmtTime(state.elapsed)}  ·  par ${fmtTime(PAR[state.scene])}  ·  time bonus +${state.lastBonus}`,
    `Mistakes ${state.mistakes}  ·  hints used ${state.hintsUsed}`,
    `Picture score ${state.score}`,
  ]);
  button(VIEW_W / 2 - 262, 492, 240, 52, 'Next picture →', () => {
    click();
    startScene(state.scene + 1, now);
  }, { primary: true, size: 21 });
  button(VIEW_W / 2 + 22, 492, 240, 52, 'All pictures', () => {
    click();
    state.mode = 'title';
  }, { size: 21 });
}

function drawGameDone(now) {
  const totalStars = save.stars.reduce((a, b) => a + b, 0);
  drawCard(now, 'Every difference found!', [
    `All five pictures complete · ${totalStars} of 15 stars`,
    `Last picture ${fmtTime(state.elapsed)} · score ${state.score}`,
    `Session total ${state.totalScore}`,
  ]);
  button(VIEW_W / 2 - 262, 492, 240, 52, 'Hunt again', () => {
    click();
    state.totalScore = 0;
    startScene(0, now);
  }, { primary: true, size: 21 });
  button(VIEW_W / 2 + 22, 492, 240, 52, 'All pictures', () => {
    click();
    state.mode = 'title';
  }, { size: 21 });
}

function togglePause(now) {
  if (state.mode === 'play') {
    state.mode = 'pause';
    state.pausedAt = now;
  } else if (state.mode === 'pause') {
    state.mode = 'play';
    state.startedAt += now - state.pausedAt;
  }
}

function draw(now) {
  const t = now;
  buttons = [];
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#14213d');
  grad.addColorStop(1, '#1d2a44');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint stars in the frame itself.
  g.fillStyle = 'rgba(255,246,220,0.5)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % VIEW_W;
    const y = (i * 97) % VIEW_H;
    g.fillRect(x, y, 1.8, 1.8);
  }

  if (state.mode === 'title') {
    drawTitle(now, t);
    return;
  }

  if (state.mode === 'play') state.elapsed = now - state.startedAt;
  drawHud(now);
  drawPanel(0, now, t);
  drawPanel(1, now, t);
  drawFooter(now);

  if (state.mode === 'pause') {
    g.fillStyle = 'rgba(10,16,30,0.66)';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    text('Paused', VIEW_W / 2, 330, 54, '#f2cc8f', 'center', '700');
    text('The pictures are waiting. Press P or Resume to keep hunting.',
      VIEW_W / 2, 392, 19, '#c9d6e8', 'center', '500', 'system-ui, sans-serif');
    button(VIEW_W / 2 - 110, 428, 220, 52, 'Resume', () => togglePause(now),
      { primary: true, size: 21 });
  }
  if (state.mode === 'levelDone') drawLevelDone(now);
  if (state.mode === 'gameDone') drawGameDone(now);

  state.particles = state.particles.filter((p) => now - p.born < 0.85);
  state.rings = state.rings.filter((r) => now - r.born < 0.7);
}

// ------------------------------------------------------------- input

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  state.mouse = toView(event);
});

canvas.addEventListener('pointerdown', (event) => {
  const now = performance.now() / 1000;
  const pos = toView(event);
  state.mouse = pos;
  for (const b of buttons) {
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.mode !== 'play') return;
  for (const x0 of PANEL_X) {
    if (pos.x >= x0 && pos.x <= x0 + 572 && pos.y >= PANEL_Y && pos.y <= PANEL_Y + PANEL_DRAW_H) {
      mark((pos.x - x0) / PANEL_SCALE, (pos.y - PANEL_Y) / PANEL_SCALE, now);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now() / 1000;
  const key = event.key.toLowerCase();
  if (key === 'm') {
    setMuted(!isMuted());
    return;
  }
  if (state.mode === 'title') {
    if (key === 'enter' || key === ' ') {
      startScene(Math.min(save.unlocked - 1, SCENES.length - 1), now);
    }
    const pick = Number(key) - 1;
    if (pick >= 0 && pick < save.unlocked) startScene(pick, now);
    return;
  }
  if (key === 'p' || key === 'escape') {
    togglePause(now);
    return;
  }
  if (state.mode === 'levelDone' && (key === 'enter' || key === ' ')) {
    startScene(state.scene + 1, now);
    return;
  }
  if (state.mode !== 'play') return;
  const step = event.shiftKey ? 26 : 11;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    state.cursor.active = true;
    state.cursor.x = Math.min(PANEL_W - 8, Math.max(8, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.min(PANEL_H - 8, Math.max(8, state.cursor.y + moves[key][1]));
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    state.cursor.active = true;
    mark(state.cursor.x, state.cursor.y, now);
    event.preventDefault();
  } else if (key === 'h') {
    useHint(now);
  }
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
  g.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=cover|title|market|done poses a real game state
// so the entry's screenshots are honest renders of the game itself.
if (shot) {
  const now = performance.now() / 1000;
  if (shot === 'cover') {
    startScene(0, now - 74);
    state.elapsed = 74;
    state.found = new Set(['sail', 'lamp', 'crate']);
    state.score = 330;
    state.streak = 3;
    state.cursor = { x: 432, y: 118, active: true };
    say('Found: a crate went missing. +130 · 5 to go.', now + 100);
  } else if (shot === 'market') {
    startScene(1, now - 96);
    state.elapsed = 96;
    state.found = new Set(['apples', 'sign']);
    state.score = 215;
    state.mistakes = 1;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hint = { x: 420, y: 132, until: now + 100 };
    say('Hint: look inside the pulsing ring. −50 · 2 hints left.', now + 100);
  } else if (shot === 'garden' || shot === 'camp' || shot === 'roof') {
    const index = { garden: 2, camp: 3, roof: 4 }[shot];
    startScene(index, now - 88);
    state.elapsed = 88;
    state.found = new Set(SCENES[index].diffs.slice(0, 2).map((d) => d.id));
    state.score = 215;
    say(`Found: ${SCENES[index].diffs[1].label}. +115 · ${remaining()} to go.`, now + 100);
  } else if (shot === 'done') {
    startScene(0, now - 118);
    state.elapsed = 118;
    state.found = new Set(SCENES[0].diffs.map((d) => d.id));
    state.score = 860;
    state.lastBonus = 64;
    state.lastStars = 3;
    state.mode = 'levelDone';
  }
}

function frame() {
  draw(performance.now() / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
