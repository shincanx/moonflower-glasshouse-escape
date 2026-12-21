// room-scene.js — paints the one-frame glasshouse from game state:
// the four moonflowers, lock chips, objective line, and every CSS class
// that animates the valve, fountain, safe, vines, dial, and door.

import { FLOWERS, progressStage } from './game-state.js';

const OBJECTIVES = {
  can: 'Objective: take the watering can from the table.',
  valve: 'Objective: turn LOCK 1, the red irrigation valve.',
  fill: 'Objective: fill the can at the flowing fountain.',
  water: 'Objective: water the four moonflower buds.',
  code: 'Objective: key LOCK 2 — digits in bloom order.',
  shears: 'Objective: take the brass shears from the safe.',
  vines: 'Objective: cut the vines on LOCK 3, the glass door.',
  dial: 'Objective: turn the dial to the watching moon.',
  escaped: 'You escaped the Moonflower Glasshouse!',
};

function petalRing(flower) {
  let petals = '';
  for (let i = 0; i < 8; i++) {
    petals += `<ellipse cx="0" cy="-29" rx="13" ry="29" fill="${flower.color}"
      stroke="${flower.deep}" stroke-width="2.4" transform="rotate(${i * 45})"/>`;
  }
  return petals;
}

export function buildMoonflowers() {
  const group = document.getElementById('flowers');
  group.innerHTML = FLOWERS.map((f) => `
    <g transform="translate(${f.x} ${f.y})">
      <path d="M0 76 Q-4 40 0 8" stroke="#16a34a" stroke-width="7" fill="none"/>
      <path d="M0 52 Q-30 40 -38 16 Q-8 18 0 40 Z" fill="#15803d"/>
      <path d="M0 60 Q28 48 36 24 Q8 26 0 48 Z" fill="#166534"/>
      <g class="petals">${petalRing(f)}
        <circle r="20" fill="#fff7dd" stroke="${f.deep}" stroke-width="3"/>
      </g>
      <text class="bud-mark" y="10" font-size="30" font-weight="bold"
        text-anchor="middle" fill="${f.deep}">?</text>
      <text class="flower-digit" y="14" font-size="44" font-weight="bold"
        text-anchor="middle" fill="#451a03">${f.digit}</text>
    </g>`).join('');
}

function setChip(id, done, label) {
  const chip = document.getElementById(id);
  chip.classList.toggle('done', done);
  chip.innerHTML = done ? `&#10003; ${label} OPEN` : `&#128274; ${label}`;
}

export function renderRoom(state) {
  const room = document.getElementById('room');
  room.classList.toggle('can-taken', state.hasCan);
  room.classList.toggle('note-taken', state.hasNote);
  room.classList.toggle('valve-open', state.valveOpen);
  room.classList.toggle('bloomed', state.bloomed);
  room.classList.toggle('safe-open', state.safeOpen);
  room.classList.toggle('shears-taken', state.hasShears);
  room.classList.toggle('vines-cut', state.vinesCut);
  room.classList.toggle('dial-moon', state.dial === 'moon');
  room.classList.toggle('door-open', state.escaped);
  setChip('chip1', state.valveOpen, state.valveOpen ? 'LOCK 1 · Valve' : 'LOCK 1 · Irrigation Valve');
  setChip('chip2', state.safeOpen, 'LOCK 2 · Seed Safe');
  setChip('chip3', state.escaped, state.escaped ? 'LOCK 3 · Door' : 'LOCK 3 · Vine Glass Door');
  document.getElementById('objective').textContent = OBJECTIVES[progressStage(state)];
  document.getElementById('steps').textContent = state.steps;
}

let toastTimer = null;
export function showToast(html, holdMs = 4200) {
  const toast = document.getElementById('toast');
  toast.innerHTML = html;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), holdMs);
}

export function shakeElement(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
