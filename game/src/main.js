// KAMAR KOS TERAKHIR — boot, HUD, input and the ten-minute timer.
// One rain-soaked boarding-house room, four chained locks, fourteen
// clues (nine plain-sight, four invisible-ink, one under the bed),
// eight inventory items, four graded endings. The raised UV loupe is
// drawn here as a real magnifying lens that follows the mouse and
// makes hidden ink glow inside the glass.

import { drawRoom, LAYOUT } from './room-art.js';
import { drawPanel, drawTitleCard, drawEndingCard } from './panels.js';
import { drawInventoryBar, roundRect, ITEMS } from './inventory.js';
import {
  HOTSPOTS, INK_SPOTS, hotspotAt, interact, pressKeypad, turnDial,
  pullSafeHandle, turnChainLetter, setChainLetter, pullChain,
  clickInventoryItem, currentObjective, hintReady, takeHint, say,
} from './puzzles.js';
import { CLUE_TOTAL } from './clues.js';
import { giveItem } from './inventory.js';
import { ensureAudio, startRain, setRainLevel, sfx } from './audio-synth.js';
import { landlordEnding } from './endings.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function freshState() {
  return {
    screen: 'title',
    elapsed: 0,
    timeLeft: 600, // ten minutes to the landlord's 05:00 knock
    lastProgressAt: 0,
    hintsUsed: 0,
    wrongCodes: 0,
    cluesFound: [],
    inventory: [],
    selected: null,
    panel: null,
    panelButtons: [],
    slotRects: [],
    locks: { keypad: false, dial: false, door: false, chain: false },
    flags: {
      wardrobeOpen: false, drawerOpen: false, ventOpen: false,
      matLifted: false, chainOff: false, doorOpen: false,
      batteryIn: false, flashlightOn: false, safeOpen: false,
    },
    keypadEntry: '',
    dial: [0, 0, 0],
    dialSel: 0,
    chainLetters: [0, 0, 0, 0], // AAAA until the ink teaches PAGI
    chainSel: 0,
    loupeOn: false,
    mouse: null,
    hover: null,
    focusIndex: -1,
    message: 'Click objects to examine them. Everything you need is in plain sight.',
    messageAt: 0,
    shake: 0,
    muted: false,
    frozen: false,
    ending: null,
    pickupFlash: null,
    thunderAt: 26,
  };
}

let state = freshState();

// Screenshot scenes (?shot=cover|loupe|chain|end) seed real mid-game
// states so the four screenshots show the game at its most complete.
// The cover is the whole room in one frame -- every lock chip, paper
// clue, inventory item and the word-locked door readable at a glance;
// the loupe close-up is its own shot, not the cover.
function seedShot(name) {
  state.screen = 'play';
  state.frozen = true;
  state.lastProgressAt = 9999; // seeded mid-progress: hint not stalled
  if (name === 'cover') {
    // Two of four locks open (dawn half in, rain easing), three ink
    // letters already read and glowing in the paper margins, loupe in
    // the inventory bar, photo in hand: the full dense room.
    state.elapsed = 262; state.timeLeft = 338;
    state.cluesFound = ['calendar', 'receipt', 'piket', 'poster', 'doorNumber',
      'clock', 'ventNote', 'underBed', 'inkCalendar', 'inkPoster', 'inkPiket'];
    state.inventory = ['flashlight', 'screwdriver', 'coin', 'cassette', 'loupe', 'photo'];
    state.flags.wardrobeOpen = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.safeOpen = true;
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.locks.keypad = true;
    state.locks.dial = true;
    state.dial = [7, 48, 21];
    state.hover = 'door';
    state.message = 'Two locks open, dawn creeping in. The photo says the spare key sleeps where wet feet wipe…';
  } else if (name === 'loupe') {
    // Loupe raised over the calendar: the lens magnifies the paper and
    // the first invisible letter glows violet inside the glass.
    state.elapsed = 196; state.timeLeft = 404;
    state.cluesFound = ['calendar', 'receipt', 'piket', 'poster', 'doorNumber',
      'underBed', 'inkCalendar'];
    state.inventory = ['flashlight', 'screwdriver', 'coin', 'cassette', 'loupe'];
    state.flags.wardrobeOpen = true;
    state.flags.drawerOpen = true;
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.locks.keypad = true;
    state.dial = [7, 48, 0];
    state.loupeOn = true;
    state.selected = 'loupe';
    state.mouse = { x: 560, y: 200 };
    state.hover = null;
    state.message = 'Through the UV loupe the calendar margin glows: "1st letter: P". Three more papers hide letters…';
  } else if (name === 'underbed') {
    state.elapsed = 128; state.timeLeft = 472;
    state.cluesFound = ['calendar', 'receipt', 'poster', 'underBed'];
    state.inventory = ['flashlight', 'cassette'];
    state.flags.wardrobeOpen = true;
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.panel = { type: 'underbed' };
    state.message = 'Under the bed, in the beam: something glass glints at the back. A UV loupe!';
  } else if (name === 'chain') {
    state.elapsed = 318; state.timeLeft = 282;
    state.cluesFound = ['calendar', 'receipt', 'piket', 'poster', 'doorNumber',
      'clock', 'ventNote', 'photoNote', 'doormatScratch', 'underBed',
      'inkCalendar', 'inkPoster', 'inkPiket', 'inkReceipt'];
    state.inventory = ['flashlight', 'screwdriver', 'coin', 'cassette', 'loupe', 'photo', 'doorkey'];
    state.flags.wardrobeOpen = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.safeOpen = true;
    state.flags.matLifted = true;
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.locks.keypad = true;
    state.locks.dial = true;
    state.locks.door = true;
    state.chainLetters = [15, 0, 6, 8]; // P A G I, ready to pull
    state.chainSel = 3;
    state.panel = { type: 'chain' };
    state.message = 'Lock 4: the chain word lock. P·A·G·I — pagi, morning. Pull the chain.';
  } else if (name === 'end') {
    state.elapsed = 312; state.timeLeft = 288;
    state.cluesFound = ['calendar', 'receipt', 'piket', 'poster', 'doorNumber', 'clock',
      'ventNote', 'photoNote', 'doormatScratch', 'underBed',
      'inkCalendar', 'inkPoster', 'inkPiket', 'inkReceipt'];
    state.inventory = ['flashlight', 'screwdriver', 'coin', 'cassette', 'loupe', 'photo', 'doorkey'];
    state.flags.wardrobeOpen = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.safeOpen = true;
    state.flags.matLifted = true;
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.flags.chainOff = true;
    state.flags.doorOpen = true;
    state.locks = { keypad: true, dial: true, door: true, chain: true };
    state.screen = 'ending';
    state.ending = {
      grade: 'S', escaped: true, title: 'ENDING S · DAWN PERFECT',
      lines: [
        'Out before the rain even eased, deposit safe,',
        'coin, cassette and photo all in your pocket.',
        'Room 7 keeps your secrets. The corridor smells',
        'of wet concrete and somebody else\'s beginning.',
      ],
    };
    state.message = 'Chain slides. Door opens. Dawn.';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) seedShot(shot);

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = Math.round(W * scale) + 'px';
  canvas.style.height = Math.round(H * scale) + 'px';
  canvas.style.left = Math.round((innerWidth - W * scale) / 2) + 'px';
  canvas.style.top = Math.round((innerHeight - H * scale) / 2) + 'px';
  canvas.style.position = 'fixed';
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * W,
    y: (ev.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  state.mouse = p;
  if (state.screen === 'play' && !state.panel) state.hover = hotspotAt(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  ensureAudio(state);
  startRain(state);
  // panel / title / ending buttons first
  for (const b of state.panelButtons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (state.screen !== 'play' || state.panel) return;
  // hint button in the HUD
  if (p.x >= 1128 && p.x <= 1262 && p.y >= 8 && p.y <= 48) { takeHint(state); return; }
  // inventory slots
  for (const s of state.slotRects) {
    if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) {
      clickInventoryItem(state, s.id);
      return;
    }
  }
  const id = hotspotAt(state, p.x, p.y);
  if (id) interact(state, id);
});

function pressButton(id) {
  if (id === 'start') {
    state.screen = 'play';
    state.lastProgressAt = 0;
    say(state, 'The door clicks shut behind you. Ten minutes. Examine the room — start anywhere.');
    sfx.unlock();
  } else if (id === 'restart') {
    const muted = state.muted;
    state = freshState();
    state.muted = muted;
    state.screen = 'play';
    say(state, 'Again: rain, room 7, ten minutes. You know where everything hides now.');
    sfx.click();
  } else if (id === 'close') {
    state.panel = null;
    sfx.click();
  } else if (id.startsWith('key:')) {
    pressKeypad(state, id.slice(4));
  } else if (id.startsWith('dialsel:')) {
    state.dialSel = Number(id.slice(8));
    sfx.click();
  } else if (id.startsWith('dial:')) {
    const [, index, delta] = id.split(':');
    turnDial(state, Number(index), Number(delta));
  } else if (id === 'dialopen') {
    pullSafeHandle(state);
  } else if (id.startsWith('chainsel:')) {
    state.chainSel = Number(id.slice(9));
    sfx.click();
  } else if (id.startsWith('chain:')) {
    const [, index, delta] = id.split(':');
    turnChainLetter(state, Number(index), Number(delta));
  } else if (id === 'chainopen') {
    pullChain(state);
  } else if (id === 'takeloupe') {
    giveItem(state, 'loupe');
    state.panel = null;
    say(state, 'Taken: UV Loupe. Click it in the inventory to raise the lens, then click the paper.');
    sfx.pickup();
  }
}

addEventListener('keydown', (ev) => {
  ensureAudio(state);
  if (ev.key === 'm' || ev.key === 'M') {
    state.muted = !state.muted;
    setRainLevel(state.muted ? 0 : 0.055);
    say(state, state.muted ? 'Sound off. Just rain in your head now.' : 'Sound on.');
    return;
  }
  if (state.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { pressButton('start'); return; }
  if (state.screen === 'ending' && ev.key === 'Enter') { pressButton('restart'); return; }
  if (ev.key === 'Escape' && state.panel) { state.panel = null; return; }
  if (state.panel && state.panel.type === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressKeypad(state, ev.key);
    if (ev.key === 'Backspace') state.keypadEntry = state.keypadEntry.slice(0, -1);
    if (ev.key === 'Enter') pressKeypad(state, '⏎');
    return;
  }
  if (state.panel && state.panel.type === 'dial') {
    if (ev.key === 'ArrowLeft') state.dialSel = (state.dialSel + 2) % 3;
    if (ev.key === 'ArrowRight') state.dialSel = (state.dialSel + 1) % 3;
    if (ev.key === 'ArrowUp') turnDial(state, state.dialSel, 1);
    if (ev.key === 'ArrowDown') turnDial(state, state.dialSel, -1);
    if (ev.key === 'Enter') pullSafeHandle(state);
    return;
  }
  if (state.panel && state.panel.type === 'chain') {
    if (ev.key === 'ArrowLeft') state.chainSel = (state.chainSel + 3) % 4;
    if (ev.key === 'ArrowRight') state.chainSel = (state.chainSel + 1) % 4;
    if (ev.key === 'ArrowUp') turnChainLetter(state, state.chainSel, 1);
    if (ev.key === 'ArrowDown') turnChainLetter(state, state.chainSel, -1);
    if (/^[a-zA-Z]$/.test(ev.key)) {
      setChainLetter(state, state.chainSel, ev.key.toUpperCase().charCodeAt(0) - 65);
      state.chainSel = Math.min(3, state.chainSel + 1);
    }
    if (ev.key === 'Enter') pullChain(state);
    return;
  }
  if (state.screen !== 'play' || state.panel) return;
  if (ev.key === 'h' || ev.key === 'H') { takeHint(state); return; }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    state.focusIndex = (state.focusIndex + (ev.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
    state.hover = HOTSPOTS[state.focusIndex];
    say(state, LAYOUT[state.hover].label + ' — Enter to interact.');
    return;
  }
  if ((ev.key === 'Enter' || ev.key === ' ') && state.hover) {
    ev.preventDefault();
    interact(state, state.hover);
  }
});

function drawHud() {
  ctx.fillStyle = 'rgba(10,16,22,0.92)';
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(0, 56, W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('KAMAR KOS TERAKHIR', 18, 26);
  ctx.fillStyle = '#9fb4c0';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('room 7 · last night · rain → dawn', 18, 46);
  // objective
  ctx.fillStyle = '#ffe1a0';
  ctx.font = 'bold 15.5px system-ui, sans-serif';
  ctx.fillText('🎯 ' + currentObjective(state), 268, 35, 712);
  // timer
  const mins = Math.floor(Math.max(0, state.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, state.timeLeft) % 60);
  const urgent = state.timeLeft < 60 && state.screen === 'play';
  ctx.fillStyle = urgent && Math.floor(state.elapsed * 2) % 2 === 0 ? '#ff7a5c' : '#f4efe2';
  ctx.font = 'bold 27px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, 1018, 38);
  ctx.fillStyle = '#9fb4c0';
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillText('to landlord 05:00', 1018, 52);
  // clue counter + hint button
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe0ea';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`🔍 clues ${state.cluesFound.length}/${CLUE_TOTAL}`, 1028, 26);
  const ready = hintReady(state);
  ctx.fillStyle = ready ? '#3d2f10' : 'rgba(255,255,255,0.06)';
  roundRect(ctx, 1128, 8, 134, 40, 9); ctx.fill();
  ctx.strokeStyle = ready ? '#e8b13c' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = ready ? 2.4 : 1.4;
  roundRect(ctx, 1128, 8, 134, 40, 9); ctx.stroke();
  ctx.fillStyle = ready ? '#ffe1a0' : '#8fa5b2';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(ready ? '💡 Hint ready (H)' : '💡 Hint…', 1195, 33);
}

function drawLockChips() {
  const chips = [
    ['🔐 1 · KEYPAD', state.locks.keypad],
    ['🔐 2 · DIAL SAFE', state.locks.dial],
    ['🔐 3 · PADLOCK', state.locks.door],
    ['🔐 4 · WORD LOCK', state.locks.chain],
  ];
  chips.forEach(([text, open], i) => {
    const x = 18 + i * 168, y = 66;
    ctx.fillStyle = open ? 'rgba(20,83,45,0.88)' : 'rgba(10,16,22,0.78)';
    roundRect(ctx, x, y, 162, 30, 8); ctx.fill();
    ctx.strokeStyle = open ? '#57e389' : 'rgba(255,217,138,0.55)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, y, 162, 30, 8); ctx.stroke();
    ctx.fillStyle = open ? '#b8f4c8' : '#ffd98a';
    ctx.font = 'bold 13.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? text.replace('🔐', '✓') + ' OPEN' : text, x + 81, y + 20);
  });
}

function drawMessageBar() {
  ctx.fillStyle = 'rgba(10,16,22,0.88)';
  roundRect(ctx, 36, 606, 880, 40, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(232,177,60,0.5)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, 36, 606, 880, 40, 10); ctx.stroke();
  ctx.fillStyle = '#f4efe2';
  ctx.font = '16.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 476, 632, 850);
}

function drawHover() {
  if (state.screen !== 'play' || state.panel || !state.hover) return;
  const r = LAYOUT[state.hover];
  ctx.strokeStyle = 'rgba(255,225,160,0.95)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  const text = r.label + (state.selected ? '  ← use ' + ITEMS[state.selected].name : '');
  ctx.font = 'bold 15px system-ui, sans-serif';
  const tw = ctx.measureText(text).width + 26;
  const tx = Math.min(Math.max(r.x + r.w / 2 - tw / 2, 8), W - tw - 8);
  const ty = Math.max(r.y - 42, 62);
  ctx.fillStyle = 'rgba(10,16,22,0.92)';
  roundRect(ctx, tx, ty, tw, 30, 8); ctx.fill();
  ctx.strokeStyle = '#e8b13c'; ctx.lineWidth = 1.4;
  roundRect(ctx, tx, ty, tw, 30, 8); ctx.stroke();
  ctx.fillStyle = '#ffe1a0';
  ctx.textAlign = 'center';
  ctx.fillText(text, tx + tw / 2, ty + 20);
}

// The raised UV loupe: a real magnifying lens following the mouse. The
// room is redrawn at 1.9x inside the glass, violet-tinted, and any
// invisible-ink letter under the lens glows at reading size.
function drawLoupeLens(t) {
  if (!state.loupeOn || state.screen !== 'play' || state.panel || !state.mouse) return;
  const { x, y } = state.mouse;
  const R = 108, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
  drawRoom(ctx, state, t);
  ctx.fillStyle = 'rgba(120,70,220,0.14)';
  ctx.fillRect(x - R, y - R, R * 2, R * 2);
  // hidden ink inside the glass, at the paper it is written on
  const inkAt = [
    ['calendar', 'P', 600, 185], ['poster', 'A', 430, 190],
    ['piket', 'G', 711, 168], ['receipt', 'I', 591, 392],
  ];
  for (const [spot, letter, ix, iy] of inkAt) {
    if (Math.hypot(ix - x, iy - y) < R / zoom + 48) {
      // violet halo so the letter reads over busy paper
      const halo = ctx.createRadialGradient(ix, iy - 8, 2, ix, iy - 8, 30);
      halo.addColorStop(0, 'rgba(88,40,160,0.85)');
      halo.addColorStop(1, 'rgba(88,40,160,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(ix, iy - 8, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(232,214,255,0.98)';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(letter, ix, iy + 4);
      ctx.fillStyle = 'rgba(40,18,80,0.85)';
      roundRect(ctx, ix - 50, iy + 20, 72, 17, 6); ctx.fill();
      ctx.fillStyle = '#d8b4ff';
      ctx.font = 'bold 10.5px system-ui, sans-serif';
      ctx.fillText('hidden ink', ix - 14, iy + 32);
    }
  }
  ctx.restore();
  // glass rim, handle, glint
  ctx.strokeStyle = '#7fe3d0'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(10,16,22,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, R + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 0.72 + 64, y + R * 0.72 + 64);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, R - 14, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  const labelY = y - R - 40 < 62 ? y + R + 12 : y - R - 40;
  ctx.fillStyle = 'rgba(10,16,22,0.88)';
  roundRect(ctx, x - 148, labelY, 236, 30, 8); ctx.fill();
  ctx.strokeStyle = '#7fe3d0'; ctx.lineWidth = 1.6;
  roundRect(ctx, x - 148, labelY, 236, 30, 8); ctx.stroke();
  ctx.fillStyle = '#b8fff2';
  ctx.font = 'bold 14.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔍 UV LOUPE — click paper to read ink', x - 30, labelY + 20);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = state.frozen ? 12.4 : now / 1000;
  if (!state.frozen && state.screen === 'play') {
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (state.elapsed > state.thunderAt) {
      state.thunderAt = state.elapsed + 24 + Math.random() * 30;
      sfx.thunder();
    }
    setRainLevel(state.muted ? 0 : state.timeLeft < 120 ? 0.085 : 0.055);
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'ending';
      state.panel = null;
      state.ending = landlordEnding();
      say(state, 'Three knocks. The landlord is here.');
      sfx.knock();
    }
  }

  const scale = canvas.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawRoom(ctx, state, t);
  drawLoupeLens(t);
  drawHud();
  drawLockChips();
  drawHover();
  drawMessageBar();
  drawInventoryBar(ctx, state, W);
  if (state.screen === 'title') drawTitleCard(ctx, state);
  else if (state.screen === 'ending') drawEndingCard(ctx, state);
  else drawPanel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
