// game-state.js — the single source of truth for one escape attempt:
// which locks are open, what the player carries, and how the run is scored.

export const FLOWERS = [
  { id: 'violet', x: 548, y: 396, color: '#a78bfa', deep: '#6d28d9', digit: '7' },
  { id: 'white', x: 604, y: 364, color: '#ffffff', deep: '#bae6fd', digit: '4' },
  { id: 'pink', x: 660, y: 396, color: '#f472b6', deep: '#be185d', digit: '2' },
  { id: 'amber', x: 714, y: 364, color: '#fbbf24', deep: '#b45309', digit: '1' },
];

// The bloom-order sign reads white -> amber -> violet -> pink.
export const SAFE_CODE = '4172';
export const DIAL_ANSWER = 'moon';

export function freshState() {
  return {
    hasCan: false,
    canFull: false,
    hasNote: false,
    valveOpen: false,      // LOCK 1
    bloomed: false,
    code: '',
    safeOpen: false,       // LOCK 2
    hasShears: false,
    vinesCut: false,
    dial: 'sun',           // LOCK 3 dial starts on the sun
    escaped: false,
    steps: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
  };
}

export const state = freshState();

export function resetState() {
  Object.assign(state, freshState());
}

export function progressStage(s = state) {
  if (s.escaped) return 'escaped';
  if (s.vinesCut && s.dial !== DIAL_ANSWER) return 'dial';
  if (s.hasShears && !s.vinesCut) return 'vines';
  if (s.safeOpen && !s.hasShears) return 'shears';
  if (s.bloomed && !s.safeOpen) return 'code';
  if (s.canFull && !s.bloomed) return 'water';
  if (s.valveOpen && !s.canFull) return 'fill';
  if (s.hasCan && !s.valveOpen) return 'valve';
  return 'can';
}

export function markProgress(s = state) {
  s.lastProgressAt = Date.now();
}

export function elapsedSeconds(s = state) {
  return Math.max(0, Math.floor((Date.now() - s.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const sec = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${sec}`;
}
