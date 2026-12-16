// scenes.js — the five hand-drawn pictures of Dua Senja.
//
// Every scene is painted twice from the same code: the left panel with no
// variants, the right panel with a set of variant ids switched on. Each
// variant is one difference a player can find, listed in `diffs` with the
// centre and radius of its click target in panel coordinates (560x420).
// Animation time `t` is shared by both panels, so shimmering water and a
// flickering fire never look like a difference. All "random" texture uses a
// seeded generator that resets on every paint, for the same reason.

export const PANEL_W = 560;
export const PANEL_H = 420;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circ(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}

function ell(g, x, y, rx, ry, fill) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
}

function rr(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
}

function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineTo(x3, y3);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function line(g, x1, y1, x2, y2, width, stroke) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.lineWidth = width;
  g.strokeStyle = stroke;
  g.lineCap = 'round';
  g.stroke();
}

function skyGrad(g, stops) {
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  g.fillStyle = grad;
  g.fillRect(0, 0, PANEL_W, PANEL_H);
}

function cloud(g, x, y, scale, fill) {
  ell(g, x, y, 46 * scale, 17 * scale, fill);
  ell(g, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, fill);
  ell(g, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, fill);
  ell(g, x + 2 * scale, y - 11 * scale, 28 * scale, 15 * scale, fill);
}

function bird(g, x, y, scale, stroke) {
  g.beginPath();
  g.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  g.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  g.lineWidth = 2.4 * scale;
  g.strokeStyle = stroke;
  g.lineCap = 'round';
  g.stroke();
}

function pine(g, x, baseY, h, dark, light) {
  rr(g, x - 4, baseY - 14, 8, 16, 2, '#5b3a29');
  tri(g, x - h * 0.30, baseY - 8, x + h * 0.30, baseY - 8, x, baseY - h * 0.55, dark);
  tri(g, x - h * 0.24, baseY - h * 0.38, x + h * 0.24, baseY - h * 0.38, x, baseY - h * 0.82, dark);
  tri(g, x - h * 0.17, baseY - h * 0.64, x + h * 0.17, baseY - h * 0.64, x, baseY - h, light);
}

function cat(g, x, y, scale, fur, collar) {
  // Sitting cat, side on: haunch, chest, head, ears, curled tail.
  ell(g, x, y, 26 * scale, 20 * scale, fur);
  ell(g, x + 14 * scale, y - 20 * scale, 15 * scale, 24 * scale, fur);
  circ(g, x + 18 * scale, y - 46 * scale, 14 * scale, fur);
  tri(g, x + 7 * scale, y - 56 * scale, x + 12 * scale, y - 70 * scale, x + 16 * scale, y - 57 * scale, fur);
  tri(g, x + 20 * scale, y - 58 * scale, x + 27 * scale, y - 70 * scale, x + 29 * scale, y - 55 * scale, fur);
  g.beginPath();
  g.arc(x - 24 * scale, y + 8 * scale, 16 * scale, Math.PI * 0.9, Math.PI * 1.9);
  g.lineWidth = 7 * scale;
  g.strokeStyle = fur;
  g.lineCap = 'round';
  g.stroke();
  circ(g, x + 23 * scale, y - 47 * scale, 2.2 * scale, '#20242e');
  line(g, x + 6 * scale, y - 36 * scale, x + 28 * scale, y - 33 * scale, 4.5 * scale, collar);
  circ(g, x + 18 * scale, y - 30 * scale, 3.4 * scale, '#f6c453');
}

// ---------------------------------------------------------------- harbour

function paintHarbour(g, has, t) {
  skyGrad(g, [[0, '#f2a65a'], [0.45, '#f4845f'], [0.72, '#f2cc8f'], [1, '#f2cc8f']]);
  // Sun, low over the water; the variant shrinks and cools it.
  const sunR = has('sun') ? 27 : 38;
  circ(g, 432, 118, sunR + 16, 'rgba(255,214,150,0.35)');
  circ(g, 432, 118, sunR, has('sun') ? '#ffe3a3' : '#ffd166');
  cloud(g, 150, 66, 1.0, 'rgba(255,236,214,0.85)');
  cloud(g, 330, 44, 0.7, 'rgba(255,236,214,0.7)');
  cloud(g, 500, 180, 0.55, 'rgba(255,226,196,0.55)');
  bird(g, 238, 92, 1, '#7a3b2e');
  bird(g, 282, 72, 0.8, '#7a3b2e');
  if (!has('bird')) bird(g, 322, 98, 0.9, '#7a3b2e');
  bird(g, 120, 130, 0.7, '#7a3b2e');

  // Sea.
  const sea = g.createLinearGradient(0, 252, 0, PANEL_H);
  sea.addColorStop(0, '#2a9d8f');
  sea.addColorStop(1, '#17616b');
  g.fillStyle = sea;
  g.fillRect(0, 252, PANEL_W, PANEL_H - 252);
  const rand = rng(7101);
  g.strokeStyle = 'rgba(255,240,205,0.5)';
  g.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = 262 + rand() * 148;
    const x = rand() * PANEL_W;
    const w = 12 + rand() * 30;
    const drift = Math.sin(t * 1.4 + i * 1.7) * 3;
    g.beginPath();
    g.moveTo(x + drift, y);
    g.lineTo(x + w + drift, y);
    g.stroke();
  }
  // Sun path on the water.
  g.fillStyle = 'rgba(255,209,102,0.28)';
  for (let i = 0; i < 9; i++) {
    const y = 262 + i * 17;
    const w = 26 + i * 9 + Math.sin(t * 2 + i) * 6;
    rr(g, 432 - w / 2, y, w, 5, 2.5, 'rgba(255,209,102,0.28)');
  }

  // Rocky point and lighthouse, left.
  tri(g, 0, 300, 150, 300, 40, 238, '#6d597a');
  tri(g, 0, 300, 96, 300, 30, 252, '#59486a');
  const towerX = 66;
  for (let i = 0; i < 4; i++) {
    const y = 150 + i * 26;
    const wTop = 30 - i * 1.5;
    g.beginPath();
    g.moveTo(towerX - wTop / 2, y);
    g.lineTo(towerX + wTop / 2, y);
    g.lineTo(towerX + wTop / 2 + 1.5, y + 26);
    g.lineTo(towerX - wTop / 2 - 1.5, y + 26);
    g.closePath();
    g.fillStyle = i % 2 ? '#e63946' : '#f1faee';
    g.fill();
  }
  rr(g, towerX - 13, 128, 26, 24, 3, '#264653');
  rr(g, towerX - 8, 133, 16, 14, 2, has('lamp') ? '#3d405b' : '#ffe66d');
  if (!has('lamp')) circ(g, towerX, 140, 26, 'rgba(255,230,109,0.30)');
  tri(g, towerX - 17, 130, towerX + 17, 130, towerX, 108, '#e63946');
  rr(g, towerX - 5, 196, 10, 14, 4, '#264653');

  // Big fishing boat, centre.
  const bx = 282;
  const bob = Math.sin(t * 1.6) * 2.5;
  line(g, bx, 318 + bob, bx, 196 + bob, 5, '#5b3a29');
  tri(g, bx + 4, 202 + bob, bx + 4, 292 + bob, bx + 74, 292 + bob, '#fdf6e3');
  tri(g, bx - 4, 212 + bob, bx - 4, 292 + bob, bx - 58, 292 + bob, '#f4e3c1');
  // Sail stripe: teal on the left picture, red on the right.
  g.save();
  g.beginPath();
  g.moveTo(bx + 4, 202 + bob);
  g.lineTo(bx + 4, 292 + bob);
  g.lineTo(bx + 74, 292 + bob);
  g.closePath();
  g.clip();
  g.fillStyle = has('sail') ? '#e63946' : '#2a9d8f';
  g.fillRect(bx, 238 + bob, 80, 17);
  g.restore();
  g.beginPath();
  g.moveTo(bx - 86, 300 + bob);
  g.lineTo(bx + 92, 300 + bob);
  g.lineTo(bx + 66, 332 + bob);
  g.lineTo(bx - 58, 332 + bob);
  g.closePath();
  g.fillStyle = '#9c4a2f';
  g.fill();
  g.fillStyle = '#7c3a24';
  g.fillRect(bx - 86, 300 + bob, 178, 8);
  circ(g, bx - 34, 317 + bob, 6, '#f2cc8f');
  circ(g, bx + 2, 317 + bob, 6, '#f2cc8f');
  circ(g, bx + 38, 317 + bob, 6, '#f2cc8f');
  tri(g, bx, 196 + bob, bx, 182 + bob, bx + 26, 189 + bob, '#e63946');

  // Small boat with a flag, right.
  const sx = 462;
  const bob2 = Math.sin(t * 1.6 + 2) * 2;
  line(g, sx, 348 + bob2, sx, 282 + bob2, 4, '#5b3a29');
  tri(g, sx + 3, 288 + bob2, sx + 3, 340 + bob2, sx + 46, 340 + bob2, '#fdf6e3');
  tri(g, sx, 282 + bob2, sx, 268 + bob2, sx + (has('flag') ? -24 : 24), 275 + bob2,
    has('flag') ? '#457b9d' : '#f6c453');
  g.beginPath();
  g.moveTo(sx - 54, 346 + bob2);
  g.lineTo(sx + 58, 346 + bob2);
  g.lineTo(sx + 40, 368 + bob2);
  g.lineTo(sx - 36, 368 + bob2);
  g.closePath();
  g.fillStyle = '#457b9d';
  g.fill();

  // Buoy.
  const buoyY = 356 + Math.sin(t * 2.1) * 2;
  tri(g, 168, buoyY, 192, buoyY, 180, buoyY - 26, has('buoy') ? '#f6c453' : '#e63946');
  g.fillStyle = '#f1faee';
  g.fillRect(172, buoyY - 12, 16, 6);
  circ(g, 180, buoyY - 29, 4, '#264653');

  // Dock, crates and a lantern post along the bottom.
  g.fillStyle = '#7c5233';
  g.fillRect(0, 388, PANEL_W, 32);
  g.fillStyle = '#66422a';
  for (let x = 8; x < PANEL_W; x += 46) g.fillRect(x, 388, 4, 32);
  const crate = (x, y, s) => {
    rr(g, x, y, s, s, 3, '#b07d4f');
    g.strokeStyle = '#7c5233';
    g.lineWidth = 3;
    g.strokeRect(x + 3, y + 3, s - 6, s - 6);
    line(g, x + 3, y + 3, x + s - 3, y + s - 3, 3, '#7c5233');
  };
  crate(118, 356, 34);
  crate(154, 362, 28);
  if (!has('crate')) crate(128, 326, 30);
  crate(392, 360, 30);
  // Lantern post: the lantern itself is the difference.
  line(g, 524, 392, 524, 292, 6, '#3d405b');
  line(g, 524, 292, 506, 292, 5, '#3d405b');
  if (!has('lantern')) {
    rr(g, 494, 292, 22, 28, 4, '#264653');
    rr(g, 498, 297, 14, 17, 3, '#ffe66d');
    circ(g, 505, 306, 24, 'rgba(255,230,109,0.28)');
  }
}

// ----------------------------------------------------------------- market

function paintMarket(g, has, t) {
  skyGrad(g, [[0, '#f7e3bd'], [0.7, '#f2d5a7'], [1, '#e8c48f']]);
  // Back wall with arched windows.
  g.fillStyle = '#e9cba7';
  g.fillRect(0, 40, PANEL_W, 300);
  for (let i = 0; i < 5; i++) {
    const x = 36 + i * 108;
    g.beginPath();
    g.moveTo(x, 210);
    g.lineTo(x, 120);
    g.arc(x + 28, 120, 28, Math.PI, 0);
    g.lineTo(x + 56, 210);
    g.closePath();
    g.fillStyle = '#c98f5f';
    g.fill();
    g.beginPath();
    g.moveTo(x + 7, 204);
    g.lineTo(x + 7, 122);
    g.arc(x + 28, 122, 21, Math.PI, 0);
    g.lineTo(x + 49, 204);
    g.closePath();
    g.fillStyle = '#8ecae6';
    g.fill();
  }
  g.fillStyle = '#d9a05b';
  g.fillRect(0, 340, PANEL_W, 80);
  g.fillStyle = 'rgba(160,105,55,0.35)';
  for (let x = 0; x < PANEL_W; x += 56) g.fillRect(x, 340, 3, 80);

  // Bunting across the top; one flag changes colour.
  const flagCols = ['#e63946', '#f6c453', '#2a9d8f', '#457b9d', '#e76f51'];
  for (let i = 0; i < 12; i++) {
    const x = 14 + i * 46;
    const y = 26 + Math.sin(i / 11 * Math.PI) * 16;
    const col = has('bunting') && i === 3 ? '#7b2cbf' : flagCols[i % flagCols.length];
    tri(g, x, y, x + 30, y + 3, x + 15, y + 30, col);
  }
  g.beginPath();
  g.moveTo(0, 22);
  g.quadraticCurveTo(PANEL_W / 2, 62, PANEL_W, 22);
  g.lineWidth = 2.5;
  g.strokeStyle = '#7c5233';
  g.stroke();

  // Hanging lamps on a wire; one goes missing.
  g.beginPath();
  g.moveTo(0, 96);
  g.quadraticCurveTo(PANEL_W / 2, 128, PANEL_W, 96);
  g.lineWidth = 2;
  g.strokeStyle = '#5b4636';
  g.stroke();
  for (let i = 0; i < 6; i++) {
    if (has('lamp') && i === 4) continue;
    const x = 52 + i * 92;
    const y = 104 + Math.sin(i / 5 * Math.PI) * 13;
    line(g, x, y - 6, x, y + 8, 2, '#5b4636');
    tri(g, x - 13, y + 20, x + 13, y + 20, x, y + 6, '#264653');
    circ(g, x, y + 25, 7, '#ffe66d');
    circ(g, x, y + 25, 15, 'rgba(255,230,109,0.25)');
  }

  const stall = (x, awningA, awningB, goods) => {
    // Posts and counter.
    g.fillStyle = '#7c5233';
    g.fillRect(x + 6, 190, 7, 160);
    g.fillRect(x + 147, 190, 7, 160);
    rr(g, x, 292, 160, 58, 4, '#9c6644');
    g.fillStyle = '#7c5233';
    g.fillRect(x, 292, 160, 10);
    goods(x);
    // Striped awning with a scalloped edge.
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? awningA : awningB;
      g.beginPath();
      g.moveTo(x - 8 + i * 22, 196);
      g.lineTo(x + 14 + i * 22, 196);
      g.lineTo(x + 8 + i * 22, 156);
      g.lineTo(x - 2 + i * 22, 156);
      g.closePath();
      g.fill();
      circ(g, x + 3 + i * 22, 197, 11, i % 2 ? awningA : awningB);
    }
  };

  const fruitPile = (cx, cy, colour, leaf) => {
    const spots = [[-26, 0], [-9, 2], [9, 2], [26, 0], [-17, -14], [0, -15], [17, -14], [0, -28]];
    for (const [dx, dy] of spots) {
      circ(g, cx + dx, cy + dy, 11, colour);
      circ(g, cx + dx - 3.5, cy + dy - 3.5, 3.2, 'rgba(255,255,255,0.45)');
    }
    if (leaf) ell(g, cx + 4, cy - 40, 8, 4, '#40916c');
  };

  stall(22, '#e63946', '#fdf6e3', (x) => {
    fruitPile(x + 42, 282, '#f4842c', true);
    fruitPile(x + 116, 282, has('apples') ? '#95d355' : '#d90429', true);
  });
  // The middle awning swaps its stripe colour.
  stall(200, has('awning') ? '#7b2cbf' : '#2a9d8f', '#fdf6e3', (x) => {
    // Jars of preserves.
    const jarCols = ['#e76f51', '#f6c453', '#9b5de5', '#00bbf9'];
    for (let i = 0; i < 4; i++) {
      const jx = x + 22 + i * 36;
      const col = has('jar') && i === 2 ? '#2a9d8f' : jarCols[i];
      rr(g, jx, 246, 26, 44, 6, col);
      rr(g, jx + 2, 238, 22, 10, 3, '#7c5233');
      rr(g, jx + 5, 258, 16, 16, 3, 'rgba(255,246,227,0.85)');
    }
  });
  stall(378, '#457b9d', '#fdf6e3', (x) => {
    // Bolts of cloth.
    const cloth = ['#e63946', '#f6c453', '#2a9d8f', '#7b2cbf'];
    for (let i = 0; i < 4; i++) {
      rr(g, x + 16 + i * 34, 232 + (i % 2) * 8, 28, 58, 8, cloth[i]);
      ell(g, x + 30 + i * 34, 232 + (i % 2) * 8, 14, 6, 'rgba(255,255,255,0.35)');
    }
  });

  // Sign over the middle stall; its board changes colour.
  rr(g, 228, 108, 104, 34, 6, has('sign') ? '#264653' : '#9c4a2f');
  g.fillStyle = '#fdf6e3';
  g.font = 'bold 21px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PASAR', 280, 126);

  // Baskets on the ground; one is gone on the right.
  const basket = (x, y, fill) => {
    g.beginPath();
    g.moveTo(x - 26, y);
    g.lineTo(x + 26, y);
    g.lineTo(x + 19, y + 30);
    g.lineTo(x - 19, y + 30);
    g.closePath();
    g.fillStyle = '#b07d4f';
    g.fill();
    g.strokeStyle = '#7c5233';
    g.lineWidth = 2.5;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(x - 26 + i * 2, y + i * 8);
      g.lineTo(x + 26 - i * 2, y + i * 8);
      g.stroke();
    }
    circ(g, x - 12, y - 4, 10, fill);
    circ(g, x + 2, y - 8, 10, fill);
    circ(g, x + 15, y - 3, 10, fill);
  };
  if (!has('basket')) basket(66, 362, '#f6c453');
  basket(330, 366, '#e76f51');

  // The market cat, collar and all.
  cat(g, 478, 384, 0.92, '#4a4e69', has('cat') ? '#2a9d8f' : '#e63946');
  // A butterfly drifting over the fruit, same in both pictures.
  const fx = 150 + Math.sin(t * 0.9) * 26;
  const fy = 216 + Math.cos(t * 1.3) * 10;
  const flap = 0.55 + Math.abs(Math.sin(t * 9)) * 0.45;
  ell(g, fx - 8 * flap, fy, 9 * flap, 6, '#9b5de5');
  ell(g, fx + 8 * flap, fy, 9 * flap, 6, '#9b5de5');
  ell(g, fx, fy + 2, 2.6, 7, '#3d405b');
}

// ----------------------------------------------------------------- garden

function paintGarden(g, has, t) {
  skyGrad(g, [[0, '#a8dadc'], [0.55, '#d8f3dc'], [1, '#d8f3dc']]);
  circ(g, 492, 62, 30, '#ffe66d');
  circ(g, 492, 62, 44, 'rgba(255,230,109,0.35)');
  cloud(g, 150, 58, 0.9, 'rgba(255,255,255,0.92)');
  cloud(g, 360, 40, 0.65, 'rgba(255,255,255,0.85)');
  // Rolling hills and lawn.
  ell(g, 90, 330, 300, 130, '#95d5b2');
  ell(g, 500, 340, 320, 140, '#74c69d');
  g.fillStyle = '#52b788';
  g.fillRect(0, 318, PANEL_W, PANEL_H - 318);
  const rand = rng(4242);
  g.strokeStyle = 'rgba(27,94,62,0.5)';
  g.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = rand() * PANEL_W;
    const y = 326 + rand() * 88;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 2, y - 7 - rand() * 5);
    g.stroke();
  }

  // The big tree, left, with apples and a birdhouse.
  g.beginPath();
  g.moveTo(96, 330);
  g.quadraticCurveTo(104, 240, 92, 180);
  g.lineTo(128, 180);
  g.quadraticCurveTo(122, 250, 134, 330);
  g.closePath();
  g.fillStyle = '#7c5233';
  g.fill();
  line(g, 112, 210, 58, 158, 11, '#7c5233');
  line(g, 114, 196, 178, 146, 10, '#7c5233');
  const canopy = [[112, 116, 74], [56, 146, 48], [168, 142, 52], [112, 74, 50]];
  for (const [x, y, r] of canopy) circ(g, x, y, r, '#2d6a4f');
  for (const [x, y, r] of canopy) circ(g, x - r * 0.25, y - r * 0.3, r * 0.62, '#40916c');
  const apples = [[70, 110], [128, 84], [164, 150], [96, 158], [146, 112], [52, 160]];
  apples.forEach(([x, y], i) => {
    if (has('apples') && i === 4) return;
    circ(g, x, y, 7.5, '#e63946');
    circ(g, x - 2.5, y - 2.5, 2.4, 'rgba(255,255,255,0.55)');
  });
  // Birdhouse hanging from the right branch; its roof changes colour.
  line(g, 196, 150, 196, 176, 2.5, '#5b4636');
  rr(g, 180, 176, 32, 36, 3, '#f4a261');
  tri(g, 174, 178, 218, 178, 196, 158, has('birdhouse') ? '#2a9d8f' : '#e63946');
  circ(g, 196, 192, 7, '#5b3a29');
  line(g, 188, 206, 204, 206, 3.5, '#5b3a29');

  // Picket fence across the back; one plank is missing on the right.
  for (let i = 0; i < 13; i++) {
    const x = 252 + i * 24;
    if (has('fence') && i === 9) continue;
    g.beginPath();
    g.moveTo(x, 316);
    g.lineTo(x, 272);
    g.lineTo(x + 8, 262);
    g.lineTo(x + 16, 272);
    g.lineTo(x + 16, 316);
    g.closePath();
    g.fillStyle = '#fdf6e3';
    g.fill();
    g.strokeStyle = 'rgba(160,130,90,0.6)';
    g.lineWidth = 1.5;
    g.stroke();
  }
  g.fillStyle = 'rgba(230,214,180,0.9)';
  g.fillRect(252, 284, 308, 7);
  g.fillRect(252, 302, 308, 7);

  // Flower beds.
  const flower = (x, y, petal) => {
    line(g, x, y + 16, x, y, 3, '#2d6a4f');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circ(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, petal);
    }
    circ(g, x, y, 4.5, '#ffe66d');
  };
  const bedCols = ['#ef476f', '#ffd166', '#9b5de5', '#f4842c', '#ef476f', '#ffd166'];
  bedCols.forEach((col, i) => {
    const c = has('flower') && i === 3 ? '#00bbf9' : col;
    flower(286 + i * 34, 356 + (i % 2) * 14, c);
  });
  flower(52, 368, '#ef476f');
  flower(88, 384, '#ffd166');
  flower(512, 378, '#9b5de5');

  // Watering can; it changes colour.
  const canCol = has('can') ? '#e76f51' : '#457b9d';
  rr(g, 196, 356, 52, 38, 8, canCol);
  tri(g, 196, 366, 162, 344, 196, 386, canCol);
  circ(g, 160, 342, 8, canCol);
  g.beginPath();
  g.arc(222, 356, 20, Math.PI, 0);
  g.lineWidth = 6;
  g.strokeStyle = canCol;
  g.stroke();
  ell(g, 222, 358, 20, 5, 'rgba(255,255,255,0.35)');

  // Mushrooms by the trunk; one vanishes.
  const mushroom = (x, y, s) => {
    rr(g, x - 5 * s, y - 14 * s, 10 * s, 16 * s, 4 * s, '#fdf6e3');
    g.beginPath();
    g.arc(x, y - 12 * s, 17 * s, Math.PI, 0);
    g.closePath();
    g.fillStyle = '#e63946';
    g.fill();
    circ(g, x - 7 * s, y - 20 * s, 3 * s, '#fdf6e3');
    circ(g, x + 6 * s, y - 16 * s, 2.4 * s, '#fdf6e3');
  };
  mushroom(66, 404, 1);
  if (!has('mushroom')) mushroom(102, 408, 0.75);

  // Puddle with a paper boat; the boat is the difference.
  ell(g, 392, 402, 74, 15, '#8ecae6');
  ell(g, 392, 400, 60, 11, '#a9d6e5');
  if (!has('boat')) {
    tri(g, 378, 398, 406, 398, 392, 378, '#fdf6e3');
    tri(g, 392, 398, 392, 382, 404, 398, '#e9dcc3');
  }

  // Butterflies; one is missing on the right.
  const butterfly = (x, y, col, phase) => {
    const flap = 0.5 + Math.abs(Math.sin(t * 8 + phase)) * 0.5;
    ell(g, x - 9 * flap, y, 10 * flap, 7, col);
    ell(g, x + 9 * flap, y, 10 * flap, 7, col);
    ell(g, x, y + 3, 2.8, 8, '#3d405b');
  };
  butterfly(330 + Math.sin(t * 0.8) * 14, 150 + Math.cos(t * 1.1) * 8, '#f4842c', 0);
  if (!has('butterfly')) butterfly(448, 196 + Math.sin(t * 1.4) * 6, '#9b5de5', 2);
}

// ------------------------------------------------------------------- camp

function paintCamp(g, has, t) {
  skyGrad(g, [[0, '#14213d'], [0.55, '#2b3a67'], [1, '#3d5a80']]);
  const rand = rng(90210);
  for (let i = 0; i < 110; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 230;
    const r = 0.8 + rand() * 1.7;
    circ(g, x, y, r, `rgba(255,246,220,${0.45 + rand() * 0.55})`);
  }
  // Moon: full on the left, crescent on the right.
  circ(g, 472, 76, 34, 'rgba(255,240,200,0.22)');
  circ(g, 472, 76, 27, '#f6ead2');
  circ(g, 462, 66, 6, '#e3d3ae');
  circ(g, 482, 86, 4.5, '#e3d3ae');
  if (has('moon')) circ(g, 486, 66, 24, '#1d2c50');
  // A shooting star that only one picture caught.
  if (!has('star')) {
    const grad = g.createLinearGradient(300, 58, 352, 88);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, '#ffffff');
    g.beginPath();
    g.moveTo(300, 58);
    g.lineTo(352, 88);
    g.lineWidth = 3;
    g.strokeStyle = grad;
    g.lineCap = 'round';
    g.stroke();
    circ(g, 354, 89, 3.5, '#ffffff');
  }

  // Mountain range; the big snow cap shrinks.
  tri(g, -30, 300, 170, 300, 70, 128, '#3d5a80');
  tri(g, 90, 300, 340, 300, 215, 96, '#2b3a67');
  tri(g, 300, 300, 590, 300, 445, 150, '#3d5a80');
  const cap = has('snow') ? 0.16 : 0.30;
  tri(g, 215 - 125 * cap, 96 + 204 * cap, 215 + 125 * cap, 96 + 204 * cap, 215, 96, '#eef4fb');
  tri(g, 70 - 32, 128 + 55, 70 + 32, 128 + 55, 70, 128, '#dbe7f5');
  tri(g, 445 - 30, 150 + 52, 445 + 30, 150 + 52, 445, 150, '#dbe7f5');

  g.fillStyle = '#1e3a34';
  g.fillRect(0, 300, PANEL_W, PANEL_H - 300);
  ell(g, 280, 420, 360, 70, '#265046');

  // Pine forest; one tree is missing on the right.
  pine(g, 44, 348, 118, '#14342b', '#1e4d3f');
  if (!has('pine')) pine(g, 104, 356, 96, '#14342b', '#1e4d3f');
  pine(g, 160, 344, 76, '#14342b', '#1e4d3f');
  pine(g, 512, 350, 108, '#14342b', '#1e4d3f');
  pine(g, 552, 342, 82, '#14342b', '#1e4d3f');

  // Owl on a branch, eyes open or shut.
  line(g, 470, 196, 548, 182, 7, '#5b3a29');
  ell(g, 516, 168, 17, 22, '#8a5a44');
  ell(g, 516, 176, 11, 14, '#e8d5b5');
  circ(g, 516, 146, 14, '#8a5a44');
  tri(g, 504, 138, 506, 126, 513, 135, '#8a5a44');
  tri(g, 519, 135, 526, 126, 528, 138, '#8a5a44');
  if (has('owl')) {
    line(g, 506, 147, 513, 147, 2.6, '#20242e');
    line(g, 519, 147, 526, 147, 2.6, '#20242e');
  } else {
    circ(g, 510, 147, 4.6, '#ffe66d');
    circ(g, 522, 147, 4.6, '#ffe66d');
    circ(g, 510, 147, 2, '#20242e');
    circ(g, 522, 147, 2, '#20242e');
  }
  tri(g, 512, 152, 520, 152, 516, 157, '#f4842c');

  // Tent; its door flap opens on the right.
  tri(g, 196, 372, 356, 372, 276, 262, '#e76f51');
  tri(g, 196, 372, 276, 262, 240, 372, '#d65f43');
  if (has('tent')) {
    tri(g, 276, 300, 306, 372, 246, 372, '#5b2c20');
    tri(g, 276, 300, 306, 372, 288, 372, '#f4a261');
    circ(g, 276, 344, 17, 'rgba(255,196,86,0.55)');
  } else {
    tri(g, 276, 300, 304, 372, 248, 372, '#b34a32');
    line(g, 276, 300, 276, 372, 3, '#8c3826');
  }
  line(g, 276, 262, 276, 240, 3.5, '#5b3a29');
  tri(g, 276, 240, 276, 254, 298, 247, '#f6c453');
  line(g, 196, 372, 168, 388, 2.5, '#cbbf9f');
  line(g, 356, 372, 384, 388, 2.5, '#cbbf9f');

  // Backpack by the tent; it changes colour.
  const pack = has('pack') ? '#457b9d' : '#e63946';
  rr(g, 150, 344, 40, 48, 13, pack);
  rr(g, 158, 366, 24, 20, 7, 'rgba(255,255,255,0.30)');
  g.beginPath();
  g.arc(170, 346, 13, Math.PI, 0);
  g.lineWidth = 6;
  g.strokeStyle = pack;
  g.stroke();

  // Campfire with a kettle; the flame colour is the difference.
  const fx = 424;
  const fy = 386;
  circ(g, fx, fy - 16, 46 + Math.sin(t * 7) * 4, 'rgba(255,170,60,0.20)');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ell(g, fx + Math.cos(a) * 34, fy + 8 + Math.sin(a) * 7, 10, 7, '#6c757d');
  }
  line(g, fx - 26, fy + 6, fx + 24, fy - 6, 9, '#5b3a29');
  line(g, fx + 26, fy + 6, fx - 24, fy - 6, 9, '#6f4630');
  const flick = Math.sin(t * 11) * 3 + Math.sin(t * 23) * 1.6;
  const flameOuter = has('fire') ? '#4cc9f0' : '#f4842c';
  const flameInner = has('fire') ? '#b8f1ff' : '#ffd166';
  g.beginPath();
  g.moveTo(fx - 17, fy);
  g.quadraticCurveTo(fx - 14, fy - 30, fx + flick, fy - 52);
  g.quadraticCurveTo(fx + 15, fy - 28, fx + 17, fy);
  g.closePath();
  g.fillStyle = flameOuter;
  g.fill();
  g.beginPath();
  g.moveTo(fx - 9, fy);
  g.quadraticCurveTo(fx - 7, fy - 18, fx + flick * 0.6, fy - 34);
  g.quadraticCurveTo(fx + 8, fy - 16, fx + 9, fy);
  g.closePath();
  g.fillStyle = flameInner;
  g.fill();

  // Mug on a stump; gone on the right.
  rr(g, 486, 376, 34, 30, 4, '#7c5233');
  ell(g, 503, 376, 17, 5, '#b07d4f');
  if (!has('mug')) {
    rr(g, 493, 352, 20, 22, 4, '#f6c453');
    g.beginPath();
    g.arc(516, 363, 7, -Math.PI / 2, Math.PI / 2);
    g.lineWidth = 4;
    g.strokeStyle = '#f6c453';
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2.4;
    for (const dx of [-4, 4]) {
      g.beginPath();
      g.moveTo(503 + dx, 346);
      g.quadraticCurveTo(503 + dx + Math.sin(t * 3 + dx) * 3, 336, 503 + dx, 328);
      g.stroke();
    }
  }
}

// --------------------------------------------------------------- rooftops

function paintRooftops(g, has, t) {
  skyGrad(g, [[0, '#1b263b'], [0.6, '#2c3e63'], [1, '#415a77']]);
  const rand = rng(1357);
  for (let i = 0; i < 80; i++) {
    circ(g, rand() * PANEL_W, rand() * 190, 0.8 + rand() * 1.4,
      `rgba(255,246,220,${0.35 + rand() * 0.6})`);
  }
  circ(g, 178, 56, 22, '#f6ead2');
  circ(g, 178, 56, 33, 'rgba(246,234,210,0.20)');
  circ(g, 170, 49, 4.5, '#e3d3ae');
  cloud(g, 220, 52, 0.8, 'rgba(65,90,119,0.85)');
  cloud(g, 430, 84, 0.65, 'rgba(65,90,119,0.75)');

  // Back row of buildings with lit windows; one window goes dark.
  const building = (x, y, w, h, colour, seed, darkAt) => {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
    const r = rng(seed);
    for (let row = 0; row < Math.floor((h - 24) / 34); row++) {
      for (let col = 0; col < Math.floor((w - 18) / 30); col++) {
        const wx = x + 12 + col * 30;
        const wy = y + 16 + row * 34;
        const lit = r() > 0.42;
        const dark = darkAt && darkAt[0] === col && darkAt[1] === row;
        rr(g, wx, wy, 17, 22, 2, lit && !dark ? '#ffd166' : '#22304a');
        if (lit && !dark) rr(g, wx, wy, 17, 7, 2, 'rgba(255,255,255,0.35)');
      }
    }
  };
  building(0, 150, 128, 270, '#2b3a55', 11, has('window') ? [2, 1] : null);
  building(140, 196, 104, 224, '#24334d', 22, null);
  building(408, 168, 152, 252, '#2b3a55', 33, null);

  // Water tower on the left roof; its stripe changes.
  line(g, 52, 150, 40, 104, 5, '#5b4636');
  line(g, 96, 150, 108, 104, 5, '#5b4636');
  line(g, 44, 128, 104, 128, 4, '#5b4636');
  rr(g, 34, 58, 80, 50, 8, '#8a5a44');
  g.fillStyle = has('tower') ? '#2a9d8f' : '#e63946';
  g.fillRect(34, 78, 80, 11);
  tri(g, 28, 60, 120, 60, 74, 34, '#5b3a29');

  // Front rooftops.
  g.fillStyle = '#1a2438';
  g.beginPath();
  g.moveTo(0, 420);
  g.lineTo(0, 330);
  g.lineTo(150, 292);
  g.lineTo(310, 330);
  g.lineTo(310, 420);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(300, 420);
  g.lineTo(300, 348);
  g.lineTo(440, 312);
  g.lineTo(560, 348);
  g.lineTo(560, 420);
  g.closePath();
  g.fill();
  // Roof tiles.
  g.strokeStyle = 'rgba(120,150,190,0.28)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(6, 344 + i * 13);
    g.lineTo(304, 344 + i * 13 - 8);
    g.stroke();
  }

  // Chimney with smoke; one puff is missing.
  rr(g, 196, 258, 30, 52, 3, '#6d4c41');
  rr(g, 192, 250, 38, 12, 3, '#8a5a44');
  const puffs = [[211, 232, 11], [222, 210, 15], [240, 184, 19], [264, 156, 24]];
  puffs.forEach(([x, y, r], i) => {
    if (has('smoke') && i === 2) return;
    circ(g, x + Math.sin(t * 0.9 + i) * 2, y, r, 'rgba(200,214,232,0.55)');
  });

  // Antenna and dish on the right roof; the dish vanishes.
  line(g, 452, 322, 452, 238, 4, '#9db2ce');
  line(g, 428, 256, 476, 256, 3, '#9db2ce');
  line(g, 434, 274, 470, 274, 3, '#9db2ce');
  circ(g, 452, 234, 4, '#e63946');
  if (!has('dish')) {
    g.beginPath();
    g.arc(502, 300, 24, Math.PI * 0.55, Math.PI * 1.5);
    g.lineTo(502, 300);
    g.closePath();
    g.fillStyle = '#c9d6e8';
    g.fill();
    line(g, 502, 300, 488, 284, 3, '#9db2ce');
    line(g, 502, 300, 502, 330, 4, '#9db2ce');
  }

  // The rooftop cat, tail up or down.
  const cx = 118;
  const cy = 300;
  ell(g, cx, cy, 24, 16, '#0f1626');
  circ(g, cx + 20, cy - 16, 12, '#0f1626');
  tri(g, cx + 11, cy - 24, cx + 15, cy - 36, cx + 19, cy - 25, '#0f1626');
  tri(g, cx + 21, cy - 26, cx + 28, cy - 36, cx + 30, cy - 23, '#0f1626');
  circ(g, cx + 24, cy - 17, 2, '#ffe66d');
  g.beginPath();
  if (has('cat')) {
    g.moveTo(cx - 22, cy + 6);
    g.quadraticCurveTo(cx - 44, cy + 12, cx - 52, cy + 2);
  } else {
    g.moveTo(cx - 22, cy - 2);
    g.quadraticCurveTo(cx - 42, cy - 22, cx - 34, cy - 42);
  }
  g.lineWidth = 7;
  g.strokeStyle = '#0f1626';
  g.lineCap = 'round';
  g.stroke();

  // Clothesline between the roofs; one shirt changes colour.
  g.beginPath();
  g.moveTo(252, 300);
  g.quadraticCurveTo(330, 330, 408, 302);
  g.lineWidth = 2.5;
  g.strokeStyle = '#9db2ce';
  g.stroke();
  const shirt = (x, y, col) => {
    g.beginPath();
    g.moveTo(x - 16, y);
    g.lineTo(x - 24, y + 12);
    g.lineTo(x - 13, y + 16);
    g.lineTo(x - 13, y + 38);
    g.lineTo(x + 13, y + 38);
    g.lineTo(x + 13, y + 16);
    g.lineTo(x + 24, y + 12);
    g.lineTo(x + 16, y);
    g.quadraticCurveTo(x, y + 8, x - 16, y);
    g.closePath();
    g.fillStyle = col;
    g.fill();
  };
  shirt(292, 310, '#f1faee');
  shirt(338, 316, has('shirt') ? '#e63946' : '#2a9d8f');
  shirt(384, 310, '#f6c453');

  // Neon sign; one letter goes dark.
  rr(g, 430, 356, 112, 40, 8, '#141d30');
  g.font = 'bold 27px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const word = 'KOPI';
  for (let i = 0; i < word.length; i++) {
    const dark = has('neon') && i === 1;
    g.fillStyle = dark ? '#3a4a66' : '#ff8fab';
    if (!dark) {
      g.shadowColor = '#ff5d8f';
      g.shadowBlur = 13;
    }
    g.fillText(word[i], 456 + i * 24, 377);
    g.shadowBlur = 0;
  }

  // Street lamp at the corner; lit or dark.
  line(g, 36, 420, 36, 348, 6, '#0f1626');
  line(g, 36, 348, 58, 348, 5, '#0f1626');
  if (has('lamp')) {
    circ(g, 62, 356, 9, '#33415c');
  } else {
    circ(g, 62, 356, 26, 'rgba(255,214,120,0.30)');
    circ(g, 62, 356, 9, '#ffd166');
  }
}

export const SCENES = [
  {
    name: 'Pelabuhan Fajar',
    sub: 'Dawn Harbour',
    paint: paintHarbour,
    diffs: [
      { id: 'sun', x: 432, y: 118, r: 44, label: 'the sun shrank' },
      { id: 'bird', x: 322, y: 98, r: 30, label: 'a bird flew off' },
      { id: 'lamp', x: 66, y: 140, r: 30, label: 'the lighthouse went dark' },
      { id: 'sail', x: 322, y: 246, r: 40, label: 'the sail stripe changed colour' },
      { id: 'flag', x: 462, y: 275, r: 30, label: 'the little flag turned' },
      { id: 'buoy', x: 180, y: 342, r: 30, label: 'the buoy was repainted' },
      { id: 'crate', x: 143, y: 341, r: 34, label: 'a crate went missing' },
      { id: 'lantern', x: 505, y: 306, r: 30, label: 'the dock lantern vanished' },
    ],
  },
  {
    name: 'Pasar Pagi',
    sub: 'Morning Market',
    paint: paintMarket,
    diffs: [
      { id: 'bunting', x: 167, y: 48, r: 30, label: 'one bunting flag changed colour' },
      { id: 'lamp', x: 420, y: 132, r: 30, label: 'a hanging lamp is gone' },
      { id: 'sign', x: 280, y: 125, r: 38, label: 'the market sign was repainted' },
      { id: 'awning', x: 280, y: 176, r: 42, label: 'the middle awning changed stripes' },
      { id: 'apples', x: 138, y: 266, r: 38, label: 'the apples turned green' },
      { id: 'jar', x: 306, y: 262, r: 32, label: 'a jar of preserves changed colour' },
      { id: 'basket', x: 66, y: 368, r: 36, label: 'a basket of lemons vanished' },
      { id: 'cat', x: 496, y: 352, r: 34, label: "the cat's collar changed colour" },
    ],
  },
  {
    name: 'Kebun Hujan',
    sub: 'Rain Garden',
    paint: paintGarden,
    diffs: [
      { id: 'apples', x: 146, y: 112, r: 30, label: 'an apple was picked' },
      { id: 'birdhouse', x: 196, y: 170, r: 32, label: 'the birdhouse roof changed colour' },
      { id: 'butterfly', x: 448, y: 196, r: 32, label: 'a butterfly fluttered away' },
      { id: 'fence', x: 476, y: 289, r: 30, label: 'a fence plank is missing' },
      { id: 'flower', x: 388, y: 370, r: 30, label: 'one flower bloomed blue' },
      { id: 'can', x: 214, y: 368, r: 38, label: 'the watering can changed colour' },
      { id: 'mushroom', x: 102, y: 398, r: 28, label: 'a mushroom disappeared' },
      { id: 'boat', x: 392, y: 390, r: 32, label: 'the paper boat sank' },
    ],
  },
  {
    name: 'Kemah Gunung',
    sub: 'Mountain Camp',
    paint: paintCamp,
    diffs: [
      { id: 'moon', x: 472, y: 76, r: 38, label: 'the moon waned' },
      { id: 'star', x: 332, y: 76, r: 36, label: 'the shooting star faded' },
      { id: 'snow', x: 215, y: 128, r: 40, label: 'the snow cap melted back' },
      { id: 'pine', x: 104, y: 312, r: 40, label: 'a pine tree is gone' },
      { id: 'owl', x: 516, y: 152, r: 32, label: 'the owl fell asleep' },
      { id: 'tent', x: 276, y: 336, r: 40, label: 'the tent door opened' },
      { id: 'pack', x: 170, y: 368, r: 34, label: 'the backpack changed colour' },
      { id: 'fire', x: 424, y: 362, r: 40, label: 'the fire burned blue' },
      { id: 'mug', x: 503, y: 362, r: 30, label: 'the mug of cocoa vanished' },
    ],
  },
  {
    name: 'Atap Kota',
    sub: 'City Rooftops',
    paint: paintRooftops,
    diffs: [
      { id: 'tower', x: 74, y: 84, r: 40, label: 'the water tower stripe changed' },
      { id: 'window', x: 81, y: 201, r: 30, label: 'a window went dark' },
      { id: 'smoke', x: 240, y: 184, r: 34, label: 'a puff of smoke is missing' },
      { id: 'cat', x: 92, y: 282, r: 38, label: "the cat's tail dropped" },
      { id: 'dish', x: 496, y: 302, r: 34, label: 'the satellite dish vanished' },
      { id: 'shirt', x: 338, y: 334, r: 32, label: 'a shirt changed colour' },
      { id: 'neon', x: 480, y: 377, r: 30, label: 'a neon letter went dark' },
      { id: 'lamp', x: 62, y: 356, r: 30, label: 'the street lamp went out' },
    ],
  },
];
