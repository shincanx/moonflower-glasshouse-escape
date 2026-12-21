// hint-system.js — staged hints that only speak when asked (button or H)
// or after a genuine 45-second stall, and always name the next physical thing.

import { progressStage } from './game-state.js';
import { showToast } from './room-scene.js';
import { playSound } from './sound-design.js';

const HINTS = {
  can: 'Hint: the gardener left a <b>watering can</b> on the table, left of the fountain. Click it.',
  valve: 'Hint: that big <b>red wheel</b> is LOCK 1. It is heavy — click it and let it turn.',
  fill: 'Hint: the fountain runs now. Click the <b>fountain</b> to fill your can.',
  water: 'Hint: pour the full can over the <b>four moonflower buds</b> in the middle bed.',
  code: 'Hint: the blooms show digits. Read them in the sign’s order — <b>white, amber, violet, pink</b> — and key that into LOCK 2.',
  shears: 'Hint: the safe is open and something <b>brass and sharp</b> glints inside. Click the safe.',
  vines: 'Hint: use the <b>brass shears</b> on the vines strangling the glass door.',
  dial: 'Hint: “the moon that watches” — click the <b>sun/moon dial</b> until the moon is on top.',
  escaped: 'You are already out. The moonflowers approve.',
};

export function giveHint(state) {
  state.hintsUsed += 1;
  state.lastProgressAt = Date.now();
  playSound('hint');
  showToast(HINTS[progressStage(state)], 6000);
}

export function watchForStall(state) {
  setInterval(() => {
    if (state.escaped) return;
    if (Date.now() - state.lastProgressAt > 45000) giveHint(state);
  }, 5000);
}
