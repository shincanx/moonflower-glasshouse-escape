// locks-and-keypad.js — LOCK 2's chunky brass keypad (mouse + keyboard)
// and the sun/moon dial face of LOCK 3. Pure input: verdicts live in clue-chain.

import { playSound } from './sound-design.js';
import { shakeElement } from './room-scene.js';

export function buildKeypad(onDigit, onClear) {
  const grid = document.getElementById('keyGrid');
  grid.innerHTML = '';
  for (const label of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'key';
    btn.textContent = label;
    btn.dataset.key = label;
    btn.setAttribute('aria-label', `Keypad ${label}`);
    btn.addEventListener('click', () => {
      if (label === 'C' || label === '⌫') onClear();
      else onDigit(label);
    });
    grid.appendChild(btn);
  }
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'key wide';
  enter.textContent = 'OPEN SAFE';
  enter.dataset.key = 'enter';
  enter.addEventListener('click', () => onDigit('enter'));
  grid.appendChild(enter);
}

export function renderCodeDisplay(code, safeOpen) {
  const display = document.getElementById('codeDisplay');
  display.textContent = safeOpen ? 'OPEN' : (code + '____').slice(0, 4);
  display.style.color = safeOpen ? '#ffd166' : '#7dffb0';
}

export function rejectCode() {
  shakeElement(document.getElementById('keypad'));
  playSound('denied');
}

export function bindKeyboard({ onDigit, onClear, onHint, onRestart }) {
  window.addEventListener('keydown', (event) => {
    if (/^[0-9]$/.test(event.key)) onDigit(event.key);
    else if (event.key === 'Backspace' || event.key === 'Delete') onClear();
    else if (event.key === 'Enter') onDigit('enter');
    else if (event.key.toLowerCase() === 'h') onHint();
    else if (event.key.toLowerCase() === 'r') onRestart();
  });
}
