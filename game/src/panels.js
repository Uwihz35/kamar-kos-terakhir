// Close-up panels that open over the room: clue cards, the 4-digit keypad,
// the 3-number safe dial, the title card and the graded ending card.
// Every button a panel draws is registered in state.panelButtons so the
// click handler in main.js can answer it in the same frame.

import { roundRect, drawItemIcon, ITEMS, keepsakesHeld } from './inventory.js';
import { CLUES } from './clues.js';

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(6,10,14,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
}

function card(ctx, x, y, w, h, title, accent) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x + 7, y + 10, w, h, 16); ctx.fill();
  ctx.fillStyle = '#18242e';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = accent || '#e8b13c';
  ctx.lineWidth = 2.6;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = accent || '#e8b13c';
  ctx.font = 'bold 23px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 42);
  ctx.fillRect(x + 36, y + 56, w - 72, 2);
}

function button(ctx, state, id, x, y, w, h, text, opts) {
  const o = opts || {};
  ctx.fillStyle = o.fill || '#24343e';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.28)';
  ctx.lineWidth = o.strong ? 2.8 : 1.6;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = o.color || '#f4efe2';
  ctx.font = `bold ${o.fontSize || 21}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h / 2 + (o.fontSize || 21) * 0.36);
  state.panelButtons.push({ id, x, y, w, h });
}

export function drawPanel(ctx, state) {
  state.panelButtons = [];
  if (!state.panel) return;
  const type = state.panel.type;
  if (type === 'clue') drawCluePanel(ctx, state);
  else if (type === 'keypad') drawKeypadPanel(ctx, state);
  else if (type === 'dial') drawDialPanel(ctx, state);
  else if (type === 'item') drawItemPanel(ctx, state);
}

function drawCluePanel(ctx, state) {
  dimRoom(ctx);
  const clue = CLUES[state.panel.id];
  const x = 340, y = 104, w = 600, h = 452;
  card(ctx, x, y, w, h, clue.title, '#e8b13c');
  ctx.fillStyle = '#f1ead8';
  roundRect(ctx, x + 44, y + 78, w - 88, h - 168, 8); ctx.fill();
  ctx.fillStyle = '#33302a';
  ctx.font = '19.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  clue.lines.forEach((line, i) => ctx.fillText(line, x + 72, y + 116 + i * 29));
  ctx.fillStyle = '#9fe8a8';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ ' + clue.found + '  (' + state.cluesFound.length + '/9 clues)', x + w / 2, y + h - 66);
  button(ctx, state, 'close', x + w / 2 - 110, y + h - 52, 220, 40, 'Back to the room', { strong: true });
}

function drawKeypadPanel(ctx, state) {
  dimRoom(ctx);
  const x = 330, y = 92, w = 620, h = 478;
  card(ctx, x, y, w, h, 'LOCK 1 · KEYPAD DRAWER — 4 DIGITS', '#57e389');
  // clue strip: the two plain-sight dates that make the code
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  roundRect(ctx, x + 36, y + 72, w - 72, 58, 9); ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 17.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const cal = state.cluesFound.includes('calendar');
  const rec = state.cluesFound.includes('receipt');
  ctx.fillText(
    'Calendar circles: ' + (cal ? '17 December' : '??') + '    ·    Warteg receipt stamp: ' + (rec ? '17-12' : '??'),
    x + w / 2, y + 98);
  ctx.fillStyle = '#9fb4c0';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('A payday you would never forget, written the way a keypad wants it.', x + w / 2, y + 120);
  // display
  const shake = state.shake > 0 ? Math.sin(state.shake * 40) * 7 * state.shake : 0;
  ctx.fillStyle = '#0d2b1e';
  roundRect(ctx, x + w / 2 - 150 + shake, y + 146, 300, 62, 10); ctx.fill();
  ctx.strokeStyle = '#57e389'; ctx.lineWidth = 2.2;
  roundRect(ctx, x + w / 2 - 150 + shake, y + 146, 300, 62, 10); ctx.stroke();
  ctx.fillStyle = '#57e389';
  ctx.font = 'bold 42px ui-monospace, monospace';
  ctx.fillText(state.keypadEntry.padEnd(4, '·').split('').join(' '), x + w / 2 + shake, y + 190);
  // buttons 1-9, clear, 0, enter
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((lab, i) => {
    const bx = x + w / 2 - 168 + (i % 3) * 116;
    const by = y + 224 + Math.floor(i / 3) * 58;
    button(ctx, state, 'key:' + lab, bx, by, 104, 50, lab, {
      fontSize: 24,
      fill: lab === '⏎' ? '#14532d' : '#24343e',
      stroke: lab === '⏎' ? '#57e389' : 'rgba(255,255,255,0.28)',
    });
  });
  button(ctx, state, 'close', x + w - 112, y + 14, 92, 34, '✕ close', { fontSize: 15 });
}

function drawDialPanel(ctx, state) {
  dimRoom(ctx);
  const x = 310, y = 92, w = 660, h = 478;
  card(ctx, x, y, w, h, 'LOCK 2 · MINI SAFE — 3-NUMBER DIAL', '#e8b13c');
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  roundRect(ctx, x + 36, y + 72, w - 72, 58, 9); ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 17.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const note = state.cluesFound.includes('ventNote');
  const poster = state.cluesFound.includes('poster');
  const door = state.cluesFound.includes('doorNumber');
  ctx.fillText(
    'Vent note: ' + (note ? '"where I sleep + what I ride, split in two"' : '??? (behind the vent)'),
    x + w / 2, y + 98);
  ctx.fillStyle = '#9fb4c0';
  ctx.font = '15.5px system-ui, sans-serif';
  ctx.fillText(
    'Room number: ' + (door ? '7' : '?') + '    ·    Poster plate: ' + (poster ? 'B 4821 KOS' : '????'),
    x + w / 2, y + 121);
  if (!state.flags.flashlightOn) {
    ctx.fillStyle = '#ffb3a0';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('Too dark to read the worn dial markings. You need light.', x + w / 2, y + 196);
  }
  // three number wheels
  const shake = state.shake > 0 ? Math.sin(state.shake * 40) * 7 * state.shake : 0;
  for (let i = 0; i < 3; i++) {
    const cx = x + w / 2 + (i - 1) * 176 + shake;
    const cy = y + 272;
    const sel = state.dialSel === i;
    ctx.fillStyle = '#10181f';
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sel ? '#e8b13c' : '#5a6b78';
    ctx.lineWidth = sel ? 4 : 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(220,232,240,0.5)';
      ctx.lineWidth = k % 5 === 0 ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
      ctx.lineTo(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68);
      ctx.stroke();
    }
    const needle = -Math.PI / 2 + (state.dial[i] / 100) * Math.PI * 2;
    ctx.strokeStyle = '#e8b13c'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needle) * 52, cy + Math.sin(needle) * 52); ctx.stroke();
    ctx.fillStyle = '#f4efe2';
    ctx.font = 'bold 40px ui-monospace, monospace';
    ctx.fillText(String(state.dial[i]).padStart(2, '0'), cx, cy + 14);
    ctx.fillStyle = sel ? '#e8b13c' : '#9fb4c0';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(['ROOM', 'PLATE · 1st', 'PLATE · 2nd'][i], cx, cy + 98);
    button(ctx, state, 'dial:' + i + ':-1', cx - 76, cy - 24, 44, 48, '−', { fontSize: 26 });
    button(ctx, state, 'dial:' + i + ':1', cx + 32, cy - 24, 44, 48, '+', { fontSize: 26 });
    button(ctx, state, 'dialsel:' + i, cx - 62, cy - 86, 124, 34, sel ? '● turning' : 'turn this', { fontSize: 14.5 });
  }
  button(ctx, state, 'dialopen', x + w / 2 - 150, y + h - 64, 300, 50, 'Pull the handle', {
    strong: true, fill: '#3d2f10', stroke: '#e8b13c', fontSize: 21,
  });
  button(ctx, state, 'close', x + w - 112, y + 14, 92, 34, '✕ close', { fontSize: 15 });
}

function drawItemPanel(ctx, state) {
  dimRoom(ctx);
  const item = ITEMS[state.panel.id];
  const x = 420, y = 170, w = 440, h = 300;
  card(ctx, x, y, w, h, item.name.toUpperCase(), item.color);
  drawItemIcon(ctx, state.panel.id, x + w / 2, y + 138, 120, state);
  ctx.fillStyle = '#f4efe2';
  ctx.font = '18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.hint, x + w / 2, y + 222);
  button(ctx, state, 'close', x + w / 2 - 110, y + h - 58, 220, 42, 'Back to the room', { strong: true });
}

export function drawTitleCard(ctx, state) {
  ctx.fillStyle = 'rgba(6,10,14,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 250, y = 96, w = 780, h = 500;
  card(ctx, x, y, w, h, 'KAMAR KOS TERAKHIR', '#e8b13c');
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The last night in room 7. Rain sideways, deposit on the line,', x + w / 2, y + 104);
  ctx.fillText('and the door has locked itself behind you.', x + w / 2, y + 132);
  ctx.font = '18.5px system-ui, sans-serif';
  ctx.fillStyle = '#cfe0ea';
  const lines = [
    '🔐  3 chained locks — a keypad drawer, a dial safe, a door padlock',
    '🔍  9 clues hidden in plain sight — calendar, receipt, roster, poster…',
    '🎒  7 inventory items, 3 of them keepsakes for the best ending',
    '⏰  10 minutes before the landlord arrives at 05:00',
    '🏁  4 graded endings, from Dawn Perfect to Landlord Knocks',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 186 + i * 38));
  ctx.font = '16.5px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4c0';
  ctx.fillText('Click objects to examine and take. Click an item, then where to use it.', x + w / 2, y + 392);
  ctx.fillText('Keyboard: Tab cycles hotspots · Enter interacts · H hint · M mute · Esc closes', x + w / 2, y + 418);
  state.panelButtons = [];
  button(ctx, state, 'start', x + w / 2 - 170, y + h - 66, 340, 52, '▶  Start the last night', {
    strong: true, fill: '#3d2f10', stroke: '#e8b13c', fontSize: 22,
  });
}

export function drawEndingCard(ctx, state) {
  const e = state.ending;
  ctx.fillStyle = e.escaped ? 'rgba(40,24,8,0.42)' : 'rgba(6,10,14,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 300, y = 92, w = 680, h = 492;
  card(ctx, x, y, w, h, e.title, e.escaped ? '#e8b13c' : '#d95f43');
  // grade medallion
  ctx.fillStyle = e.escaped ? '#e8b13c' : '#5a6b78';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 140, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.font = 'bold 62px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(e.grade, x + w / 2, y + 162);
  ctx.fillStyle = '#f4efe2';
  ctx.font = '19.5px system-ui, sans-serif';
  e.lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 238 + i * 30));
  const mins = Math.floor(state.elapsed / 60), secs = Math.floor(state.elapsed % 60);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText(
    `Time ${mins}:${String(secs).padStart(2, '0')}  ·  Clues ${state.cluesFound.length}/9  ·  ` +
    `Keepsakes ${keepsakesHeld(state)}/3  ·  Hints ${state.hintsUsed}  ·  Wrong codes ${state.wrongCodes}`,
    x + w / 2, y + 238 + e.lines.length * 30 + 16);
  state.panelButtons = [];
  button(ctx, state, 'restart', x + w / 2 - 170, y + h - 66, 340, 52, '↻  Play the last night again', {
    strong: true, fill: '#3d2f10', stroke: '#e8b13c', fontSize: 21,
  });
}
