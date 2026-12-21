# KAMAR KOS TERAKHIR

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Uwihz35/kamar-kos-terakhir/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Uwihz35/kamar-kos-terakhir/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Read the invisible ink: 1 rain-soaked room, 4 chained locks, 14 clues
(9 in plain sight, 4 in invisible ink, 1 under the bed), 8 inventory
items, a UV loupe, an under-bed close-up, 4 graded endings, 10-minute
timer. Every lock you open moves the night: the rain eases and the
window lightens from storm toward dawn.

The last night in room 7: the door has padlocked itself behind you, rain
is coming sideways, and the landlord arrives at 05:00 to change the
lock. Everything you need is already in the room — a calendar with
payday circled, a warteg receipt, a cleaning roster, a motorbike
poster. But the paper in this room was written twice: once in daylight,
once in invisible ink.

## The chain

1. **Keypad drawer** — the calendar circles 17 December; the receipt is
   stamped 17-12. The date opens the drawer: screwdriver + last coin.
2. **Dial safe** — the screwdriver opens the vent; the note inside says
   "where I sleep + what I ride, split in two". The flashlight (battery
   in the wardrobe) makes the worn dial readable. The safe holds a photo.
3. **Door padlock** — the photo's back says the spare key "sleeps where
   wet feet wipe": under the doormat. Key, padlock…
4. **Chain word lock** — …but the security chain is a 4-letter word
   lock. Its letters are written in invisible ink, one on each piece of
   paper — calendar, poster, roster, receipt — readable only with the
   UV loupe the lit flashlight finds under the bed. Raise the lens,
   sweep the room (it really magnifies), read the word for morning,
   and pull the chain into dawn.

Keepsakes (coin, cassette, photo), speed and unused hints grade the
ending: S Dawn Perfect, A Clean Escape, B Soaked Dash, or Landlord
Knocks.

## Play

Static files, no build step, no network: open `game/index.html` in
desktop Chrome, or `node serve.ts` and visit http://localhost:8080.
Click objects to examine/take; click an inventory item then where to
use it. Click the UV loupe to raise the lens, then click paper to read
its invisible ink. The room drifts with gentle mouse parallax; every
lock opened eases the rain toward dawn. Keyboard: Tab cycles hotspots,
Enter interacts, arrows/letters turn the chain wheels, H hint (after a
40s stall), M mute, Esc closes panels. Sound is synthesised WebAudio
(rain, keypad, dial ticks, padlock clunks).

Built for make.fun `best-escape-room-game-20261221-1600`.
