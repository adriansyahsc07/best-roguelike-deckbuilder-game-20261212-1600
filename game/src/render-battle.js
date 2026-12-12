// render-battle.js — the combat arena: keeper, foes with intents, fanned hand, energy, piles.
import { creatureSvg, keeperSvg } from './creature-art.js';
import { cardFaceHtml, statusChipsHtml, hpBarHtml } from './card-view.js';
import { CARD_BY_ID, cardCost } from './card-catalog.js';
import { describeIntent, totalIncomingDamage } from './intent-planner.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relic-vault.js';
import { ACT_NAMES } from './enemy-bestiary.js';

export function headerHtml(run, extra = '') {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${r.name} — ${r.text}">${r.glyph}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion" data-action="potion" data-index="${i}" title="${p.name} — ${p.text}" style="--hue:${p.hue}">${p.glyph}</button>`;
  }).join('');
  return `<header class="hud">
    <div class="hud-left">
      <span class="hud-logo">☀ TIDE LANTERN</span>
      <span class="hud-act">${ACT_NAMES[run.act - 1]} · Floor ${run.floor}</span>
    </div>
    <div class="hud-mid"><span class="relics">${relics}</span><span class="potions">${potions}</span></div>
    <div class="hud-right">
      <span class="hud-stat" title="Health">♥ ${run.hp}/${run.maxHp}</span>
      <span class="hud-stat gold" title="Gold">◉ ${run.gold}</span>
      <button class="hud-btn" data-action="deck">▤ Deck ${run.deck.length}</button>
      <button class="hud-btn" data-action="help">? Help</button>
      <button class="hud-btn" data-action="mute">${run.muted ? '🔇' : '🔊'}</button>
      ${extra}
    </div>
  </header>`;
}

function enemyHtml(enemy, index, targeting) {
  const intent = describeIntent(enemy);
  const dead = enemy.hp <= 0;
  return `<div class="enemy ${dead ? 'dead' : ''} ${enemy.def.tier}" data-enemy-index="${index}">
    ${dead ? '' : `<div class="intent ${intent.danger >= 14 ? 'intent-danger' : ''}" title="Intent: what this foe will do when you end your turn">
      <span class="intent-glyph">${intent.glyph}</span> ${intent.label}</div>`}
    <button class="enemy-body ${targeting && !dead ? 'targetable' : ''}" data-action="enemy" data-index="${index}"
      aria-label="${enemy.name}">
      ${creatureSvg(enemy.def.shape, enemy.def.hue)}
    </button>
    <div class="enemy-name">${enemy.name}${enemy.def.tier !== 'normal' ? ` <span class="tier">${enemy.def.tier}</span>` : ''}</div>
    ${hpBarHtml(enemy.hp, enemy.maxHp, 'enemy-hp')}
    ${statusChipsHtml(enemy)}
    <div class="floater-anchor" data-floater="enemy-${index}"></div>
  </div>`;
}

export function battleHtml(run, battle, ui) {
  const incoming = totalIncomingDamage(battle.enemies);
  const hand = battle.hand.map((instance, i) => {
    const def = CARD_BY_ID[instance.id];
    const cost = cardCost(def, instance.up);
    const playable = cost <= battle.energy && def.type !== 'curse' || (def.id === 'barnacle-burden' && cost <= battle.energy);
    const mid = (battle.hand.length - 1) / 2;
    return `<div class="hand-slot" style="--rot:${(i - mid) * 4}deg;--lift:${Math.abs(i - mid) * 7}px;--z:${i}">
      ${cardFaceHtml(instance, { playable, selected: ui.selectedUid === instance.uid, keyHint: i + 1 })}
    </div>`;
  }).join('');
  const energyPips = Array.from({ length: Math.max(battle.maxEnergy, battle.energy) }, (_, i) =>
    `<span class="pip ${i < battle.energy ? 'on' : ''}"></span>`).join('');
  return `<section class="screen battle act-${run.act} ${ui.shake ? 'shake' : ''}">
    ${headerHtml(run)}
    <div class="arena">
      <div class="player-side">
        <div class="player-body">${keeperSvg()}</div>
        <div class="enemy-name">You · Lantern Keeper</div>
        ${hpBarHtml(run.hp, run.maxHp, 'player-hp')}
        ${statusChipsHtml(run, true)}
        <div class="floater-anchor" data-floater="player"></div>
      </div>
      <div class="vs-banner">${battle.kind === 'boss' ? '☠ BOSS' : battle.kind === 'elite' ? '♞ ELITE' : `Turn ${battle.turn}`}</div>
      <div class="enemy-side">${battle.enemies.map((e, i) => enemyHtml(e, i, ui.selectedUid)).join('')}</div>
    </div>
    <div class="battle-log">${ui.log || ''}</div>
    <div class="hand-bar">
      <button class="pile" data-action="pile" data-pile="draw" title="Draw pile">
        <span class="pile-art">▤</span><b>${battle.draw.length}</b><small>Draw</small></button>
      <div class="energy-orb" title="Energy: spend it to play cards">
        <span class="energy-num">${battle.energy}</span><span class="energy-max">/ ${battle.maxEnergy}</span>
        <span class="energy-pips">${energyPips}</span><small>ENERGY</small>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end your turn.</div>'}</div>
      <div class="turn-box">
        <div class="incoming ${incoming > run.block ? 'incoming-bad' : ''}">Incoming ⚔ ${incoming}${run.block ? ` · ⛨ ${run.block}` : ''}</div>
        <button class="end-turn" data-action="end-turn" ${ui.busy ? 'disabled' : ''}>END TURN <small>[E]</small></button>
        <div class="pile-row">
          <button class="pile small" data-action="pile" data-pile="discard"><b>${battle.discard.length}</b><small>Discard</small></button>
          <button class="pile small" data-action="pile" data-pile="exhaust"><b>${battle.exhaust.length}</b><small>Exhaust</small></button>
        </div>
      </div>
    </div>
    ${ui.selectedUid ? '<div class="target-hint">Choose a foe to strike — click it, or press Esc to cancel</div>' : ''}
  </section>`;
}

export function spawnFloater(root, anchorName, text, kind) {
  const anchor = root.querySelector(`[data-floater="${anchorName}"]`);
  if (!anchor) return;
  const el = document.createElement('div');
  el.className = `floater floater-${kind}`;
  el.textContent = text;
  el.style.left = `${38 + Math.random() * 24}%`;
  anchor.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
