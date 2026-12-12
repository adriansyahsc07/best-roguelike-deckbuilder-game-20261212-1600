// card-view.js — one legible card face used in hand, draft, shop and deck viewer.
import { CARD_BY_ID, cardCost, describeCard } from './card-catalog.js';

export function cardFaceHtml(instance, options = {}) {
  const def = CARD_BY_ID[instance.id];
  const up = instance.up;
  const cost = cardCost(def, up);
  const playable = options.playable !== false;
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    playable ? '' : 'unplayable', options.selected ? 'selected' : '', options.big ? 'card-big' : ''].join(' ');
  const costLabel = def.type === 'curse' && cost > 8 ? '✕' : cost;
  return `<button class="${classes}" data-card-uid="${instance.uid || ''}" data-card-id="${def.id}"
      style="--hue:${def.hue}" ${options.attrs || ''} title="${def.flavor}">
    <span class="card-cost">${costLabel}</span>
    <span class="card-name">${def.name}${up ? ' +' : ''}</span>
    <span class="card-art"><span class="card-glyph">${def.glyph}</span></span>
    <span class="card-type">${def.type}${def.rarity === 'rare' ? ' · ★ rare' : def.rarity === 'uncommon' ? ' · uncommon' : ''}</span>
    <span class="card-text">${describeCard(def, up)}</span>
    ${options.keyHint ? `<span class="card-key">${options.keyHint}</span>` : ''}
  </button>`;
}

export function statusChipsHtml(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip chip-block">⛨ ${entity.block}</span>`);
  if (entity.might) chips.push(`<span class="chip chip-might">▲ Might ${entity.might}</span>`);
  if (entity.exp > 0) chips.push(`<span class="chip chip-exp">◎ Exposed ${entity.exp}</span>`);
  if (entity.dim > 0) chips.push(`<span class="chip chip-dim">☁ Dimmed ${entity.dim}</span>`);
  if (entity.rot > 0) chips.push(`<span class="chip chip-rot">☣ Rot ${entity.rot}</span>`);
  if (isPlayer && entity.thorns > 0) chips.push(`<span class="chip chip-thorns">♨ Thorns ${entity.thorns}</span>`);
  if (isPlayer && entity.powers) {
    const names = { storm: '⛈ Storm', plated: '♜ Plated', reader: '☰ Reader', eternal: '♾ Eternal', heart: '♥ Heart' };
    for (const [key, value] of Object.entries(entity.powers)) {
      if (value) chips.push(`<span class="chip chip-power">${names[key] || key} ${value}</span>`);
    }
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function hpBarHtml(hp, maxHp, extraClass = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${extraClass}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}
