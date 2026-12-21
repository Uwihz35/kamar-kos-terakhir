// The four graded endings. Escape fast, unaided, carrying all three
// keepsakes for Dawn Perfect; dawdle and you still get out, soaked;
// run out the ten minutes and the landlord knocks.

import { keepsakesHeld } from './inventory.js';

export const ENDING_TOTAL = 4;

export function gradeEscape(state) {
  const keepsakes = keepsakesHeld(state);
  if (state.timeLeft >= 240 && state.hintsUsed === 0 && keepsakes === 3) {
    return {
      grade: 'S', escaped: true, title: 'ENDING S · DAWN PERFECT',
      lines: [
        'Out before the rain even eased, deposit safe,',
        'coin, cassette and photo all in your pocket.',
        'Room 7 keeps your secrets. The corridor smells',
        'of wet concrete and somebody else\'s beginning.',
      ],
    };
  }
  if (state.timeLeft >= 120 && state.hintsUsed <= 2) {
    return {
      grade: 'A', escaped: true, title: 'ENDING A · CLEAN ESCAPE',
      lines: [
        'The padlock clicks, the chain slides, dawn spills in.',
        'You leave the key under the mat one last time,',
        'for whoever floods next in room 7.',
      ],
    };
  }
  return {
    grade: 'B', escaped: true, title: 'ENDING B · SOAKED DASH',
    lines: [
      'Out with seconds to spare and rain down your collar.',
      'Somewhere behind you, a landlord is unlocking',
      'a room that is already only a memory.',
    ],
  };
}

export function landlordEnding() {
  return {
    grade: '✕', escaped: false, title: 'ENDING ✕ · LANDLORD KNOCKS',
    lines: [
      'Three knocks. A key you do not own turns in the lock.',
      '"Deposit pays for the new lock," he says,',
      'looking at the padlock, the safe, the open drawer.',
      'Room 7 was never really yours to leave.',
    ],
  };
}
