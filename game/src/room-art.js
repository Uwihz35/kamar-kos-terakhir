// The room itself: one boarding-house (kos) room in a single frame, drawn
// entirely with canvas shapes. Rain window, bed (with a dark under-bed
// gap where the UV loupe hides), study desk with a keypad drawer and a
// dial safe under it, wardrobe, and the padlocked door with its brass
// number 7 and the 4-letter chain word lock. LAYOUT is shared with
// puzzles.js so every clickable hotspot sits exactly on the object it
// names. Two v2 layers sit on top of the v1 room: mouse parallax (wall
// paper drifts against furniture against the door, a shallow diorama)
// and dawn progression -- every lock opened eases the rain and lightens
// the window from storm night toward morning, so the room itself shows
// how close escape is.

import { roundRect, drawItemIcon } from './inventory.js';

export const LAYOUT = {
  window:   { x: 64,  y: 92,  w: 228, h: 252, label: 'Rain window' },
  bed:      { x: 48,  y: 448, w: 368, h: 154, label: 'Bed' },
  underbed: { x: 64,  y: 556, w: 320, h: 46, label: 'Under the bed' },
  poster:   { x: 330, y: 92,  w: 150, h: 196, label: 'Motorbike poster' },
  calendar: { x: 502, y: 92,  w: 130, h: 168, label: 'Wall calendar' },
  piket:    { x: 652, y: 92,  w: 118, h: 152, label: 'Piket roster' },
  clock:    { x: 798, y: 88,  w: 84,  h: 84,  label: 'Wall clock' },
  vent:     { x: 1042, y: 70, w: 126, h: 44,  label: 'Vent cover' },
  wardrobe: { x: 806, y: 192, w: 156, h: 408, label: 'Wardrobe' },
  desk:     { x: 452, y: 404, w: 344, h: 198, label: 'Study desk' },
  receipt:  { x: 548, y: 372, w: 86,  h: 40,  label: 'Warteg receipt' },
  keypad:   { x: 646, y: 442, w: 138, h: 86,  label: 'Keypad drawer' },
  safe:     { x: 464, y: 494, w: 122, h: 108, label: 'Mini safe (dial)' },
  door:     { x: 986, y: 122, w: 226, h: 480, label: 'Locked door' },
  doormat:  { x: 1002, y: 602, w: 196, h: 40,  label: 'Doormat' },
};

function label(ctx, text, x, y, color) {
  ctx.fillStyle = color || 'rgba(244,239,226,0.92)';
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function shadowEllipse(ctx, cx, cy, rx, ry, alpha) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

// 0 = storm night, 1 = full dawn. Each of the four locks opened moves
// the night a quarter of the way to morning; escaping completes it.
export function dawnAmount(state) {
  if (state.flags.doorOpen) return 1;
  const open = ['keypad', 'dial', 'door', 'chain']
    .filter((k) => state.locks && state.locks[k]).length;
  return open / 4;
}

function mix3(a, b, c, f) {
  return f < 0.5 ? mix(a, b, f * 2) : mix(b, c, (f - 0.5) * 2);
}

function mix(a, b, f) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * f)).join(',') + ')';
}

export function drawRoom(ctx, state, t) {
  const W = 1280;
  const dawn = dawnAmount(state);
  // ---- wall and floor -------------------------------------------------
  const wall = ctx.createLinearGradient(0, 0, 0, 610);
  wall.addColorStop(0, mix('#24343e', '#4a3a34', dawn));
  wall.addColorStop(0.55, mix('#1d2c35', '#3d2f2c', dawn));
  wall.addColorStop(1, mix('#16222a', '#2e2422', dawn));
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 612);
  // damp patches and peeling paint, the kos signature
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  [[180, 380, 130, 46], [700, 300, 170, 60], [900, 150, 90, 40], [420, 560, 200, 40]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 80; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 612); ctx.stroke(); }
  const floor = ctx.createLinearGradient(0, 600, 0, 720);
  floor.addColorStop(0, '#4a3524');
  floor.addColorStop(1, '#2e2015');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(0, 612 + i * 13); ctx.lineTo(W, 612 + i * 13); ctx.stroke();
  }
  ctx.fillStyle = '#0f181f';
  ctx.fillRect(0, 596, W, 7); // skirting board
  // woven rug in the middle of the floor
  ctx.save();
  ctx.beginPath(); ctx.ellipse(560, 634, 250, 26, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#6d2f35'; ctx.fillRect(300, 600, 520, 70);
  ctx.fillStyle = '#8a4048';
  for (let x = 310; x < 820; x += 42) ctx.fillRect(x, 600, 20, 70);
  ctx.restore();

  // Mouse parallax: three depth layers drift against each other by a
  // few pixels, so the flat frame reads as a shallow diorama. Hotspots
  // stay put; the drift is smaller than every target.
  const mx = state.mouse ? (state.mouse.x / W - 0.5) : 0;
  const my = state.mouse ? (state.mouse.y / 720 - 0.5) : 0;
  const layer = (depth, fn) => {
    ctx.save();
    ctx.translate(-mx * depth, -my * depth * 0.55);
    fn();
    ctx.restore();
  };
  layer(7, () => { // back wall: window and paper
    drawWindow(ctx, state, t);
    drawPoster(ctx);
    drawCalendar(ctx, state);
    drawPiket(ctx);
    drawClock(ctx, state, t);
    drawVent(ctx, state);
  });
  layer(3.5, () => { // furniture
    drawWardrobe(ctx, state);
    drawBed(ctx, state, t);
    drawDesk(ctx, state, t);
  });
  layer(1.5, () => { // door, nearest the viewer
    drawDoor(ctx, state, t);
    drawDoormat(ctx, state);
  });
  drawInkSparkles(ctx, state, t);

  // warm lamp pool over the desk, cool moon spill from the window
  const lamp = ctx.createRadialGradient(520, 400, 20, 520, 400, 360);
  lamp.addColorStop(0, 'rgba(255,196,96,0.30)');
  lamp.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lamp; ctx.fillRect(140, 60, 760, 560);
  const moon = ctx.createRadialGradient(178, 210, 10, 178, 210, 330);
  moon.addColorStop(0, 'rgba(140,180,220,0.20)');
  moon.addColorStop(1, 'rgba(140,180,220,0)');
  ctx.fillStyle = moon; ctx.fillRect(0, 60, 560, 560);
  if (state.flags.flashlightOn) {
    const beam = ctx.createRadialGradient(640, 560, 10, 640, 560, 300);
    beam.addColorStop(0, 'rgba(255,240,190,0.16)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = beam; ctx.fillRect(320, 280, 640, 380);
  }
  // dawn wash: warm light creeps in from the window as locks open
  if (dawn > 0) {
    const wash = ctx.createLinearGradient(0, 0, W, 720);
    wash.addColorStop(0, `rgba(255,170,90,${0.20 * dawn})`);
    wash.addColorStop(0.55, `rgba(255,150,80,${0.07 * dawn})`);
    wash.addColorStop(1, 'rgba(255,140,70,0)');
    ctx.fillStyle = wash; ctx.fillRect(0, 0, W, 720);
    // light shaft from the window across the floor
    ctx.fillStyle = `rgba(255,205,140,${0.10 * dawn})`;
    ctx.beginPath();
    ctx.moveTo(90, 120); ctx.lineTo(280, 120); ctx.lineTo(620, 612); ctx.lineTo(300, 612);
    ctx.closePath(); ctx.fill();
  }
  // vignette: unease at the edges
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, 720);
  // foreground depth: a hanging bulb cord and door-frame edge, near and
  // dark, so the room sits behind something instead of on a flat card
  ctx.strokeStyle = 'rgba(5,8,11,0.85)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1236, 56); ctx.quadraticCurveTo(1218, 150, 1230, 214); ctx.stroke();
  ctx.fillStyle = 'rgba(5,8,11,0.9)';
  ctx.beginPath(); ctx.arc(1230, 228, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.9)';
  ctx.beginPath(); ctx.arc(1230, 228, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(5,8,11,0.55)';
  ctx.fillRect(0, 56, 14, 596);
}

// With the loupe raised, unread invisible-ink spots shimmer violet so
// the player knows which paper to sweep; read letters stay as a small
// glowing initial in the margin.
function drawInkSparkles(ctx, state, t) {
  const spots = [
    ['calendar', 'inkCalendar', 'P', 600, 185],
    ['poster', 'inkPoster', 'A', 430, 190],
    ['piket', 'inkPiket', 'G', 711, 168],
    ['receipt', 'inkReceipt', 'I', 591, 392],
  ];
  for (const [, clue, letter, x, y] of spots) {
    const read = state.cluesFound.includes(clue);
    if (read) {
      ctx.fillStyle = 'rgba(190,140,255,0.95)';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(letter, x, y);
    } else if (state.loupeOn) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 5 + x);
      ctx.fillStyle = `rgba(190,140,255,${pulse})`;
      ctx.font = 'bold 19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', x, y);
    }
  }
}

function drawWindow(ctx, state, t) {
  const r = LAYOUT.window;
  shadowEllipse(ctx, r.x + r.w / 2, r.y + r.h + 14, 130, 12, 0.3);
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  const dawn = dawnAmount(state);
  sky.addColorStop(0, mix3('#0e2233', '#4a3a63', '#f2b26b', dawn));
  sky.addColorStop(1, mix3('#1b3a4d', '#a35a6b', '#f7d9a0', dawn));
  ctx.fillStyle = sky;
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  ctx.save();
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.clip();
  // moon behind cloud / dawn sun
  ctx.fillStyle = mix('#dfe9ef', '#fff3cf', dawn);
  ctx.beginPath(); ctx.arc(r.x + 168, r.y + 58 - dawn * 10, 19 + dawn * 8, 0, Math.PI * 2); ctx.fill();
  if (dawn > 0.15) { // sun glow grows as the night loses
    const glow = ctx.createRadialGradient(r.x + 168, r.y + 52, 4, r.x + 168, r.y + 52, 120);
    glow.addColorStop(0, `rgba(255,220,160,${0.55 * dawn})`);
    glow.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = glow; ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  if (dawn < 0.85) {
    ctx.fillStyle = 'rgba(14,34,51,0.85)';
    ctx.beginPath(); ctx.ellipse(r.x + 150, r.y + 52, 52, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.x + 196, r.y + 66, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // rooftops and a neighbour's lit window
  ctx.fillStyle = mix('#0a1826', '#7a5a44', dawn);
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + 206); ctx.lineTo(r.x + 70, r.y + 172); ctx.lineTo(r.x + 140, r.y + 206);
  ctx.lineTo(r.x + 190, r.y + 184); ctx.lineTo(r.x + r.w, r.y + 206); ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(r.x + 36, r.y + 214, 15, 18);
  ctx.fillRect(r.x + 176, r.y + 220, 12, 15);
  // rain: two layers of streaks, faster as the timer runs down
  const speed = state.frozen ? 0 : 1;
  const urgency = state.timeLeft < 120 ? 1.7 : 1;
  ctx.strokeStyle = 'rgba(190,220,245,0.55)';
  ctx.lineWidth = 1.4;
  const rainCount = Math.round(46 * (1 - dawn * 0.85)); // rain eases per lock
  for (let i = 0; i < rainCount; i++) {
    const seed = (i * 67) % 228;
    const fall = ((t * 340 * urgency * speed + i * 53) % 290);
    const x = r.x + seed + fall * 0.14;
    const y = r.y - 20 + fall;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 17); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,238,252,0.30)';
  for (let i = 0; i < Math.round(26 * (1 - dawn * 0.85)); i++) {
    const seed = (i * 97 + 30) % 228;
    const fall = ((t * 210 * speed + i * 71) % 290);
    const x = r.x + seed + fall * 0.1;
    const y = r.y - 20 + fall;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); ctx.stroke();
  }
  ctx.restore();
  // frame and muntins
  ctx.strokeStyle = '#5a4230'; ctx.lineWidth = 9;
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2, r.y); ctx.lineTo(r.x + r.w / 2, r.y + r.h);
  ctx.moveTo(r.x, r.y + r.h / 2); ctx.lineTo(r.x + r.w, r.y + r.h / 2);
  ctx.stroke();
  // curtains, one tied back
  ctx.fillStyle = '#7a3542';
  ctx.beginPath();
  ctx.moveTo(r.x - 6, r.y - 8); ctx.lineTo(r.x + 42, r.y - 8);
  ctx.quadraticCurveTo(r.x + 26, r.y + 130, r.x + 40, r.y + r.h + 6);
  ctx.lineTo(r.x - 6, r.y + r.h + 6); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r.x + r.w + 6, r.y - 8); ctx.lineTo(r.x + r.w - 34, r.y - 8);
  ctx.quadraticCurveTo(r.x + r.w - 14, r.y + 90, r.x + r.w - 30, r.y + 150);
  ctx.lineTo(r.x + r.w + 6, r.y + 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e2833';
  ctx.fillRect(r.x - 10, r.y - 14, r.w + 20, 9);
}

function drawPoster(ctx) {
  const r = LAYOUT.poster;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(-0.022);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, -r.w / 2 + 5, -r.h / 2 + 7, r.w, r.h, 4); ctx.fill();
  const g = ctx.createLinearGradient(0, -r.h / 2, 0, r.h / 2);
  g.addColorStop(0, '#e8845a'); g.addColorStop(0.62, '#c8553d'); g.addColorStop(1, '#7c2d3e');
  ctx.fillStyle = g;
  roundRect(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 4); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(34, -52, 26, 0, Math.PI * 2); ctx.fill();
  // motorbike silhouette
  ctx.strokeStyle = '#241a20'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-38, 34, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(42, 34, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-38, 34); ctx.lineTo(-12, 2); ctx.lineTo(22, 0); ctx.lineTo(42, 34);
  ctx.moveTo(-12, 2); ctx.lineTo(-24, -14); ctx.lineTo(-40, -16);
  ctx.moveTo(22, 0); ctx.lineTo(34, -26); ctx.lineTo(48, -30);
  ctx.stroke();
  ctx.fillStyle = '#241a20';
  roundRect(ctx, -30, -20, 34, 9, 4); ctx.fill();
  // the licence plate, copied letter for letter
  ctx.fillStyle = '#14181d';
  roundRect(ctx, -52, 58, 104, 27, 4); ctx.fill();
  ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 1.6;
  roundRect(ctx, -52, 58, 104, 27, 4); ctx.stroke();
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('B 4821 KOS', 0, 78);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,240,210,0.95)';
  ctx.fillText('RIDE THE RAIN', 0, -80);
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const r = LAYOUT.calendar;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, r.x + 4, r.y + 6, r.w, r.h, 4); ctx.fill();
  ctx.fillStyle = '#f1ead8';
  roundRect(ctx, r.x, r.y, r.w, r.h, 4); ctx.fill();
  ctx.fillStyle = '#b03a3a';
  roundRect(ctx, r.x, r.y, r.w, 34, 4); ctx.fill();
  ctx.fillRect(r.x, r.y + 24, r.w, 10);
  ctx.fillStyle = '#fff6e6';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DESEMBER', r.x + r.w / 2, r.y + 23);
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  for (let d = 1; d <= 31; d++) {
    const col = (d - 1) % 7, row = Math.floor((d - 1) / 7);
    const x = r.x + 15 + col * 17, y = r.y + 54 + row * 20;
    ctx.fillStyle = d === 17 ? '#b03a3a' : '#4a4238';
    ctx.fillText(String(d), x, y);
    if (d < 17 || (d > 17 && d <= 21)) {
      ctx.strokeStyle = 'rgba(90,80,70,0.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x + 6, y + 3); ctx.stroke();
    }
    if (d === 17) {
      ctx.strokeStyle = '#c22f2f'; ctx.lineWidth = 2.6;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(x, y - 4, 10.5 - k, 8.5 - k * 0.6, -0.12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.fillStyle = '#b03a3a';
  ctx.font = 'bold italic 14px system-ui, sans-serif';
  ctx.fillText('gajian!!', r.x + r.w / 2, r.y + r.h - 10);
  if (state.cluesFound.includes('calendar')) label(ctx, '17 circled', r.x + r.w / 2, r.y + r.h + 18, '#ffb3a0');
}

function drawPiket(ctx) {
  const r = LAYOUT.piket;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(0.03);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, -r.w / 2 + 4, -r.h / 2 + 6, r.w, r.h, 3); ctx.fill();
  ctx.fillStyle = '#e9e2cf';
  roundRect(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 3); ctx.fill();
  ctx.fillStyle = '#33566b';
  ctx.font = 'bold 14.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JADWAL PIKET', 0, -r.h / 2 + 22);
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const rows = [['SENIN', 'Rudi'], ['SELASA', '— you —'], ['RABU', 'Dimas'], ['KAMIS', 'Rudi'], ['JUMAT', '— you —'], ['SABTU', 'Dimas']];
  rows.forEach(([day, who], i) => {
    const y = -r.h / 2 + 44 + i * 17;
    ctx.fillStyle = '#4a4238';
    ctx.fillText(day, -r.w / 2 + 9, y);
    ctx.fillText(who, 8, y);
    if (who.includes('you')) {
      ctx.strokeStyle = '#b03a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(4, y - 4); ctx.lineTo(48, y + 2); ctx.stroke();
    }
  });
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const r = LAYOUT.clock;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 3, cy + 5, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe7d3';
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a4230'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#33302a';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', cx, cy - 26);
  ctx.fillText('6', cx, cy + 34);
  ctx.fillText('3', cx + 29, cy + 4);
  ctx.fillText('9', cx - 29, cy + 4);
  // 04:50 plus elapsed minutes, racing toward the landlord's 05:00
  const mins = 50 + state.elapsed / 60;
  const hourA = ((4 + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = ((mins % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const secA = ((state.frozen ? 24 : t) % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#33302a'; ctx.lineCap = 'round';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 19, cy + Math.sin(hourA) * 19); ctx.stroke();
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 28, cy + Math.sin(minA) * 28); ctx.stroke();
  ctx.strokeStyle = '#b03a3a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secA) * 31, cy + Math.sin(secA) * 31); ctx.stroke();
  label(ctx, 'landlord 05:00', cx, cy + 56, '#ffb3a0');
}

function drawVent(ctx, state) {
  const r = LAYOUT.vent;
  ctx.fillStyle = state.flags.ventOpen ? '#0c141b' : '#3c4a54';
  roundRect(ctx, r.x, r.y, r.w, r.h, 4); ctx.fill();
  ctx.strokeStyle = '#6b7d89'; ctx.lineWidth = 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 4); ctx.stroke();
  if (state.flags.ventOpen) {
    ctx.fillStyle = '#f1ead8';
    ctx.save();
    ctx.translate(r.x + 30, r.y + 22); ctx.rotate(-0.16);
    ctx.fillRect(-16, -11, 32, 22);
    ctx.restore();
    label(ctx, 'note!', r.x + r.w / 2, r.y + r.h + 16, '#ffe1a0');
  } else {
    ctx.strokeStyle = '#141e26'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 10 + i * 9);
      ctx.lineTo(r.x + r.w - 10, r.y + 10 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9ced6';
    [[8, 8], [r.w - 8, 8], [8, r.h - 8], [r.w - 8, r.h - 8]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 3.2, 0, Math.PI * 2); ctx.fill();
    });
  }
}

function drawWardrobe(ctx, state) {
  const r = LAYOUT.wardrobe;
  shadowEllipse(ctx, r.x + r.w / 2, r.y + r.h + 8, 92, 10, 0.35);
  ctx.fillStyle = '#4c3626';
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  ctx.strokeStyle = '#2e2015'; ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.stroke();
  if (!state.flags.wardrobeOpen) {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y + 8); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 8); ctx.stroke();
    [r.x + 14, r.x + r.w / 2 + 12].forEach((x) => {
      ctx.strokeStyle = 'rgba(255,220,170,0.14)'; ctx.lineWidth = 1.6;
      roundRect(ctx, x, r.y + 22, r.w / 2 - 26, r.h - 90, 4); ctx.stroke();
    });
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(r.x + r.w / 2 - 11, r.y + 196, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r.x + r.w / 2 + 11, r.y + 196, 5, 0, Math.PI * 2); ctx.fill();
    label(ctx, 'LEMARI', r.x + r.w / 2, r.y + r.h - 20, 'rgba(255,226,180,0.75)');
  } else {
    ctx.fillStyle = '#241812';
    roundRect(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 4); ctx.fill();
    // hanging shirts
    const shirts = ['#7a9e7e', '#b8574a', '#4a6b8a', '#c9a86a'];
    shirts.forEach((c, i) => {
      const x = r.x + 20 + i * 31;
      ctx.strokeStyle = '#9aa5ad'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 12, r.y + 26); ctx.lineTo(x + 12, r.y + 40); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x - 3, r.y + 62); ctx.lineTo(x + 2, r.y + 46); ctx.lineTo(x + 12, r.y + 40);
      ctx.lineTo(x + 22, r.y + 46); ctx.lineTo(x + 27, r.y + 62); ctx.lineTo(x + 21, r.y + 68);
      ctx.lineTo(x + 21, r.y + 150); ctx.lineTo(x + 3, r.y + 150); ctx.lineTo(x + 3, r.y + 68);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x + 12, r.y + 52); ctx.lineTo(x + 12, r.y + 146); ctx.stroke();
    });
    // shelf with the battery, shoebox below
    ctx.fillStyle = '#5a4230';
    ctx.fillRect(r.x + 12, r.y + 196, r.w - 24, 7);
    ctx.fillStyle = '#8a6a4a';
    roundRect(ctx, r.x + 18, r.y + 240, 62, 44, 3); ctx.fill();
    ctx.fillStyle = '#6d5238';
    ctx.fillRect(r.x + 18, r.y + 240, 62, 10);
    label(ctx, 'sepatu', r.x + 49, r.y + 270, 'rgba(255,240,215,0.8)');
    if (!state.inventory.includes('battery') && !state.flags.batteryIn) {
      drawItemIcon(ctx, 'battery', r.x + 112, r.y + 176, 44, state);
      label(ctx, 'battery!', r.x + 112, r.y + 222, '#b7e39a');
    }
    // folded blankets at the bottom
    ['#6d2f35', '#33566b', '#7a6a3a'].forEach((c, i) => {
      ctx.fillStyle = c;
      roundRect(ctx, r.x + 16, r.y + 316 + i * 26, r.w - 32, 22, 5); ctx.fill();
    });
  }
}

function drawBed(ctx, state, t) {
  const r = LAYOUT.bed;
  shadowEllipse(ctx, r.x + r.w / 2, r.y + r.h + 6, 200, 12, 0.35);
  // headboard
  ctx.fillStyle = '#4c3626';
  roundRect(ctx, r.x, r.y - 58, 26, 150, 6); ctx.fill();
  // mattress and rumpled blanket
  ctx.fillStyle = '#d8d2c0';
  roundRect(ctx, r.x + 8, r.y + 66, r.w - 8, 48, 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(r.x + 8, r.y + 100, r.w - 8, 14);
  const blanket = ctx.createLinearGradient(0, r.y + 50, 0, r.y + 130);
  blanket.addColorStop(0, '#38606e'); blanket.addColorStop(1, '#274854');
  ctx.fillStyle = blanket;
  ctx.beginPath();
  ctx.moveTo(r.x + 148, r.y + 60);
  ctx.quadraticCurveTo(r.x + 250, r.y + 46, r.x + r.w - 6, r.y + 64);
  ctx.lineTo(r.x + r.w - 6, r.y + 116);
  ctx.quadraticCurveTo(r.x + 250, r.y + 128, r.x + 148, r.y + 112);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(r.x + 148, r.y + 60, 7, 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 3;
  [0.3, 0.55, 0.8].forEach((f) => {
    ctx.beginPath();
    ctx.moveTo(r.x + 120 + f * 230, r.y + 56);
    ctx.quadraticCurveTo(r.x + 140 + f * 230, r.y + 92, r.x + 120 + f * 230, r.y + 124);
    ctx.stroke();
  });
  // pillow, dented
  ctx.fillStyle = '#efe7d3';
  roundRect(ctx, r.x + 34, r.y + 48, 100, 40, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
  roundRect(ctx, r.x + 34, r.y + 48, 100, 40, 13); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath(); ctx.ellipse(r.x + 84, r.y + 68, 32, 11, 0, 0, Math.PI * 2); ctx.fill();
  // bed frame legs
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(r.x + 16, r.y + 112, 14, 42);
  ctx.fillRect(r.x + r.w - 30, r.y + 112, 14, 42);
  // the dark gap under the bed: dust, and (once the flashlight is lit)
  // the UV loupe glinting at the back until it is taken
  ctx.fillStyle = '#0a0f13';
  roundRect(ctx, r.x + 16, r.y + 108, r.w - 32, 44, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1.4;
  roundRect(ctx, r.x + 16, r.y + 108, r.w - 32, 44, 6); ctx.stroke();
  if (state.flags.flashlightOn && !state.inventory.includes('loupe')) {
    const glint = state.frozen ? 1 : 0.6 + 0.4 * Math.sin(t * 4);
    drawItemIcon(ctx, 'loupe', r.x + 62, r.y + 130, 40, state);
    ctx.fillStyle = `rgba(127,227,208,${glint})`;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ glass glints under the bed', r.x + 168, r.y + 135);
  } else if (!state.inventory.includes('loupe')) {
    label(ctx, 'dark under the bed…', r.x + r.w / 2, r.y + 135, 'rgba(180,200,215,0.55)');
  }
  // packed duffel on the floor: you are leaving tonight
  ctx.fillStyle = '#5a4a2a';
  roundRect(ctx, r.x + 196, r.y + 118, 132, 36, 16); ctx.fill();
  ctx.strokeStyle = '#3d321c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(r.x + 262, r.y + 120, 22, Math.PI, 0); ctx.stroke();
  label(ctx, 'packed & ready', r.x + 262, r.y + 141, 'rgba(255,240,215,0.85)');
  if (!state.inventory.includes('flashlight')) {
    drawItemIcon(ctx, 'flashlight', r.x + 286, r.y + 52, 52, state);
    label(ctx, 'flashlight', r.x + 286, r.y + 30, '#ffe1a0');
  }
  if (!state.inventory.includes('cassette')) {
    drawItemIcon(ctx, 'cassette', r.x + 168, r.y + 96, 50, state);
    label(ctx, 'cassette', r.x + 168, r.y + 130, '#d9c6ff');
  }
}

function drawDesk(ctx, state, t) {
  const r = LAYOUT.desk;
  shadowEllipse(ctx, r.x + r.w / 2, r.y + r.h + 6, 190, 11, 0.35);
  // desk body
  ctx.fillStyle = '#543e2a';
  roundRect(ctx, r.x, r.y + 18, r.w, 26, 4); ctx.fill();
  ctx.fillStyle = '#6d5238';
  ctx.fillRect(r.x, r.y + 18, r.w, 7);
  ctx.fillStyle = '#42301f';
  ctx.fillRect(r.x + 12, r.y + 44, 16, r.h - 44);
  ctx.fillRect(r.x + r.w - 28, r.y + 44, 16, r.h - 44);
  // lamp with warm bulb
  const flicker = state.frozen ? 1 : 0.94 + Math.sin(t * 23) * 0.03 + Math.sin(t * 7.3) * 0.03;
  ctx.strokeStyle = '#2c2f36'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r.x + 46, r.y + 18); ctx.lineTo(r.x + 62, r.y - 44); ctx.lineTo(r.x + 96, r.y - 58); ctx.stroke();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.moveTo(r.x + 78, r.y - 44); ctx.lineTo(r.x + 104, r.y - 72); ctx.lineTo(r.x + 124, r.y - 50);
  ctx.closePath(); ctx.fill();
  const bulb = ctx.createRadialGradient(r.x + 100, r.y - 44, 2, r.x + 100, r.y - 44, 60 * flicker);
  bulb.addColorStop(0, 'rgba(255,226,160,0.95)');
  bulb.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = bulb;
  ctx.beginPath(); ctx.arc(r.x + 100, r.y - 44, 60 * flicker, 0, Math.PI * 2); ctx.fill();
  // books, mug, warteg receipt on the desktop
  const bookColors = ['#8a4048', '#33566b', '#7a6a3a'];
  bookColors.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, r.x + 238 + i * 4, r.y - 6 - i * 13, 74, 12, 2); ctx.fill();
  });
  ctx.fillStyle = '#c8553d';
  roundRect(ctx, r.x + 196, r.y - 12, 24, 30, 4); ctx.fill();
  ctx.strokeStyle = '#c8553d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(r.x + 226, r.y + 2, 8, -1.2, 1.2); ctx.stroke();
  ctx.save();
  ctx.translate(LAYOUT.receipt.x + 43, LAYOUT.receipt.y + 20);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(-30, -17, 60, 34);
  ctx.fillStyle = '#8a8074';
  for (let i = 0; i < 4; i++) ctx.fillRect(-24, -11 + i * 8, 48 - i * 7, 3);
  ctx.fillStyle = '#b03a3a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('17-12', 8, 14);
  ctx.restore();
  label(ctx, 'warteg receipt', LAYOUT.receipt.x + 43, LAYOUT.receipt.y - 6, 'rgba(244,239,226,0.85)');

  drawKeypadDrawer(ctx, state);
  drawSafe(ctx, state);
}

function drawKeypadDrawer(ctx, state) {
  const r = LAYOUT.keypad;
  ctx.fillStyle = state.flags.drawerOpen ? '#2c2015' : '#4c3626';
  roundRect(ctx, r.x, r.y, r.w, r.h, 5); ctx.fill();
  ctx.strokeStyle = '#2e2015'; ctx.lineWidth = 2.6;
  roundRect(ctx, r.x, r.y, r.w, r.h, 5); ctx.stroke();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#171008';
    roundRect(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 4); ctx.fill();
    ctx.fillStyle = '#e9e2cf';
    ctx.save(); ctx.translate(r.x + 68, r.y + 46); ctx.rotate(0.1);
    ctx.fillRect(-34, -20, 68, 40);
    ctx.fillStyle = '#8a8074';
    for (let i = 0; i < 4; i++) ctx.fillRect(-27, -13 + i * 9, 54 - i * 8, 3.4);
    ctx.restore();
    if (!state.inventory.includes('screwdriver')) {
      drawItemIcon(ctx, 'screwdriver', r.x + 40, r.y + 44, 52, state);
      label(ctx, 'screwdriver', r.x + 40, r.y + r.h - 8, '#ffb59a');
    }
    if (!state.inventory.includes('coin')) {
      drawItemIcon(ctx, 'coin', r.x + 100, r.y + 42, 46, state);
      label(ctx, 'coin', r.x + 100, r.y + r.h - 8, '#ffe9a8');
    }
    label(ctx, 'KEYPAD ✓ OPEN', r.x + r.w / 2, r.y - 8, '#9fe8a8');
  } else {
    // keypad grid on the drawer front: lock number one
    ctx.fillStyle = '#1c242c';
    roundRect(ctx, r.x + 14, r.y + 10, 62, 66, 5); ctx.fill();
    ctx.fillStyle = '#0d2b1e';
    roundRect(ctx, r.x + 20, r.y + 15, 50, 15, 3); ctx.fill();
    ctx.fillStyle = '#57e389';
    ctx.font = 'bold 12px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.keypadEntry.padEnd(4, '·'), r.x + 45, r.y + 27);
    for (let i = 0; i < 12; i++) {
      const bx = r.x + 24 + (i % 3) * 17, by = r.y + 36 + Math.floor(i / 3) * 10.5;
      ctx.fillStyle = '#39434d';
      roundRect(ctx, bx, by, 13, 8, 2); ctx.fill();
    }
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(r.x + 104, r.y + 40, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a430c';
    ctx.fillRect(r.x + 102, r.y + 38, 4, 12);
    label(ctx, 'KEYPAD LOCK', r.x + r.w / 2, r.y - 8, '#ffd98a');
    label(ctx, '4 digits', r.x + 104, r.y + 68, 'rgba(244,239,226,0.8)');
  }
}

function drawSafe(ctx, state) {
  const r = LAYOUT.safe;
  ctx.fillStyle = '#333c45';
  roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
  ctx.strokeStyle = '#171e26'; ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.6;
  roundRect(ctx, r.x + 9, r.y + 9, r.w - 18, r.h - 18, 5); ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#0d1218';
    roundRect(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 28, 5); ctx.fill();
    if (!state.inventory.includes('photo')) {
      drawItemIcon(ctx, 'photo', r.x + r.w / 2, r.y + 48, 58, state);
      label(ctx, 'photo!', r.x + r.w / 2, r.y + r.h - 12, '#ffe1a0');
    }
    label(ctx, 'DIAL ✓ OPEN', r.x + r.w / 2, r.y - 8, '#9fe8a8');
  } else {
    // the combination dial: lock number two
    const cx = r.x + 46, cy = r.y + 54;
    ctx.fillStyle = '#1c242c';
    ctx.beginPath(); ctx.arc(cx, cy, 31, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a97a3'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 31, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = '#c9d4dc'; ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
      ctx.lineTo(cx + Math.cos(a) * 29, cy + Math.sin(a) * 29);
      ctx.stroke();
    }
    const needle = -Math.PI / 2 + (state.dial[state.dialSel] / 100) * Math.PI * 2;
    ctx.strokeStyle = '#e8b13c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needle) * 22, cy + Math.sin(needle) * 22); ctx.stroke();
    ctx.fillStyle = '#c9d4dc';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    // handle
    ctx.strokeStyle = '#8a97a3'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(r.x + 92, r.y + 34); ctx.lineTo(r.x + 92, r.y + 74); ctx.stroke();
    ctx.fillStyle = '#c9d4dc';
    ctx.beginPath(); ctx.arc(r.x + 92, r.y + 54, 6, 0, Math.PI * 2); ctx.fill();
    label(ctx, 'DIAL SAFE', r.x + r.w / 2, r.y - 8, '#ffd98a');
    label(ctx, state.dial.map((n) => String(n).padStart(2, '0')).join('-'), r.x + r.w / 2, r.y + r.h - 8, '#c9d4dc');
  }
}

function drawDoor(ctx, state, t) {
  const r = LAYOUT.door;
  shadowEllipse(ctx, r.x + r.w / 2, r.y + r.h + 8, 130, 11, 0.4);
  // frame
  ctx.fillStyle = '#3a2a1c';
  roundRect(ctx, r.x - 10, r.y - 10, r.w + 20, r.h + 14, 6); ctx.fill();
  if (state.flags.doorOpen) {
    // dawn corridor beyond
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, '#f7c873'); g.addColorStop(0.6, '#f2a65e'); g.addColorStop(1, '#c97a44');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = 'rgba(255,246,220,0.9)';
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 150, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a30';
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + r.h); ctx.lineTo(r.x + 60, r.y + 330); ctx.lineTo(r.x + r.w - 60, r.y + 330);
    ctx.lineTo(r.x + r.w, r.y + r.h); ctx.closePath(); ctx.fill();
    // door swung open toward the viewer
    ctx.fillStyle = '#5a4230';
    ctx.beginPath();
    ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 86, r.y + 44); ctx.lineTo(r.x - 86, r.y + r.h - 30);
    ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(r.x - 72, r.y + 90, 56, 150);
    ctx.strokeRect(r.x - 72, r.y + 270, 56, 150);
    label(ctx, 'DAWN — YOU ARE OUT', r.x + r.w / 2, r.y + 44, '#5a3418');
    return;
  }
  // closed door with panels
  const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
  g.addColorStop(0, '#5f4630'); g.addColorStop(0.5, '#6d5238'); g.addColorStop(1, '#4c3626');
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.4;
  [[26, 66, 174, 150], [26, 240, 174, 150]].forEach(([dx, dy, w, h]) => {
    ctx.strokeRect(r.x + dx, r.y + dy, w, h);
    ctx.strokeStyle = 'rgba(255,226,180,0.12)';
    ctx.strokeRect(r.x + dx + 5, r.y + dy + 5, w - 10, h - 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  });
  // brass room number 7
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 40, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 40, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#4a3608';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('7', r.x + r.w / 2, r.y + 49);
  // handle and keyhole plate
  ctx.fillStyle = '#8a97a3';
  roundRect(ctx, r.x + 18, r.y + 222, 20, 74, 5); ctx.fill();
  ctx.strokeStyle = '#c9d4dc'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r.x + 28, r.y + 238); ctx.lineTo(r.x + 72, r.y + 232); ctx.stroke();
  ctx.fillStyle = '#14181d';
  ctx.beginPath(); ctx.arc(r.x + 28, r.y + 272, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(r.x + 25.5, r.y + 272, 5, 11);
  // security chain, still on until the padlock is gone
  if (!state.flags.chainOff) {
    ctx.strokeStyle = '#aeb9c2'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + 176);
    ctx.quadraticCurveTo(r.x + 74, r.y + 208, r.x + 128, r.y + 182);
    ctx.stroke();
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const x = r.x + 8 + f * 120;
      const y = r.y + 176 + Math.sin(f * Math.PI) * 24 - f * 2;
      ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.stroke();
    }
    label(ctx, 'chain', r.x + 70, r.y + 226, 'rgba(220,232,240,0.85)');
    // lock 4 hangs on the chain: a 4-letter word lock, wheels showing
    // the letters set so far; read ink letters glow violet above it
    const wx = r.x + 118, wy = r.y + 196;
    ctx.fillStyle = '#2c2438';
    roundRect(ctx, wx, wy, 96, 40, 7); ctx.fill();
    ctx.strokeStyle = '#8e6cc8'; ctx.lineWidth = 2.2;
    roundRect(ctx, wx, wy, 96, 40, 7); ctx.stroke();
    const letters = state.chainLetters || [0, 0, 0, 0];
    const ink = ['inkCalendar', 'inkPoster', 'inkPiket', 'inkReceipt'];
    letters.forEach((n, i) => {
      const cx = wx + 15 + i * 22;
      ctx.fillStyle = '#171126';
      roundRect(ctx, cx - 9, wy + 7, 18, 26, 3); ctx.fill();
      ctx.fillStyle = '#e6dcff';
      ctx.font = 'bold 16px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String.fromCharCode(65 + n), cx, wy + 26);
      if (state.cluesFound.includes(ink[i])) {
        ctx.fillStyle = 'rgba(190,140,255,0.95)';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText('PAGI'[i], cx, wy - 5);
      }
    });
    label(ctx, 'WORD LOCK · 4 letters', wx + 48, wy + 56, '#cdbcf5');
  }
  // the padlock: lock number three
  if (!state.locks.door) {
    const px = r.x + 150, py = r.y + 300;
    ctx.strokeStyle = '#c9d4dc'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(px, py, 19, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#b03a3a';
    roundRect(ctx, px - 27, py, 54, 46, 7); ctx.fill();
    ctx.fillStyle = '#8a2a2a';
    ctx.fillRect(px - 27, py, 54, 10);
    ctx.fillStyle = '#f4efe2';
    ctx.beginPath(); ctx.arc(px, py + 19, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 2.6, py + 19, 5.2, 13);
    label(ctx, 'PADLOCK', px, py + 66, '#ffb3a0');
  } else {
    label(ctx, 'PADLOCK ✓ OPEN — chain word lock!', r.x + r.w / 2, r.y + 372, '#9fe8a8');
  }
}

function drawDoormat(ctx, state) {
  const r = LAYOUT.doormat;
  // scratch arcs in the floorboards, visible in flashlight beam
  if (state.flags.flashlightOn && !state.flags.matLifted) {
    ctx.strokeStyle = 'rgba(255,236,190,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 26, r.y + 34, 34 + i * 11, -1.25, -0.25);
      ctx.stroke();
    }
  }
  ctx.fillStyle = state.flags.matLifted ? '#3d2c1e' : '#7a4a3a';
  ctx.beginPath();
  ctx.moveTo(r.x + 12, r.y + r.h);
  ctx.lineTo(r.x + 30, r.y + (state.flags.matLifted ? 16 : 4));
  ctx.lineTo(r.x + r.w - 18, r.y + (state.flags.matLifted ? 16 : 4));
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 30, r.y + r.h - 7); ctx.lineTo(r.x + r.w - 14, r.y + r.h - 7);
  ctx.stroke();
  label(ctx, state.flags.matLifted ? 'under the mat…' : 'KESET · doormat', r.x + r.w / 2, r.y + r.h - 13, 'rgba(255,240,215,0.92)');
  if (state.flags.matLifted && !state.inventory.includes('doorkey')) {
    drawItemIcon(ctx, 'doorkey', r.x + r.w / 2, r.y + 2, 56, state);
    label(ctx, 'DOOR KEY!', r.x + r.w / 2, r.y - 26, '#ffe9a8');
  }
}
