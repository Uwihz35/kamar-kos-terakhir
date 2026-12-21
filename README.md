# KAMAR KOS TERAKHIR

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Uwihz35/kamar-kos-terakhir/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Uwihz35/kamar-kos-terakhir/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

One rain-soaked boarding-house room, 3 chained locks, 9 plain-sight clues,
7 inventory items, 4 graded endings, 10-minute timer.

The last night in room 7: the door has padlocked itself behind you, rain is
coming sideways, and the landlord arrives at 05:00 to change the lock.
Everything you need is already in the room, in plain sight — a calendar with
payday circled, a warteg receipt, a cleaning roster, a motorbike poster.

## The chain

1. **Keypad drawer** — the calendar circles 17 December; the receipt is
   stamped 17-12. Code `1712` opens the drawer: screwdriver + last coin.
2. **Dial safe** — the screwdriver opens the vent; the note inside says
   "where I sleep + what I ride, split in two": room 7 + plate B **48**21
   KOS. The flashlight (battery in the wardrobe) makes the worn dial
   readable. Code `07-48-21` opens the safe: a photo.
3. **Door padlock** — the photo's back says the spare key "sleeps where wet
   feet wipe": under the doormat. Key, padlock, chain, dawn.

Keepsakes (coin, cassette, photo), speed and unused hints grade the ending:
S Dawn Perfect, A Clean Escape, B Soaked Dash, or Landlord Knocks.

## Play

Static files, no build step, no network: open `game/index.html` in desktop
Chrome, or `node serve.ts` and visit http://localhost:8080.
Click objects to examine/take; click an inventory item then where to use it.
Keyboard: Tab cycles hotspots, Enter interacts, H hint (after a 40s stall),
M mute, Esc closes panels. Sound is synthesised WebAudio (rain, keypad,
dial ticks, padlock clunks).

Built for make.fun `best-escape-room-game-20261221-1600`.
