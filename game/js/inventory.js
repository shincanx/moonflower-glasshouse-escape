// inventory.js — the always-visible bar of found things at the bottom.
// Every pickup lands here with a pop, a label, and a state the player can read.

const ICONS = {
  canEmpty: `<svg width="86" height="52" viewBox="0 0 86 52">
    <path d="M30 50 L34 14 L62 14 L66 50 Z" fill="#0e7490"/>
    <path d="M34 24 L10 6 L4 16 L32 36 Z" fill="#155e75"/>
    <circle cx="8" cy="10" r="7" fill="#22d3ee"/>
    <path d="M38 14 Q48 -2 58 14" fill="none" stroke="#22d3ee" stroke-width="5"/>
    <rect x="34" y="30" width="28" height="7" fill="#a5f3fc"/></svg>`,
  canFull: `<svg width="86" height="52" viewBox="0 0 86 52">
    <path d="M30 50 L34 14 L62 14 L66 50 Z" fill="#0e7490"/>
    <path d="M34 24 L10 6 L4 16 L32 36 Z" fill="#155e75"/>
    <circle cx="8" cy="10" r="7" fill="#22d3ee"/>
    <path d="M38 14 Q48 -2 58 14" fill="none" stroke="#22d3ee" stroke-width="5"/>
    <path d="M33 26 L63 26 L65 48 L31 48 Z" fill="#38bdf8"/>
    <circle cx="44" cy="36" r="3" fill="#e0f2fe"/><circle cx="54" cy="42" r="2.4" fill="#e0f2fe"/></svg>`,
  note: `<svg width="62" height="52" viewBox="0 0 62 52">
    <rect x="8" y="4" width="46" height="44" rx="4" fill="#fdf3d0" stroke="#8a5d10" stroke-width="3"/>
    <path d="M16 16 h30 M16 25 h30 M16 34 h20" stroke="#8a5d10" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="31" cy="7" r="4.5" fill="#c81e1e"/></svg>`,
  shears: `<svg width="78" height="52" viewBox="0 0 78 52">
    <circle cx="20" cy="40" r="9" fill="none" stroke="#e8a93d" stroke-width="5"/>
    <circle cx="44" cy="40" r="9" fill="none" stroke="#e8a93d" stroke-width="5"/>
    <path d="M26 34 L62 4 L68 10 L34 38 Z" fill="#e2e8f0"/>
    <path d="M40 34 L12 6 L6 12 L32 38 Z" fill="#cbd5e1"/>
    <circle cx="33" cy="28" r="4.4" fill="#e8a93d"/></svg>`,
};

function slotHtml(icon, name) {
  return `<div class="icon">${icon}</div><div class="name">${name}</div>`;
}

export function renderInventory(state, justAdded = null) {
  const slots = {
    'slot-can': state.hasCan
      ? slotHtml(state.canFull ? ICONS.canFull : ICONS.canEmpty,
          state.canFull ? 'Watering can · FULL' : 'Watering can · empty')
      : '<div class="empty-name">something to carry water…</div>',
    'slot-note': state.hasNote
      ? slotHtml(ICONS.note, "Gardener's note")
      : '<div class="empty-name">a clue, somewhere…</div>',
    'slot-shears': state.hasShears
      ? slotHtml(ICONS.shears, 'Brass shears')
      : '<div class="empty-name">something sharp…</div>',
    'slot-spare': state.bloomed
      ? '<div class="icon" style="font-size:38px;color:#aef3ff">&#10047;</div><div class="name">Bloom code 4·1·7·2</div>'
      : '<div class="empty-name">the moonflowers know…</div>',
  };
  for (const [id, html] of Object.entries(slots)) {
    const el = document.getElementById(id);
    const filled = !html.includes('empty-name');
    el.innerHTML = html;
    el.classList.toggle('full', filled);
    el.classList.remove('pop');
    if (justAdded && id === `slot-${justAdded}`) {
      void el.offsetWidth; // restart the pop animation
      el.classList.add('pop');
    }
  }
}

export function bindInventoryClicks(onItem) {
  for (const item of ['can', 'note', 'shears', 'spare']) {
    document.getElementById(`slot-${item}`)
      .addEventListener('click', () => onItem(item));
  }
}
