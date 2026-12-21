// The chain of the room. Three locks, each opened by a clue that was
// sitting in plain sight: the calendar and the warteg receipt date the
// keypad drawer (1712); the vent note sends you to the room number and
// the poster plate for the safe dial (07-48-21); the safe's photo note
// sends you to the doormat, where the door key sleeps. Tools gate the
// chain too: the flashlight needs its battery before the dial can be
// read, and the screwdriver from the drawer opens the vent.

import { LAYOUT } from './room-art.js';
import { CLUES, findClue } from './clues.js';
import { giveItem, hasItem } from './inventory.js';
import { sfx } from './audio-synth.js';
import { gradeEscape } from './endings.js';

export const KEYPAD_CODE = '1712';        // 17 December, circled + receipt stamp
export const DIAL_CODE = [7, 48, 21];     // room 7 + plate B 4821 KOS split in two

export const HOTSPOTS = [
  'calendar', 'receipt', 'piket', 'poster', 'clock', 'window', 'bed',
  'wardrobe', 'keypad', 'safe', 'vent', 'desk', 'door', 'doormat',
];

export function hotspotAt(state, mx, my) {
  // Small, specific targets win over the furniture behind them.
  const order = ['keypad', 'safe', 'receipt', 'vent', 'doormat', 'calendar',
    'poster', 'piket', 'clock', 'door', 'wardrobe', 'window', 'bed', 'desk'];
  for (const id of order) {
    const r = LAYOUT[id];
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return id;
  }
  return null;
}

export function currentObjective(state) {
  if (state.flags.doorOpen) return 'You are out. Dawn, deposit, freedom.';
  if (state.locks.door) return 'Padlock open — click the door to slide the chain and leave!';
  if (hasItem(state, 'doorkey')) return 'Use the door key on the red padlock (lock 3).';
  if (state.flags.matLifted) return 'Take the door key from under the doormat.';
  if (state.flags.safeOpen) return 'The photo note: "spare key sleeps where wet feet wipe." Check the doormat.';
  if (state.flags.ventOpen) return 'Open the mini safe: room number + motor plate, split in two (lock 2).';
  if (hasItem(state, 'screwdriver')) return 'Unscrew the vent cover above the door with the screwdriver.';
  if (state.flags.drawerOpen) return 'Take the screwdriver (and the coin) from the keypad drawer.';
  if (state.cluesFound.includes('calendar') && state.cluesFound.includes('receipt')) {
    return 'Both clues agree on a date. Try it on the keypad drawer (lock 1).';
  }
  if (state.cluesFound.includes('calendar') || state.cluesFound.includes('receipt')) {
    return 'One date found. Find its twin in plain sight, then open the keypad drawer.';
  }
  return 'Examine the room. The calendar, the receipt, the poster — start anywhere.';
}

const HINTS = [
  'The calendar circles a date. The warteg receipt is stamped with the same one.',
  'Keypad wants day then month: the circled December date, four digits.',
  'The drawer holds a screwdriver. Something above the door is screwed shut.',
  'Vent note: room number first, then the poster plate split in two. The dial needs light.',
  'Safe open? Read the photo note, then look where wet feet wipe.',
  'Key in hand: padlock first, then slide the chain on the door.',
];

export function hintStage(state) {
  if (state.flags.safeOpen || hasItem(state, 'doorkey') || state.locks.door) return 5;
  if (state.flags.ventOpen) return 4;
  if (hasItem(state, 'screwdriver')) return 3;
  if (state.flags.drawerOpen) return 2;
  if (state.cluesFound.includes('calendar') || state.cluesFound.includes('receipt')) return 1;
  return 0;
}

// A hint is offered only once the room has stalled: 40 seconds without
// progress. Taking one costs grade, never progress.
export function hintReady(state) {
  return state.screen === 'play' && !state.panel &&
    state.elapsed - state.lastProgressAt >= 40;
}

export function takeHint(state) {
  if (!hintReady(state)) {
    say(state, 'Keep looking — a hint unlocks after 40s without progress. (H)');
    return;
  }
  state.hintsUsed++;
  state.lastProgressAt = state.elapsed;
  say(state, '💡 ' + HINTS[hintStage(state)]);
  sfx.click();
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
  const el = typeof document !== 'undefined' && document.getElementById('status');
  if (el) el.textContent = text;
}

function openClue(state, id) {
  const isNew = findClue(state, id);
  state.panel = { type: 'clue', id };
  if (isNew) say(state, CLUES[id].found);
  sfx.click();
}

export function interact(state, id) {
  if (state.screen !== 'play' || state.panel) return;
  const used = state.selected;
  state.selected = null;

  switch (id) {
    case 'calendar': openClue(state, 'calendar'); return;
    case 'receipt': openClue(state, 'receipt'); return;
    case 'piket': openClue(state, 'piket'); return;
    case 'poster': openClue(state, 'poster'); return;
    case 'clock': openClue(state, 'clock'); return;
    case 'window':
      say(state, state.flags.doorOpen
        ? 'Dawn over wet rooftops.'
        : 'Rain sideways, zinc roof drumming. The window is painted shut — the door is the only way.');
      sfx.click(); return;
    case 'bed': {
      if (!hasItem(state, 'flashlight')) {
        giveItem(state, 'flashlight');
        say(state, 'Taken: Flashlight. Dead — it needs a battery. (Click it in the inventory to inspect.)');
        sfx.pickup(); return;
      }
      if (!hasItem(state, 'cassette')) {
        giveItem(state, 'cassette');
        say(state, 'Taken: Cassette "HUJAN" ★ keepsake. Three years of rainy nights on one tape.');
        sfx.pickup(); return;
      }
      say(state, 'Mattress, dented pillow, packed duffel. Everything you own fits in one bag now.');
      sfx.click(); return;
    }
    case 'wardrobe': {
      if (!state.flags.wardrobeOpen) {
        state.flags.wardrobeOpen = true;
        state.lastProgressAt = state.elapsed;
        say(state, 'The wardrobe creaks open: shirts, a shoebox, folded blankets — and a battery on the shelf.');
        sfx.creak(); return;
      }
      if (!hasItem(state, 'battery') && !state.flags.batteryIn) {
        giveItem(state, 'battery');
        say(state, hasItem(state, 'flashlight')
          ? 'Taken: Battery. Click the battery, then the flashlight, to load it.'
          : 'Taken: Battery. Something in this room is hungry for it.');
        sfx.pickup(); return;
      }
      say(state, 'Shirts you will donate, blankets you will not miss. Nothing else hides here.');
      sfx.click(); return;
    }
    case 'keypad': {
      if (state.flags.drawerOpen) {
        if (!hasItem(state, 'screwdriver')) {
          giveItem(state, 'screwdriver');
          say(state, 'Taken: Screwdriver. Flathead. Four vent screws fear it.');
          sfx.pickup(); return;
        }
        if (!hasItem(state, 'coin')) {
          giveItem(state, 'coin');
          say(state, 'Taken: Last Coin ★ keepsake. Your final 500 rupiah, kept for luck.');
          sfx.pickup(); return;
        }
        say(state, 'The drawer is empty now. It kept your secrets well.');
        sfx.click(); return;
      }
      state.panel = { type: 'keypad' };
      say(state, 'Lock 1: a 4-digit keypad. A date you would never forget…');
      sfx.click(); return;
    }
    case 'safe': {
      if (state.flags.safeOpen) {
        if (!hasItem(state, 'photo')) {
          giveItem(state, 'photo');
          findClue(state, 'photoNote');
          state.panel = { type: 'clue', id: 'photoNote' };
          say(state, 'Taken: Photo ★ keepsake. Read the back…');
          sfx.pickup(); return;
        }
        say(state, 'The safe is empty. It only ever guarded a memory and a hint.');
        sfx.click(); return;
      }
      state.panel = { type: 'dial' };
      say(state, state.flags.flashlightOn
        ? 'Lock 2: a 3-number dial. Room, then plate, split in two.'
        : 'Lock 2: a 3-number dial, markings worn smooth. Too dark to read — you need light.');
      sfx.click(); return;
    }
    case 'vent': {
      if (state.flags.ventOpen) { openClue(state, 'ventNote'); return; }
      if (used === 'screwdriver' || hasItem(state, 'screwdriver')) {
        state.flags.ventOpen = true;
        state.lastProgressAt = state.elapsed;
        findClue(state, 'ventNote');
        state.panel = { type: 'clue', id: 'ventNote' };
        say(state, 'Four screws out. Taped inside the vent: a note in your own handwriting.');
        sfx.clunk(); return;
      }
      say(state, 'A vent cover, four flathead screws. You need a screwdriver.');
      sfx.click(); return;
    }
    case 'desk':
      say(state, 'Study desk: lamp, books, cold coffee. The drawer and the safe underneath matter more.');
      sfx.click(); return;
    case 'doormat': {
      if (!state.flags.matLifted) {
        if (state.flags.flashlightOn) findClue(state, 'doormatScratch');
        state.flags.matLifted = true;
        state.lastProgressAt = state.elapsed;
        say(state, 'You lift the keset corner — and there it is. The spare door key, sleeping where wet feet wipe.');
        sfx.creak(); return;
      }
      if (!hasItem(state, 'doorkey')) {
        giveItem(state, 'doorkey');
        say(state, 'Taken: Door Key. Lock 3 is waiting on the door.');
        sfx.pickup(); return;
      }
      say(state, 'Just dust and three years of rainy footprints under the mat now.');
      sfx.click(); return;
    }
    case 'door': {
      findClue(state, 'doorNumber');
      if (state.locks.door && !state.flags.chainOff) {
        state.flags.chainOff = true;
        state.flags.doorOpen = true;
        state.locks.door = true;
        state.screen = 'ending';
        state.ending = gradeEscape(state);
        say(state, 'Chain slides. Door opens. Dawn.');
        sfx.unlock();
        setTimeout(() => sfx.dawn(), 350);
        return;
      }
      if (!state.locks.door && (used === 'doorkey' || hasItem(state, 'doorkey'))) {
        state.locks.door = true;
        state.lastProgressAt = state.elapsed;
        say(state, 'Lock 3 ✓ The padlock springs open. Now click the door to slide the chain and leave!');
        sfx.unlock(); return;
      }
      say(state, 'Room 7, padlocked from inside by a landlord\'s joke of a lock. You need the spare key.');
      sfx.clunk(); return;
    }
    default:
      sfx.click();
  }
}

export function pressKeypad(state, label) {
  if (label === 'C') {
    state.keypadEntry = '';
    sfx.keypad(0);
    return;
  }
  if (label === '⏎') {
    submitKeypad(state);
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    sfx.keypad(Number(label));
    if (state.keypadEntry.length === 4) submitKeypad(state);
  }
}

function submitKeypad(state) {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    state.flags.drawerOpen = true;
    state.panel = null;
    state.keypadEntry = '';
    state.lastProgressAt = state.elapsed;
    say(state, 'Lock 1 ✓ 1712 — payday. The drawer slides open: a screwdriver and your last coin.');
    sfx.unlock();
  } else if (state.keypadEntry.length === 4) {
    state.wrongCodes++;
    state.shake = 1;
    state.keypadEntry = '';
    say(state, 'Buzz. Wrong date. The calendar and the receipt agree — check both.');
    sfx.denied();
  }
}

export function turnDial(state, index, delta) {
  state.dialSel = index;
  state.dial[index] = (state.dial[index] + delta + 100) % 100;
  sfx.dialTick();
}

export function pullSafeHandle(state) {
  if (!state.flags.flashlightOn) {
    state.shake = 1;
    say(state, 'You cannot read the worn markings in the dark. Load the flashlight first.');
    sfx.denied();
    return;
  }
  if (state.dial[0] === DIAL_CODE[0] && state.dial[1] === DIAL_CODE[1] && state.dial[2] === DIAL_CODE[2]) {
    state.locks.dial = true;
    state.flags.safeOpen = true;
    state.panel = null;
    state.lastProgressAt = state.elapsed;
    say(state, 'Lock 2 ✓ 07-48-21 — room and plate. The safe sighs open: a photo inside.');
    sfx.unlock();
  } else {
    state.wrongCodes++;
    state.shake = 1;
    say(state, 'The handle refuses. Room number, then the plate split in two — in that order.');
    sfx.denied();
  }
}

// Clicking an inventory item selects it; clicking the flashlight with the
// battery selected (or the battery with the flashlight selected) loads it.
export function clickInventoryItem(state, id) {
  if ((state.selected === 'battery' && id === 'flashlight') ||
      (state.selected === 'flashlight' && id === 'battery')) {
    state.flags.batteryIn = true;
    state.flags.flashlightOn = true;
    state.inventory = state.inventory.filter((x) => x !== 'battery');
    state.selected = null;
    state.lastProgressAt = state.elapsed;
    say(state, 'Battery in. The flashlight beam cuts the room — scratch marks glow by the doormat, and the safe dial is readable now.');
    sfx.unlock();
    return;
  }
  if (state.selected === id) {
    state.panel = { type: 'item', id };
    state.selected = null;
    sfx.click();
    return;
  }
  state.selected = id;
  sfx.click();
}
