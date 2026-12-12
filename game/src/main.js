// main.js — Tide Lantern game flow: title → map → battle/draft/shop/event/rest → boss → beacon.
import { makeSeededRandom, dailySeedText } from './seeded-random.js';
import { CARD_BY_ID, STARTER_DECK, cardCost } from './card-catalog.js';
import { foesForAct, bossForAct, ENEMY_BESTIARY } from './enemy-bestiary.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relic-vault.js';
import { generateActMap } from './run-map-generator.js';
import {
  makeCardInstance, spawnEnemy, resolveCardEffects, resolveEnemyPhase,
  startPlayerTurn, endPlayerTurn, battleIsWon, damageEnemy, drawCards,
} from './combat-engine.js';
import { rollCardDraft, rollRelicChoices, rollPotion, goldReward, potionSlots } from './draft-and-rewards.js';
import { STORY_EVENTS, shopPrices } from './shop-and-events.js';
import { battleHtml, spawnFloater } from './render-battle.js';
import { mapHtml } from './render-map.js';
import {
  titleHtml, rewardHtml, shopHtml, eventHtml, restHtml, endHtml,
  deckOverlayHtml, helpOverlayHtml,
} from './render-screens.js';
import { attachKeyboardControls } from './card-fan-input.js';
import {
  playCardSound, playHitSound, playBlockSound, playCoinSound, playTurnSound,
  playVictorySound, playDefeatSound, setAudioMuted, startAmbientMusic,
} from './audio-synth.js';
import { saveRunToBrowser, loadRunFromBrowser, clearSavedRun, saveSettings, loadSettings } from './save-run.js';
import { setupShotState } from './shots.js';

const root = document.getElementById('game');
const settings = loadSettings();

const app = {
  root,
  run: null, battle: null, screen: 'title',
  reward: null, shop: null, event: null, eventResult: null,
  rng: makeSeededRandom('tide-lantern'),
  ui: { selectedUid: null, potionIndex: null, log: '', busy: false, shake: false, overlay: null, pendingPick: null, toast: '' },
  makeCard: (id, up) => makeCardInstance(id, up),
};

function toast(message) {
  app.ui.toast = message;
  render();
  setTimeout(() => { if (app.ui.toast === message) { app.ui.toast = ''; render(); } }, 2600);
}

function persist() {
  if (!app.run || ['title', 'end'].includes(app.screen)) return;
  saveRunToBrowser({
    run: app.run, battle: app.battle, screen: app.screen,
    reward: app.reward, shop: app.shop,
    eventId: app.event?.id || null, eventResult: app.eventResult,
    rngState: app.rng.state,
  });
}

function render() {
  let html = '';
  if (app.screen === 'title') html = titleHtml({ hasSave: !!loadRunFromBrowser() });
  else if (app.screen === 'map') html = mapHtml(app.run);
  else if (app.screen === 'battle') html = battleHtml(app.run, app.battle, app.ui);
  else if (app.screen === 'reward') html = rewardHtml(app.run, app.reward);
  else if (app.screen === 'shop') html = shopHtml(app.run, app.shop);
  else if (app.screen === 'event') html = eventHtml(app.run, app.event, app.eventResult);
  else if (app.screen === 'rest') html = restHtml(app.run);
  else if (app.screen === 'end') html = endHtml(app.run, app.run.victory);
  if (app.ui.overlay) html += app.ui.overlay;
  if (app.ui.toast) html += `<div class="toast">${app.ui.toast}</div>`;
  root.innerHTML = html;
  app.ui.shake = false;
}
app.render = render;

function newActMap(act) {
  app.run.act = act;
  app.run.map = generateActMap(app.rng, act);
  app.run.currentNodeId = null;
}
app.newActMap = newActMap;

function startRun(seedText, mode, options = {}) {
  const seed = seedText || `run-${Math.floor(Math.random() * 999999)}`;
  app.rng = makeSeededRandom(seed);
  app.run = {
    seedText: seed, mode: mode || 'normal', act: 1, floor: 0,
    hp: 80, maxHp: 80, gold: 99, block: 0, might: 0, thorns: 0,
    dim: 0, exp: 0, rot: 0, powers: {},
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [], potions: ['ward-potion'],
    map: null, currentNodeId: null, killedBy: null, victory: false,
    muted: !!settings.muted, startedAt: Date.now(),
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0 },
  };
  app.battle = null; app.reward = null; app.shop = null; app.event = null;
  app.ui = { ...app.ui, selectedUid: null, potionIndex: null, log: '', overlay: null, busy: false };
  newActMap(1);
  app.screen = 'map';
  if (!options.silent) { persist(); render(); }
}
app.startRun = startRun;

function continueRun() {
  const saved = loadRunFromBrowser();
  if (!saved) return;
  app.run = saved.run;
  app.battle = saved.battle;
  if (app.battle) {
    for (const enemy of app.battle.enemies) {
      enemy.def = ENEMY_BESTIARY.find((f) => f.id === enemy.def.id) || enemy.def;
    }
  }
  app.screen = saved.screen === 'battle' && !app.battle ? 'map' : saved.screen;
  app.reward = saved.reward; app.shop = saved.shop;
  app.event = STORY_EVENTS.find((e) => e.id === saved.eventId) || null;
  app.eventResult = saved.eventResult;
  app.rng = makeSeededRandom(1);
  app.rng.state = saved.rngState;
  render();
}

function gainRelic(id) {
  if (!id || app.run.relics.includes(id)) return;
  app.run.relics.push(id);
  if (id === 'wax-seal') { app.run.maxHp += 8; app.run.hp += 8; }
}

function enterBattle(defs, kind) {
  const run = app.run;
  run.block = 0; run.might = 0; run.thorns = 0; run.dim = 0; run.exp = 0; run.rot = 0; run.powers = {};
  const scale = (run.mode === 'hard' ? 1.16 : 1) * (kind === 'battle' && defs.length >= 3 ? 0.82 : 1);
  const enemies = defs.map((def) => {
    const tuned = run.mode === 'hard'
      ? { ...def, moves: def.moves.map((m) => ['atk', 'multi', 'guardAtk'].includes(m.kind) ? { ...m, n: m.n + 2 } : m) }
      : def;
    return spawnEnemy(tuned, app.rng, scale);
  });
  app.battle = {
    kind, enemies, turn: 0, cardsPlayedThisTurn: 0,
    draw: app.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3,
    maxEnergy: 3 + (run.relics.includes('second-lantern') ? 1 : 0) + (run.relics.includes('beacon-shard') ? 1 : 0),
    firstAttackBonus: run.relics.includes('iron-lens') ? 4 : 0,
  };
  startPlayerTurn(run, app.battle, app.rng);
  if (run.relics.includes('brass-compass')) run.block += 6;
  if (run.relics.includes('tide-crown')) { run.block += 10; run.might += 2; }
  if (run.relics.includes('mirror-shard')) run.might += 1;
  if (run.relics.includes('rot-lantern')) for (const e of enemies) e.rot += 3;
  if (run.relics.includes('glass-heart')) run.hp = Math.min(run.maxHp, run.hp + 2);
  app.ui.selectedUid = null;
  app.ui.log = kind === 'boss' ? `${defs[0].name} — ${defs[0].flavor}`
    : `Read the intents, then spend your Energy. ${defs.map((d) => d.name).join(' · ')}`;
  app.screen = 'battle';
}
app.enterBattle = enterBattle;

function setHand(list) {
  app.battle.hand = list.map(([id, up]) => makeCardInstance(id, up));
}
app.setHand = setHand;

function encounterFor(node) {
  const run = app.run;
  if (node.type === 'boss') return { defs: [bossForAct(run.act)], kind: 'boss' };
  if (node.type === 'elite') {
    const defs = [app.rng.pick(foesForAct(run.act, 'elite'))];
    if (run.act >= 2 && app.rng.chance(0.4)) defs.push(app.rng.pick(foesForAct(run.act, 'normal')));
    return { defs, kind: 'elite' };
  }
  const normals = foesForAct(run.act, 'normal');
  const count = node.row === 0 ? 1 : app.rng.next() < 0.42 ? 1 : app.rng.next() < 0.72 ? 2 : 3;
  return { defs: app.rng.sample(normals, Math.min(count, normals.length)), kind: 'battle' };
}

function enterNode(node) {
  const run = app.run;
  node.visited = true;
  run.currentNodeId = node.id;
  run.floor++;
  if (run.relics.includes('tide-coin') && node.type === 'rest') run.gold += 8;
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    const { defs, kind } = encounterFor(node);
    enterBattle(defs, kind);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'event') {
    app.event = app.rng.pick(STORY_EVENTS);
    app.eventResult = null;
    app.screen = 'event';
  } else if (node.type === 'rest') {
    app.screen = 'rest';
  } else if (node.type === 'treasure') {
    const gold = app.rng.int(35, 60) + (run.relics.includes('hollow-key') ? 40 : 0);
    run.gold += gold;
    app.reward = {
      gold, potion: null, healed: 0, draft: [],
      relicChoices: rollRelicChoices(app.rng, run, run.relics.includes('hollow-key') ? 3 : 2),
      pickedRelic: null, kind: 'treasure', after: 'map',
    };
    app.screen = 'reward';
    playCoinSound();
  }
  persist(); render();
}

function openShop() {
  const run = app.run;
  const prices = shopPrices(app.rng, run.relics.includes('star-map'));
  const draftIds = rollCardDraft(app.rng, run, 'elite');
  const priceFor = (id) => {
    const rarity = CARD_BY_ID[id].rarity;
    return rarity === 'rare' ? prices.cardRare : rarity === 'uncommon' ? prices.cardUncommon : prices.cardCommon;
  };
  const relicId = rollRelicChoices(app.rng, run, 1)[0];
  app.shop = {
    cards: draftIds.map((id) => ({ id, price: priceFor(id), sold: false })),
    relic: relicId ? { id: relicId, price: prices.relic, sold: false } : null,
    potion: { id: rollPotion(app.rng), price: prices.potion, sold: false },
    removePrice: prices.remove, removed: false,
  };
  app.screen = 'shop';
}

function applyEventsToUi(events) {
  for (const ev of events) {
    if (ev.type === 'damage' && ev.side === 'enemy') {
      app.run.stats.damageDealt += ev.amount;
      if (ev.killed) app.run.stats.kills++;
      const idx = app.battle.enemies.indexOf(ev.enemy);
      spawnFloater(root, `enemy-${idx}`, ev.amount > 0 ? `-${ev.amount}` : '⛨', ev.source === 'rot' ? 'rot' : 'damage');
    } else if (ev.type === 'damage' && ev.side === 'player') {
      spawnFloater(root, 'player', ev.amount > 0 ? `-${ev.amount}` : '⛨', 'hurt');
      if (ev.amount >= 8) app.ui.shake = true;
    } else if (ev.type === 'heal') {
      spawnFloater(root, 'player', `♥ +${ev.amount}`, 'heal');
    } else if (ev.type === 'block') {
      spawnFloater(root, 'player', `⛨ +${ev.amount}`, 'block');
    } else if (ev.type === 'buff' || ev.type === 'power') {
      spawnFloater(root, 'player', ev.label, 'buff');
    }
  }
}

function checkDeath() {
  const run = app.run;
  if (run.hp > 0) return false;
  if (run.relics.includes('phoenix-ash') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 20;
    app.ui.log = '🕊 Phoenix Ash flares — you refuse to go out!';
    return false;
  }
  run.victory = false;
  app.screen = 'end';
  clearSavedRun();
  playDefeatSound();
  render();
  return true;
}

function winBattle() {
  const run = app.run;
  const kind = app.battle.kind;
  const gold = goldReward(app.rng, run, kind, run.act);
  run.gold += gold;
  let healed = 0;
  if (run.relics.includes('salt-pouch')) {
    healed = Math.min(run.maxHp - run.hp, 3);
    run.hp += healed;
  }
  let potion = null;
  if (app.rng.chance(kind === 'battle' ? 0.35 : 0.8) && run.potions.length < potionSlots(run)) {
    potion = rollPotion(app.rng);
    run.potions.push(potion);
  }
  const relicCount = kind === 'boss' ? 2 : kind === 'elite' ? (run.relics.includes('storm-bell') ? 2 : 1) : 0;
  app.reward = {
    gold, potion, healed,
    draft: rollCardDraft(app.rng, run, kind),
    relicChoices: relicCount ? rollRelicChoices(app.rng, run, relicCount, kind === 'boss') : [],
    pickedRelic: null, kind,
    after: kind === 'boss' ? (run.act >= 3 ? 'victory' : 'nextAct') : 'map',
  };
  app.battle = null;
  app.screen = 'reward';
  playCoinSound();
  persist(); render();
}

function afterReward() {
  const after = app.reward?.after || 'map';
  app.reward = null;
  if (after === 'victory') {
    app.run.victory = true;
    app.screen = 'end';
    clearSavedRun();
    playVictorySound();
  } else if (after === 'nextAct') {
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + Math.floor(app.run.maxHp * 0.3));
    newActMap(app.run.act + 1);
    app.screen = 'map';
    toast(`Act ${app.run.act} — the tower deepens. Healed 30%.`);
    persist();
  } else {
    app.screen = 'map';
    persist();
  }
  render();
}

function playCardInstance(instance, target) {
  const run = app.run;
  const battle = app.battle;
  if (!battle || app.ui.busy) return;
  const def = CARD_BY_ID[instance.id];
  const cost = cardCost(def, instance.up);
  if (def.type === 'curse' && def.id !== 'barnacle-burden') {
    app.ui.log = `${def.name} is a curse — it clogs your hand until removed at a shop or rest.`;
    render(); return;
  }
  if (cost > battle.energy) {
    app.ui.log = `Not enough Energy for ${def.name} (needs ${cost}, you have ${battle.energy}).`;
    render(); return;
  }
  if (def.target === 'enemy' && !target) {
    const alive = battle.enemies.filter((e) => e.hp > 0);
    if (alive.length > 1) {
      app.ui.selectedUid = instance.uid;
      app.ui.log = `${def.name} — choose a foe.`;
      render(); return;
    }
    target = alive[0];
  }
  battle.energy -= cost;
  battle.hand = battle.hand.filter((c) => c.uid !== instance.uid);
  app.ui.selectedUid = null;
  const events = resolveCardEffects(run, battle, instance, target, app.rng);
  const fxExhaust = def.type === 'power' || (instance.up ? { ...def.fx, ...def.up } : def.fx).exh;
  if (fxExhaust) battle.exhaust.push(instance); else battle.discard.push(instance);
  playCardSound(def.type);
  if (events.some((e) => e.type === 'damage' && e.amount >= 10)) playHitSound(true);
  if (events.some((e) => e.type === 'block')) playBlockSound();
  app.ui.log = `${def.name}${instance.up ? '+' : ''} played.`;
  render();
  applyEventsToUi(events);
  if (checkDeath()) return;
  if (battleIsWon(battle)) { setTimeout(winBattle, 650); app.ui.busy = true; setTimeout(() => { app.ui.busy = false; }, 700); }
  persist();
}

function usePotion(index, target) {
  const run = app.run;
  const id = run.potions[index];
  if (!id) return;
  const potion = POTION_BY_ID[id];
  if (!app.battle && id !== 'mend-potion') { toast('Potions are for battle (except Mend).'); return; }
  if (potion.fx.target === 'enemy' && !target) {
    const alive = app.battle.enemies.filter((e) => e.hp > 0);
    if (alive.length > 1) {
      app.ui.potionIndex = index;
      app.ui.log = `${potion.name} — choose a foe.`;
      render(); return;
    }
    target = alive[0];
  }
  run.potions.splice(index, 1);
  app.ui.potionIndex = null;
  const mult = run.relics.includes('oil-flask') ? 1.5 : 1;
  const events = [];
  if (potion.fx.d) damageEnemy(app.battle, target, Math.round(potion.fx.d * mult), events, 'potion');
  if (potion.fx.rot) target.rot += Math.round(potion.fx.rot * mult);
  if (potion.fx.b) run.block += Math.round(potion.fx.b * mult);
  if (potion.fx.en) app.battle.energy += potion.fx.en;
  if (potion.fx.dr) drawCards(app.battle, app.rng, potion.fx.dr, events);
  if (potion.fx.heal) run.hp = Math.min(run.maxHp, run.hp + Math.round(potion.fx.heal * mult));
  app.ui.log = `${potion.name} used.`;
  playCardSound('skill');
  render();
  applyEventsToUi(events);
  if (app.battle && battleIsWon(app.battle)) setTimeout(winBattle, 650);
  persist();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endTurn() {
  if (app.screen !== 'battle' || app.ui.busy) return;
  app.ui.busy = true;
  app.ui.selectedUid = null;
  const run = app.run;
  const battle = app.battle;
  let events = endPlayerTurn(run, battle);
  app.ui.log = 'Enemy turn — intents resolve…';
  render(); applyEventsToUi(events);
  if (checkDeath()) { app.ui.busy = false; return; }
  if (battleIsWon(battle)) { app.ui.busy = false; winBattle(); return; }
  await wait(620);
  events = resolveEnemyPhase(run, battle, app.rng);
  const attacker = battle.enemies.find((e) => e.hp > 0);
  if (run.hp <= 0 && attacker) run.killedBy = attacker.name;
  render(); applyEventsToUi(events);
  if (events.some((e) => e.type === 'damage' && e.side === 'player' && e.amount > 0)) playHitSound();
  if (checkDeath()) { app.ui.busy = false; return; }
  if (battleIsWon(battle)) { app.ui.busy = false; winBattle(); return; }
  await wait(620);
  events = startPlayerTurn(run, battle, app.rng);
  app.ui.log = `Turn ${battle.turn} — ${battle.energy} Energy, fresh hand.`;
  app.ui.busy = false;
  playTurnSound();
  render(); applyEventsToUi(events);
  if (checkDeath()) return;
  persist();
}

function openDeckOverlay(title, instances, action) {
  app.ui.overlay = deckOverlayHtml(app.run, title, instances, action);
  render();
}

function applyEventFx(fx) {
  const run = app.run;
  const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.lose) { run.hp = Math.max(1, run.hp - fx.lose); notes.push(`lost ${fx.lose} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.curse) { run.deck.push(makeCardInstance(fx.curse)); notes.push(`gained curse ${CARD_BY_ID[fx.curse].name}`); }
  if (fx.relic) {
    const id = rollRelicChoices(app.rng, run, 1)[0];
    if (id) { gainRelic(id); notes.push(`gained relic ${RELIC_BY_ID[id].name}`); }
  }
  if (fx.potion) {
    for (let i = 0; i < fx.potion && run.potions.length < potionSlots(run); i++) {
      const id = rollPotion(app.rng);
      run.potions.push(id);
      notes.push(`gained ${POTION_BY_ID[id].name}`);
    }
  }
  if (fx.rareCard) {
    const id = rollCardDraft(app.rng, run, 'boss').find((c) => CARD_BY_ID[c].rarity === 'rare') || rollCardDraft(app.rng, run, 'elite')[0];
    run.deck.push(makeCardInstance(id));
    notes.push(`added ${CARD_BY_ID[id].name} to your deck`);
  }
  if (fx.duplicateRandom) {
    const source = app.rng.pick(run.deck.filter((c) => CARD_BY_ID[c.id].type !== 'curse'));
    run.deck.push(makeCardInstance(source.id, source.up));
    notes.push(`duplicated ${CARD_BY_ID[source.id].name}`);
  }
  if (fx.upgradeRandom) {
    for (let i = 0; i < fx.upgradeRandom; i++) {
      const candidates = run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].type !== 'curse');
      if (!candidates.length) break;
      const pick = app.rng.pick(candidates);
      pick.up = true;
      notes.push(`upgraded ${CARD_BY_ID[pick.id].name}+`);
    }
  }
  return notes;
}

function handleAction(action, el) {
  const run = app.run;
  switch (action) {
    case 'new-run': clearSavedRun(); startRun(null, el.dataset.mode); startAmbientMusic(); break;
    case 'daily': clearSavedRun(); startRun(dailySeedText(), 'normal'); startAmbientMusic(); break;
    case 'seeded': {
      const value = document.getElementById('seed-input')?.value.trim();
      clearSavedRun(); startRun(value || null, 'normal'); startAmbientMusic(); break;
    }
    case 'continue': continueRun(); startAmbientMusic(); break;
    case 'to-title': app.screen = 'title'; render(); break;
    case 'help': app.ui.overlay = helpOverlayHtml(); render(); break;
    case 'close-overlay': app.ui.overlay = null; app.ui.pendingPick = null; render(); break;
    case 'mute': {
      const muted = !(run ? run.muted : settings.muted);
      settings.muted = muted; saveSettings(settings); setAudioMuted(muted);
      if (run) run.muted = muted;
      if (!muted) startAmbientMusic();
      render(); break;
    }
    case 'deck': openDeckOverlay('Your deck', run.deck, null); break;
    case 'pile': {
      const pile = el.dataset.pile;
      openDeckOverlay(`${pile[0].toUpperCase()}${pile.slice(1)} pile`, app.battle[pile], null);
      break;
    }
    case 'node': {
      const node = run.map.nodes.find((n) => n.id === el.dataset.id);
      if (node) enterNode(node);
      break;
    }
    case 'enemy': {
      const enemy = app.battle.enemies[Number(el.dataset.index)];
      if (app.ui.potionIndex !== null) usePotion(app.ui.potionIndex, enemy);
      else if (app.ui.selectedUid) {
        const instance = app.battle.hand.find((c) => c.uid === app.ui.selectedUid);
        if (instance) playCardInstance(instance, enemy);
      }
      break;
    }
    case 'end-turn': endTurn(); break;
    case 'potion': usePotion(Number(el.dataset.index)); break;
    case 'draft': {
      run.deck.push(makeCardInstance(el.dataset.id));
      toast(`${CARD_BY_ID[el.dataset.id].name} added to your deck (${run.deck.length}).`);
      afterReward(); break;
    }
    case 'skip-draft': afterReward(); break;
    case 'pick-relic': {
      if (app.reward.pickedRelic) { toast('Relic already chosen.'); break; }
      app.reward.pickedRelic = el.dataset.id;
      gainRelic(el.dataset.id);
      playCoinSound();
      if (!app.reward.draft.length) afterReward(); else { persist(); render(); }
      break;
    }
    case 'buy-card': {
      const item = app.shop.cards[Number(el.dataset.index)];
      if (item.sold) break;
      if (run.gold < item.price) { toast('Not enough gold.'); break; }
      run.gold -= item.price; item.sold = true;
      run.deck.push(makeCardInstance(item.id));
      playCoinSound(); persist(); render(); break;
    }
    case 'buy-relic': {
      const item = app.shop.relic;
      if (!item || item.sold) break;
      if (run.gold < item.price) { toast('Not enough gold.'); break; }
      run.gold -= item.price; item.sold = true;
      gainRelic(item.id); playCoinSound(); persist(); render(); break;
    }
    case 'buy-potion': {
      const item = app.shop.potion;
      if (!item || item.sold) break;
      if (run.gold < item.price) { toast('Not enough gold.'); break; }
      if (run.potions.length >= potionSlots(run)) { toast('Potion belt is full.'); break; }
      run.gold -= item.price; item.sold = true;
      run.potions.push(item.id); playCoinSound(); persist(); render(); break;
    }
    case 'buy-remove': {
      if (app.shop.removed) break;
      if (run.gold < app.shop.removePrice) { toast('Not enough gold.'); break; }
      app.ui.pendingPick = 'shop-remove';
      openDeckOverlay('Remove which card?', run.deck, 'pick-card');
      break;
    }
    case 'leave': app.screen = 'map'; app.event = null; app.eventResult = null; persist(); render(); break;
    case 'event-choice': {
      const choice = app.event.choices[Number(el.dataset.index)];
      if (choice.fx.gold < 0 && run.gold < -choice.fx.gold) { toast('Not enough gold for that.'); break; }
      const notes = applyEventFx(choice.fx);
      if (choice.fx.removeCard || choice.fx.upgradeChoice) {
        app.ui.pendingPick = choice.fx.removeCard ? 'event-remove' : 'event-upgrade';
        app.eventResult = notes.length ? `Done: ${notes.join(', ')}.` : 'Choose a card.';
        openDeckOverlay(choice.fx.removeCard ? 'Remove which card?' : 'Upgrade which card?',
          choice.fx.upgradeChoice ? run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].type !== 'curse') : run.deck,
          'pick-card');
      } else {
        app.eventResult = notes.length ? `Done: ${notes.join(', ')}.` : 'You climb on, unchanged.';
      }
      persist(); render(); break;
    }
    case 'rest-heal': {
      const heal = Math.floor(run.maxHp * (run.mode === 'hard' ? 0.22 : 0.3));
      run.hp = Math.min(run.maxHp, run.hp + heal);
      app.screen = 'map'; toast(`Rested — healed ${heal} HP.`); persist(); render(); break;
    }
    case 'rest-upgrade':
      app.ui.pendingPick = 'rest-upgrade';
      openDeckOverlay('Upgrade which card?', run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].type !== 'curse'), 'pick-card');
      break;
    case 'rest-remove':
      app.ui.pendingPick = 'rest-remove';
      openDeckOverlay('Remove which card?', run.deck, 'pick-card');
      break;
    case 'pick-card': {
      const uid = Number(el.dataset.uid);
      const instance = run.deck.find((c) => c.uid === uid);
      const pending = app.ui.pendingPick;
      app.ui.pendingPick = null;
      app.ui.overlay = null;
      if (!instance) { render(); break; }
      if (pending?.endsWith('upgrade')) {
        instance.up = true;
        toast(`${CARD_BY_ID[instance.id].name}+ forged.`);
      } else if (pending?.endsWith('remove')) {
        run.deck = run.deck.filter((c) => c.uid !== uid);
        if (pending === 'shop-remove') {
          run.gold -= app.shop.removePrice;
          app.shop.removed = true;
        }
        toast(`${CARD_BY_ID[instance.id].name} removed from your deck.`);
      }
      if (pending?.startsWith('rest-')) app.screen = 'map';
      if (pending?.startsWith('event-')) app.eventResult = 'Done. The tower lets you pass.';
      persist(); render(); break;
    }
    default: break;
  }
}

root.addEventListener('click', (event) => {
  const actionEl = event.target.closest('[data-action]');
  if (actionEl && !actionEl.disabled) {
    handleAction(actionEl.dataset.action, actionEl);
    return;
  }
  const cardEl = event.target.closest('.card[data-card-uid]');
  if (cardEl && app.screen === 'battle' && cardEl.dataset.cardUid) {
    const instance = app.battle.hand.find((c) => c.uid === Number(cardEl.dataset.cardUid));
    if (instance) {
      if (app.ui.selectedUid === instance.uid) { app.ui.selectedUid = null; render(); }
      else playCardInstance(instance);
    }
  }
});

attachKeyboardControls({
  playHandIndex: (index) => {
    if (app.screen !== 'battle' || !app.battle.hand[index]) return;
    playCardInstance(app.battle.hand[index]);
  },
  endTurn: () => endTurn(),
  cancel: () => {
    app.ui.selectedUid = null;
    app.ui.potionIndex = null;
    app.ui.overlay = null;
    render();
  },
  toggleDeck: () => { if (app.run && app.screen !== 'title') openDeckOverlay('Your deck', app.run.deck, null); },
});

setAudioMuted(!!settings.muted);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  setupShotState(app, shot);
} else if (params.get('seed')) {
  startRun(params.get('seed'), params.get('mode') || 'normal');
} else {
  render();
}
window.__tideLantern = app;
