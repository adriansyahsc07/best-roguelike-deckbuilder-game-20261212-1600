// render-screens.js — title, draft, shop, event, rest, victory/defeat and overlay panels.
import { cardFaceHtml } from './card-view.js';
import { CARD_BY_ID } from './card-catalog.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relic-vault.js';
import { headerHtml } from './render-battle.js';
import { keeperSvg, creatureSvg } from './creature-art.js';

export const GAME_TITLE = 'TIDE LANTERN';
export const GAME_HOOK = 'Draft 60 cards · out-plan 27 foes · climb 3 drowned acts to the Hollow Beacon';

export function titleHtml(ui) {
  return `<section class="screen title-screen">
    <div class="title-keeper">${keeperSvg()}</div>
    <div class="title-foe">${creatureSvg('eye', 36)}</div>
    <h1 class="game-title">${GAME_TITLE}</h1>
    <p class="game-hook">${GAME_HOOK}</p>
    <p class="title-sub">A roguelike deckbuilder: read every enemy intent, spend 3 Energy a turn,
      draft a deck that combos, and relight the beacon at the top of the drowned tower.</p>
    <div class="title-menu">
      ${ui.hasSave ? '<button class="big-btn primary" data-action="continue">▶ Continue the climb</button>' : ''}
      <button class="big-btn primary" data-action="new-run" data-mode="normal">☀ New run — Normal</button>
      <button class="big-btn" data-action="new-run" data-mode="hard">☠ New run — Ashen (hard)</button>
      <button class="big-btn" data-action="daily">★ Daily seed run</button>
      <div class="seed-row">
        <input id="seed-input" placeholder="Custom seed (optional)" maxlength="24">
        <button class="big-btn small" data-action="seeded">Start seeded</button>
      </div>
      <button class="big-btn ghost" data-action="help">? How to play</button>
    </div>
    <div class="title-stats">
      <span><b>60</b> cards</span><span><b>27</b> foes</span><span><b>24</b> relics</span>
      <span><b>3</b> acts</span><span><b>8</b> events</span><span><b>6</b> potions</span>
    </div>
  </section>`;
}

export function rewardHtml(run, reward) {
  const cards = reward.draft.map((id) =>
    cardFaceHtml({ uid: 0, id, up: false }, { big: true, attrs: `data-action="draft" data-id="${id}"` })).join('');
  const relicChoices = (reward.relicChoices || []).map((id) => {
    const r = RELIC_BY_ID[id];
    return `<button class="relic-card ${reward.pickedRelic === id ? 'picked' : ''}" data-action="pick-relic" data-id="${id}">
      <span class="relic-glyph">${r.glyph}</span><b>${r.name}</b><small>${r.rarity} relic</small><p>${r.text}</p></button>`;
  }).join('');
  return `<section class="screen reward-screen act-${run.act}">
    ${headerHtml(run)}
    <h1 class="screen-title">✦ Victory — spoils of the room</h1>
    <div class="reward-strip">
      <span class="reward-chip gold">◉ +${reward.gold} gold</span>
      ${reward.potion ? `<span class="reward-chip">${POTION_BY_ID[reward.potion].glyph} ${POTION_BY_ID[reward.potion].name}</span>` : ''}
      ${reward.healed ? `<span class="reward-chip">✚ healed ${reward.healed}</span>` : ''}
    </div>
    ${relicChoices ? `<h2 class="draft-heading">Choose a relic</h2><div class="relic-row">${relicChoices}</div>` : ''}
    ${reward.draft.length ? `<h2 class="draft-heading">Draft a card into your deck (${run.deck.length} cards)</h2>
    <div class="draft-row">${cards}</div>
    <button class="big-btn ghost" data-action="skip-draft">Skip — keep the deck lean</button>`
    : '<button class="big-btn primary" data-action="skip-draft">Climb on →</button>'}
  </section>`;
}

export function shopHtml(run, shop) {
  const priceOf = (c) => c.price;
  const cards = shop.cards.map((item, i) => `<div class="shop-item">
      ${cardFaceHtml({ uid: 0, id: item.id, up: false }, { attrs: `data-action="buy-card" data-index="${i}" ${item.sold ? 'disabled' : ''}` })}
      <div class="price ${run.gold < priceOf(item) ? 'cant' : ''}">${item.sold ? 'SOLD' : `◉ ${item.price}`}</div></div>`).join('');
  const relic = shop.relic ? RELIC_BY_ID[shop.relic.id] : null;
  const potion = shop.potion ? POTION_BY_ID[shop.potion.id] : null;
  return `<section class="screen shop-screen act-${run.act}">
    ${headerHtml(run)}
    <h1 class="screen-title">◉ The Gull Emporium <small>— ◉ ${run.gold} gold</small></h1>
    <div class="shop-row">${cards}</div>
    <div class="shop-row shop-extras">
      ${relic ? `<button class="relic-card" data-action="buy-relic" ${shop.relic.sold ? 'disabled' : ''}>
        <span class="relic-glyph">${relic.glyph}</span><b>${relic.name}</b><p>${relic.text}</p>
        <span class="price">${shop.relic.sold ? 'SOLD' : `◉ ${shop.relic.price}`}</span></button>` : ''}
      ${potion ? `<button class="relic-card" data-action="buy-potion" ${shop.potion.sold ? 'disabled' : ''}>
        <span class="relic-glyph">${potion.glyph}</span><b>${potion.name}</b><p>${potion.text}</p>
        <span class="price">${shop.potion.sold ? 'SOLD' : `◉ ${shop.potion.price}`}</span></button>` : ''}
      <button class="relic-card" data-action="buy-remove" ${shop.removed ? 'disabled' : ''}>
        <span class="relic-glyph">✂</span><b>Card Removal</b><p>Scrape one card out of your deck forever.</p>
        <span class="price">${shop.removed ? 'USED' : `◉ ${shop.removePrice}`}</span></button>
    </div>
    <button class="big-btn primary" data-action="leave">Leave the shop →</button>
  </section>`;
}

export function eventHtml(run, event, resultText) {
  if (resultText) {
    return `<section class="screen event-screen act-${run.act}">${headerHtml(run)}
      <div class="event-card"><div class="event-glyph">${event.glyph}</div>
      <h1>${event.title}</h1><p class="event-result">${resultText}</p>
      <button class="big-btn primary" data-action="leave">Climb on →</button></div></section>`;
  }
  const choices = event.choices.map((choice, i) =>
    `<button class="choice-btn" data-action="event-choice" data-index="${i}">${choice.label}</button>`).join('');
  return `<section class="screen event-screen act-${run.act}">
    ${headerHtml(run)}
    <div class="event-card">
      <div class="event-glyph">${event.glyph}</div>
      <h1>${event.title}</h1>
      <p>${event.text}</p>
      <div class="choice-col">${choices}</div>
    </div>
  </section>`;
}

export function restHtml(run) {
  const heal = Math.floor(run.maxHp * (run.mode === 'hard' ? 0.22 : 0.3));
  return `<section class="screen event-screen act-${run.act}">
    ${headerHtml(run)}
    <div class="event-card">
      <div class="event-glyph">♨</div>
      <h1>A Dry Landing</h1>
      <p>The lantern steadies. ♥ ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards.
         Rest, or sharpen the deck for the rooms above?</p>
      <div class="choice-col">
        <button class="choice-btn" data-action="rest-heal">Rest — heal ${heal} HP</button>
        <button class="choice-btn" data-action="rest-upgrade">Forge — upgrade a card (+)</button>
        <button class="choice-btn" data-action="rest-remove">Dredge — remove a card from the deck</button>
      </div>
    </div>
  </section>`;
}

export function endHtml(run, victory) {
  const s = run.stats;
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<section class="screen end-screen ${victory ? 'victory' : 'defeat'}">
    <div class="end-art">${victory ? creatureSvg('eye', 48) : creatureSvg('wraith', 220)}</div>
    <h1 class="game-title">${victory ? '☀ THE BEACON BURNS' : '☠ THE LIGHT GOES OUT'}</h1>
    <p class="game-hook">${victory
      ? 'You filled the Hollow Beacon. Ships will find this shore again.'
      : `The tower keeps another keeper — ${run.killedBy || 'the deep'} claims the lantern.`}</p>
    <div class="run-stats">
      <span>Act reached <b>${run.act}</b></span><span>Floors climbed <b>${run.floor}</b></span>
      <span>Foes felled <b>${s.kills}</b></span><span>Cards played <b>${s.cardsPlayed}</b></span>
      <span>Damage dealt <b>${s.damageDealt}</b></span><span>Deck size <b>${run.deck.length}</b></span>
      <span>Relics <b>${run.relics.length}</b></span><span>Gold <b>${run.gold}</b></span>
      <span>Seed <b>${run.seedText}</b></span><span>Mode <b>${run.mode}</b></span>
      <span>Time <b>${mins} min</b></span><span>Score <b>${runScore(run, victory)}</b></span>
    </div>
    <div class="title-menu">
      <button class="big-btn primary" data-action="new-run" data-mode="${run.mode}">↻ New run</button>
      <button class="big-btn ghost" data-action="to-title">Title screen</button>
    </div>
  </section>`;
}

export function runScore(run, victory) {
  return run.floor * 40 + run.stats.kills * 25 + run.relics.length * 60
    + (victory ? 1500 : 0) + Math.max(0, run.hp) * 4 + (run.mode === 'hard' ? 400 : 0);
}

export function deckOverlayHtml(run, title, instances, action) {
  const sorted = [...instances].sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  const cards = sorted.map((instance) => cardFaceHtml(instance, {
    attrs: action ? `data-action="${action}" data-uid="${instance.uid}"` : '',
  })).join('');
  return `<div class="overlay"><div class="overlay-panel">
    <div class="overlay-head"><h2>${title} (${instances.length})</h2>
    <button class="hud-btn" data-action="close-overlay">✕ Close</button></div>
    <div class="deck-grid">${cards || '<p>Empty.</p>'}</div>
  </div></div>`;
}

export function helpOverlayHtml() {
  return `<div class="overlay"><div class="overlay-panel help-panel">
    <div class="overlay-head"><h2>☀ How to play Tide Lantern</h2>
    <button class="hud-btn" data-action="close-overlay">✕ Close</button></div>
    <ul>
      <li><b>Goal:</b> climb 3 acts of branching rooms and defeat the Hollow Beacon.</li>
      <li><b>Combat:</b> you have <b>3 Energy</b> ⚡ each turn. Click a card (or press <b>1–9</b>),
        then click a foe if it needs a target. <b>E</b> / Space ends the turn.</li>
      <li><b>Intents:</b> the pill above each foe is exactly what it will do — plan Block around it.
        “Incoming ⚔” totals the damage heading your way.</li>
      <li><b>Statuses:</b> ◎ Exposed takes +50% damage · ☁ Dimmed deals −25% · ☣ Rot ticks down each turn ·
        ▲ Might adds damage to every hit · ⛨ Block absorbs, then resets.</li>
      <li><b>Draft:</b> after fights, add 1 of 3 cards (or skip). Elites and bosses drop relics.
        Rest sites heal or upgrade; shops sell cards, relics, potions and removal.</li>
      <li><b>Combos:</b> Expose → Shatterglass, Might + multi-hits, Rot + stall, draw + 0-cost sparks.</li>
      <li>Your run auto-saves. Seeds make runs shareable; Ashen mode is the hard climb.</li>
    </ul>
  </div></div>`;
}
