// The fourteen clues of Kamar Kos Terakhir. Nine sit in plain sight -- a
// calendar, a food-stall receipt, a cleaning roster, a motorbike poster --
// and each feeds one lock: calendar + receipt date the keypad, door number
// + poster plate turn the safe dial, the safe's photo note points at the
// doormat. Four more are written in invisible ink on that same paper and
// only the UV loupe from under the bed can read them: one letter each on
// the calendar, poster, roster and receipt, spelling the chain word lock.
// The fourteenth clue is what the flashlight finds under the bed.

export const CLUES = {
  calendar: {
    title: 'WALL CALENDAR — DECEMBER',
    lines: [
      'Every date is crossed out in pencil except one.',
      'The 17th is circled three times in red marker,',
      'with a note underneath: "gajian!!" (payday!!).',
      '',
      'December. The 17th. You would never forget it.',
      'But a keypad wants four digits, not two...',
    ],
    found: 'Clue: the calendar circles 17 December, payday.',
  },
  receipt: {
    title: 'WARTEG RECEIPT — NASI CAMPUR',
    lines: [
      'A curled receipt from the food stall downstairs:',
      '',
      '   NASI CAMPUR ......... 12.000',
      '   ES TEH ..............  3.000',
      '   KERUPUK .............  1.000',
      '',
      'Stamped at the bottom: 17-12, 19:42. Paid in full.',
      'The same date the calendar circles. 17, then 12.',
    ],
    found: 'Clue: the warteg receipt is stamped 17-12.',
  },
  piket: {
    title: 'JADWAL PIKET — CLEANING ROSTER',
    lines: [
      'The shared cleaning roster for the corridor:',
      '',
      '   SENIN .... Rudi      KAMIS ... Rudi',
      '   SELASA ... (you)     JUMAT ... (you)',
      '   RABU ..... Dimas     SABTU ... Dimas',
      '',
      'Your name is crossed out. Someone already',
      'took your shifts. The landlord comes at dawn',
      'to change this room\'s lock for the next tenant.',
    ],
    found: 'Clue: your piket shifts are crossed out — dawn is the deadline.',
  },
  poster: {
    title: 'MOTORBIKE POSTER',
    lines: [
      'Your old motorbike, drawn bigger than life,',
      'leaning under a painted sunset. The artist',
      'even copied the licence plate letter for letter:',
      '',
      '        B 4821 KOS',
      '',
      'You sold the bike in October. The plate',
      'stayed on the wall, in plain sight.',
    ],
    found: 'Clue: the poster plate reads B 4821 KOS.',
  },
  doorNumber: {
    title: 'DOOR NUMBER',
    lines: [
      'A brass 7, screwed to the door at eye level,',
      'polished by three years of coming home.',
      '',
      'Room 7. The last room at the end of the',
      'corridor, the one that floods first when',
      'the rain comes sideways. Like tonight.',
    ],
    found: 'Clue: this is room number 7.',
  },
  clock: {
    title: 'WALL CLOCK',
    lines: [
      'The clock ticks louder than the rain.',
      'The landlord\'s note said: "Keys back by 05:00,',
      'or the deposit pays for a new lock."',
      '',
      'Ten minutes of night left. Move.',
    ],
    found: 'Clue: the landlord arrives at 05:00 sharp.',
  },
  ventNote: {
    title: 'NOTE BEHIND THE VENT',
    lines: [
      'Taped inside the vent cover, in your own',
      'handwriting from the day you moved in:',
      '',
      '   "Safe code = where I sleep',
      '    + what I ride, split in two."',
      '',
      'Room number first. Then the plate,',
      'in two halves. Three numbers on the dial.',
    ],
    found: 'Clue: safe = room number + plate split in two.',
  },
  photoNote: {
    title: 'PHOTO FROM THE SAFE',
    lines: [
      'A photo of this room on move-in day: bare',
      'walls, one mattress, you grinning. On the',
      'back, your handwriting again:',
      '',
      '   "Spare key sleeps where wet feet wipe."',
      '',
      'You have wiped your feet in the same place',
      'every rainy night for three years.',
    ],
    found: 'Clue: the spare key sleeps where wet feet wipe.',
  },
  doormatScratch: {
    title: 'SCRATCH MARKS BY THE DOOR',
    lines: [
      'In the flashlight beam: pale scratch arcs',
      'on the floorboards, exactly the swing of',
      'the doormat\'s corner being lifted, again',
      'and again, always from the same side.',
      '',
      'Something under there gets visited often.',
    ],
    found: 'Clue: scratch arcs show the doormat corner lifts often.',
  },

  underBed: {
    title: 'UNDER THE BED',
    lines: [
      'Dust, a single lost sandal, three years of',
      'coins that rolled away — and something glass',
      'glinting at the back, where the floorboard',
      'dips. A jeweller\'s loupe with a violet ring.',
      '',
      'You do not remember owning one. Someone',
      'wanted the paper in this room read twice:',
      'once in daylight, once under the lens.',
    ],
    found: 'Clue: a UV loupe hides under the bed. Paper here was written twice.',
  },
  inkCalendar: {
    title: 'INVISIBLE INK — CALENDAR MARGIN',
    lines: [
      'Under the loupe the calendar margin blooms',
      'violet. Someone wrote, in a careful hand:',
      '',
      '        "1st letter:  P"',
      '',
      '"The chain remembers the morning.',
      ' Read the room in the order you lived it:',
      ' calendar, poster, roster, receipt."',
    ],
    found: 'Hidden ink 1/4: the calendar margin glows "P".',
  },
  inkPoster: {
    title: 'INVISIBLE INK — POSTER CORNER',
    lines: [
      'The loupe finds violet script curling along',
      'the poster\'s painted sunset, invisible',
      'until the lens passes over it:',
      '',
      '        "2nd letter:  A"',
      '',
      '"You rode out of here every dawn.',
      ' The chain only opens for the same word."',
    ],
    found: 'Hidden ink 2/4: the poster corner glows "A".',
  },
  inkPiket: {
    title: 'INVISIBLE INK — ROSTER EDGE',
    lines: [
      'Along the roster\'s torn edge, violet letters',
      'surface under the lens, between the shifts',
      'that are no longer yours:',
      '',
      '        "3rd letter:  G"',
      '',
      '"Clean the room, read the room.',
      ' One more piece of paper is keeping a letter."',
    ],
    found: 'Hidden ink 3/4: the roster edge glows "G".',
  },
  inkReceipt: {
    title: 'INVISIBLE INK — RECEIPT BACK',
    lines: [
      'The receipt\'s blank back is not blank.',
      'Under the loupe, violet ink, last of four:',
      '',
      '        "4th letter:  I"',
      '',
      'P · A · G · I — "pagi", morning.',
      'The word the landlord\'s chain has been',
      'waiting for all night.',
    ],
    found: 'Hidden ink 4/4: the receipt back glows "I" — P·A·G·I, pagi, morning.',
  },
};

export const CLUE_TOTAL = Object.keys(CLUES).length; // 14 clues: 9 plain-sight, 4 invisible-ink, 1 under the bed

export function findClue(state, id) {
  if (!state.cluesFound.includes(id)) {
    state.cluesFound.push(id);
    state.lastProgressAt = state.elapsed;
    return true;
  }
  return false;
}
