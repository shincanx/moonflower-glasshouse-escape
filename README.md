# Moonflower Glasshouse — The Night Gardener's Locks

![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/shincanx/moonflower-glasshouse-escape/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/shincanx/moonflower-glasshouse-escape/reward.svg)

Bounty: https://make.fun/bounty/best-escape-room-game-20261221-1600

An escape room game built for the make.fun bounty
[Make the best escape room game](https://make.fun/c/best-escape-room-game-20261221-1600).

You are locked in a moonlit glasshouse at moonrise. One room, one frame,
three chained locks — and a carnivorous plant that is still hungry.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network:
every script, sound, and pixel is in this repository.

1. **LOCK 1 · Irrigation Valve** — take the watering can from the gardener's
   table, turn the big red valve, fill the can at the fountain, and water
   the four sleeping moonflowers.
2. **LOCK 2 · Seed Safe** — the blooms wake showing digits. Read them in
   the bloom order on the sign (white → amber → violet → pink) and key the
   code into the safe's chunky keypad.
3. **LOCK 3 · Vine Glass Door** — take the brass shears from the safe, cut
   the vines strangling the glass door, and turn the sun/moon dial to the
   moon that watches, exactly as the gardener's note says.

Click everything that glows. Keyboard: `0`–`9` for the keypad, `H` for a
staged hint (hints also arrive on their own after a 45-second stall),
`R` to restart. Wrong moves get specific feedback — the room always tells
you what it is waiting for.

## Layout

- `game/index.html` — the one-frame glasshouse scene (SVG + CSS).
- `game/js/clue-chain.js` — the chained deduction across the three locks.
- `game/js/room-scene.js` — paints room state: moonflowers, lock chips, objective.
- `game/js/locks-and-keypad.js` — LOCK 2's keypad and keyboard input.
- `game/js/inventory.js` — the always-visible inventory bar.
- `game/js/hint-system.js` — staged hints, on demand or after a stall.
- `game/js/sound-design.js` — procedural WebAudio: valve, fountain, blooms, snips.
- `game/js/game-state.js` — the single source of truth for one escape attempt.
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` out and writes
  `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — four real browser renders; `01-cover.jpg` is the cover.

## License

MIT — see [LICENSE](LICENSE).
