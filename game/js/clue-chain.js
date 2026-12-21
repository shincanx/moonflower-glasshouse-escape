// clue-chain.js — the escape itself: one chained deduction across three locks.
// Water wakes the moonflowers, their digits open the seed safe, the shears
// inside free the vine door, and the dial must face the watching moon.

import {
  state, resetState, markProgress, elapsedSeconds, formatClock,
  SAFE_CODE, DIAL_ANSWER,
} from './game-state.js';
import { buildMoonflowers, renderRoom, showToast, shakeElement } from './room-scene.js';
import { renderInventory, bindInventoryClicks } from './inventory.js';
import { buildKeypad, renderCodeDisplay, rejectCode, bindKeyboard } from './locks-and-keypad.js';
import { giveHint, watchForStall } from './hint-system.js';
import { playSound } from './sound-design.js';

function refresh(justAdded = null) {
  renderRoom(state);
  renderInventory(state, justAdded);
  renderCodeDisplay(state.code, state.safeOpen);
}

function step() {
  state.steps += 1;
  document.getElementById('steps').textContent = state.steps;
}

function denied(el, message) {
  playSound('denied');
  if (el) shakeElement(el);
  showToast(message);
}

const ACTIONS = {
  can(el) {
    if (state.hasCan) return showToast(state.canFull
      ? 'The can sloshes, full of fountain water. The moonflowers are thirsty.'
      : 'An empty can. It wants fountain water — but the fountain is dry…');
    state.hasCan = true;
    markProgress(); playSound('pickup');
    showToast('Taken: <b>watering can</b>. Now the big red wheel — <b>LOCK 1</b> — controls the water.');
    refresh('can');
  },

  note() {
    if (!state.hasNote) {
      state.hasNote = true;
      markProgress(); playSound('pickup'); refresh('note');
    } else playSound('click');
    showToast('“Water wakes the moonflowers. Read them in <b>bloom order</b>. ' +
      'Shears sleep in the <b>seed safe</b>. Turn the door dial to the <b>moon</b> that watches.”', 6500);
  },

  valve(el) {
    if (state.valveOpen) return showToast('LOCK 1 stands open. The fountain sings; the pipes hum.');
    if (!state.hasCan) return denied(el,
      'The valve wheel is stiff with rust — and pointless without something to carry water. Search the table first.');
    state.valveOpen = true;
    markProgress(); playSound('valve');
    showToast('<b>LOCK 1 OPEN!</b> The wheel groans round and the fountain bursts into song. Fill the can!');
    refresh();
  },

  fountain(el) {
    if (!state.valveOpen) return denied(el,
      'A dry fountain, all cracked stone. Its water is locked behind <b>LOCK 1</b>, the red valve.');
    if (!state.hasCan) return denied(el, 'Water everywhere, and nothing to carry it in. The table, perhaps?');
    if (state.canFull) return showToast('The can is already brimming. The moonflowers are waiting.');
    state.canFull = true;
    markProgress(); playSound('fill');
    showToast('Can <b>filled</b> with cold fountain water. Now — the sleeping moonflowers.');
    refresh('can');
  },

  flowers(el) {
    if (state.bloomed) return showToast(
      'Four blooms, four digits: violet <b>7</b>, white <b>4</b>, pink <b>2</b>, amber <b>1</b>. ' +
      'The sign says read <b>white → amber → violet → pink</b>.');
    if (!state.canFull) return denied(el, state.hasCan
      ? 'Four tight buds. Your can is empty — they need real water, from the fountain.'
      : 'Four tight moonflower buds, fast asleep. The note says water wakes them.');
    state.bloomed = true;
    state.canFull = false;
    markProgress(); playSound('bloom');
    showToast('The moonflowers <b>bloom</b>! Digits glow in their hearts. Read them in <b>bloom order</b> ' +
      '(white → amber → violet → pink) and key <b>LOCK 2</b>.', 6500);
    refresh('spare');
  },

  safe(el) {
    if (state.safeOpen && !state.hasShears) {
      state.hasShears = true;
      markProgress(); playSound('pickup');
      showToast('Taken: <b>brass shears</b>, wickedly sharp. The vines on <b>LOCK 3</b> should worry.');
      return refresh('shears');
    }
    if (state.safeOpen) return showToast('Seed jars, labelled in the gardener’s hand. Nothing else you need.');
    if (!state.bloomed) return denied(el,
      'LOCK 2, the seed safe. A four-digit keypad, and no idea yet what the digits are. Something in here knows…');
    showToast('The keypad blinks. Four digits, in <b>bloom order</b>: white, amber, violet, pink.');
    playSound('click');
  },

  door(el) {
    if (state.escaped) return;
    if (!state.vinesCut) {
      if (!state.hasShears) return denied(el,
        'LOCK 3: a glass door strangled by vines thick as wrists. Bare hands will not do — you need something sharp.');
      state.vinesCut = true;
      markProgress(); playSound('snip');
      showToast('<b>Snip, snip, snip!</b> The vines slither to the floor. One thing remains: the <b>sun/moon dial</b>.');
      refresh();
      return checkDoor();
    }
    if (state.dial !== DIAL_ANSWER) return denied(el,
      'The door rattles but holds. The dial still faces the <b>sun</b> — and the note said the moon that watches.');
    checkDoor();
  },

  dial() {
    if (state.escaped) return;
    state.dial = state.dial === 'sun' ? 'moon' : 'sun';
    markProgress(); playSound('dial');
    if (!state.vinesCut) {
      showToast(state.dial === 'moon'
        ? 'The dial clicks to the <b>moon</b>… but vines still strangle the door. It cannot move.'
        : 'The dial clicks back to the <b>sun</b>. The vines do not care either way.');
    } else if (state.dial !== DIAL_ANSWER) {
      showToast('The <b>sun</b> glares from the dial. The lock refuses — wrong watcher.');
    }
    refresh();
    checkDoor();
  },
};

function checkDoor() {
  if (state.escaped || !state.vinesCut || state.dial !== DIAL_ANSWER) return;
  state.escaped = true;
  markProgress(); playSound('door');
  refresh();
  setTimeout(() => {
    document.getElementById('endingScore').textContent =
      `Escaped in ${formatClock(elapsedSeconds())} · ${state.steps} steps · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}`;
    document.getElementById('ending').classList.add('show');
  }, 1500);
}

function pressDigit(digit) {
  if (state.escaped) return;
  if (state.safeOpen) return showToast('LOCK 2 is already open. The shears were the treasure.');
  if (digit === 'enter') {
    if (state.code.length < 4) return denied(null, 'The keypad wants <b>four</b> digits. The moonflowers know them.');
    return judgeCode();
  }
  if (state.code.length >= 4) return;
  state.code += digit;
  playSound('key', digit);
  renderCodeDisplay(state.code, state.safeOpen);
  if (state.code.length === 4) setTimeout(judgeCode, 320);
}

function judgeCode() {
  if (state.safeOpen || state.code.length < 4) return;
  if (state.code === SAFE_CODE) {
    state.safeOpen = true;
    markProgress(); playSound('safeOpen');
    showToast('<b>LOCK 2 OPEN!</b> 4·1·7·2 — the seed safe swings wide. Something brass glints inside…');
    refresh();
  } else {
    rejectCode();
    showToast(state.bloomed
      ? `“${state.code}” — the safe buzzes, unmoved. Bloom order: <b>white → amber → violet → pink</b>.`
      : `“${state.code}” — a flat buzz. Guessing will not open it; the clue is hidden in plain sight.`);
    state.code = '';
    renderCodeDisplay(state.code, state.safeOpen);
  }
}

function clearCode() {
  state.code = '';
  playSound('click');
  renderCodeDisplay(state.code, state.safeOpen);
}

function restart() {
  resetState();
  document.getElementById('ending').classList.remove('show');
  refresh();
  showToast('Moonlight, glass, three locks. The gardener’s note flutters on its pin…');
}

// Screenshot presets: states a player genuinely reaches, frozen for the camera.
function applyShotPreset(shot) {
  const reach = {
    1: () => { state.hasCan = true; state.hasNote = true; },
    2: () => { ACTIONS.can(); state.hasNote = true; state.valveOpen = true;
               state.bloomed = true; state.code = '41'; },
    3: () => { ACTIONS.can(); state.hasNote = true; state.valveOpen = true;
               state.bloomed = true; state.safeOpen = true;
               state.hasShears = true; state.vinesCut = true; },
    4: () => { ACTIONS.can(); state.hasNote = true; state.valveOpen = true;
               state.bloomed = true; state.safeOpen = true; state.hasShears = true;
               state.vinesCut = true; state.dial = 'moon'; state.escaped = true;
               state.steps = 14; state.startedAt = Date.now() - 187000;
               document.getElementById('endingScore').textContent =
                 'Escaped in 3:07 · 14 steps · 0 hints';
               document.getElementById('ending').classList.add('show'); },
  };
  if (reach[shot]) { reach[shot](); refresh();
    document.getElementById('toast').classList.remove('show');
    window.__shotReady = true; }
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}

export function startMoonflowerGlasshouse() {
  buildMoonflowers();
  buildKeypad(pressDigit, clearCode);
  document.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => { step(); ACTIONS[el.dataset.action]?.(el); });
  });
  bindInventoryClicks((item) => {
    if (item === 'note' && state.hasNote) ACTIONS.note();
    else if (item === 'can' && state.hasCan) ACTIONS.can();
    else if (item === 'shears' && state.hasShears) showToast('Brass shears. The vines on LOCK 3 are their destiny.');
    else if (item === 'spare' && state.bloomed) ACTIONS.flowers();
  });
  document.getElementById('hintBtn').addEventListener('click', () => giveHint(state));
  document.getElementById('againBtn').addEventListener('click', restart);
  bindKeyboard({
    onDigit: (d) => { step(); pressDigit(d); },
    onClear: clearCode,
    onHint: () => giveHint(state),
    onRestart: restart,
  });
  setInterval(() => {
    document.getElementById('clock').textContent = formatClock(elapsedSeconds());
  }, 500);
  window.addEventListener('resize', fitStage);
  fitStage();
  refresh();
  watchForStall(state);
  const shot = Number(new URLSearchParams(location.search).get('shot'));
  if (shot) applyShotPreset(shot);
  else showToast('Locked in the glasshouse at moonrise. <b>Three locks</b> between you and the night air…', 5200);
  window.__glasshouse = { state, actions: ACTIONS };
}
