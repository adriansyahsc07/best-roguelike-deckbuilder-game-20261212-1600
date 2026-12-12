// combat-engine.js — pure-ish battle rules: damage, block, statuses, card effects, enemy turns.
// The renderer animates the event list these functions return; rules never touch the DOM.
import { CARD_BY_ID, cardEffects } from './card-catalog.js';
import { planEnemyIntent } from './intent-planner.js';

let uidCounter = 1;
export function makeCardInstance(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export function spawnEnemy(def, rng, scale = 1) {
  const hp = Math.round(def.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    def, name: def.name, hp, maxHp: hp, block: 0,
    might: 0, exp: 0, dim: 0, rot: 0, intent: null, lastMove: null,
  };
}

export function damageEnemy(battle, enemy, raw, events, source = 'card') {
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (enemy.exp > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  events.push({ type: 'damage', side: 'enemy', enemy, amount: dealt, blocked, source, killed: enemy.hp <= 0 });
  return dealt;
}

export function damagePlayer(run, battle, raw, events, source = 'enemy') {
  let amount = raw;
  if (run.exp > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(run.block, amount);
  run.block -= blocked;
  const dealt = amount - blocked;
  run.hp = Math.max(0, run.hp - dealt);
  events.push({ type: 'damage', side: 'player', amount: dealt, blocked, source });
  return dealt;
}

function healPlayer(run, amount, events) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (healed > 0) events.push({ type: 'heal', side: 'player', amount: healed });
}

export function drawCards(battle, rng, count, events) {
  for (let i = 0; i < count; i++) {
    if (battle.hand.length >= 10) break;
    if (!battle.draw.length) {
      if (!battle.discard.length) break;
      battle.draw = rng.shuffle(battle.discard);
      battle.discard = [];
      events.push({ type: 'shuffle' });
    }
    battle.hand.push(battle.draw.pop());
  }
}

// Resolve one played card. Returns events for animation; caller moves the card to discard/exhaust.
export function resolveCardEffects(run, battle, instance, target, rng) {
  const def = CARD_BY_ID[instance.id];
  const fx = cardEffects(def, instance.up);
  const events = [];
  const alive = battle.enemies.filter((e) => e.hp > 0);
  const mightBonus = run.might + (run.relics.includes('leviathan-tooth') && def.type === 'attack' ? 2 : 0)
    + (battle.firstAttackBonus && def.type === 'attack' ? battle.firstAttackBonus : 0);
  if (def.type === 'attack') battle.firstAttackBonus = 0;

  const hitOne = (enemy, base) => {
    let dmg = base + mightBonus;
    if (fx.bonusExp && enemy.exp > 0) dmg += fx.bonusExp;
    if (run.dim > 0) dmg = Math.floor(dmg * 0.75); // Dimmed: your attacks deal -25%
    damageEnemy(battle, enemy, dmg, events);
  };
  if (fx.d) {
    let hits = fx.h || 1;
    if (fx.hitsPlayed) hits += battle.cardsPlayedThisTurn;
    for (let i = 0; i < hits; i++) {
      const pool = battle.enemies.filter((e) => e.hp > 0);
      if (!pool.length) break;
      const victim = def.target === 'random' ? rng.pick(pool) : (target && target.hp > 0 ? target : pool[0]);
      hitOne(victim, fx.d);
    }
  }
  if (fx.aoe) for (const e of alive) hitOne(e, fx.aoe);
  const applyTo = (enemy) => {
    if (fx.exp) enemy.exp += fx.exp;
    if (fx.dim) enemy.dim += fx.dim;
    if (fx.rot) enemy.rot += fx.rot;
  };
  if (target && (fx.exp || fx.dim || fx.rot)) applyTo(target);
  for (const e of alive) {
    if (fx.expAll) e.exp += fx.expAll;
    if (fx.dimAll) e.dim += fx.dimAll;
    if (fx.rotAll) e.rot += fx.rotAll;
  }
  if (fx.b) { run.block += fx.b; events.push({ type: 'block', side: 'player', amount: fx.b }); }
  if (fx.bPerEnemy) { const b = fx.bPerEnemy * alive.length; run.block += b; events.push({ type: 'block', side: 'player', amount: b }); }
  if (fx.might) { run.might += fx.might; events.push({ type: 'buff', label: `+${fx.might} Might` }); }
  if (fx.thorns) { run.thorns += fx.thorns; events.push({ type: 'buff', label: `+${fx.thorns} Thorns` }); }
  if (fx.pw) { run.powers[fx.pw] = (run.powers[fx.pw] || 0) + fx.pwN; events.push({ type: 'power', label: def.name }); }
  if (fx.cleanse) { run.dim = 0; run.exp = 0; run.rot = 0; events.push({ type: 'buff', label: 'Cleansed' }); }
  if (fx.lose) { run.hp = Math.max(1, run.hp - fx.lose); events.push({ type: 'damage', side: 'player', amount: fx.lose, blocked: 0, source: 'self' }); }
  if (fx.heal) healPlayer(run, fx.heal, events);
  if (fx.en) { battle.energy += fx.en; events.push({ type: 'energy', amount: fx.en }); }
  if (fx.dr) drawCards(battle, rng, fx.dr, events);
  battle.cardsPlayedThisTurn++;
  run.stats.cardsPlayed++;
  return events;
}

// Enemy phase: rot ticks, then each living foe performs its telegraphed intent.
export function resolveEnemyPhase(run, battle, rng) {
  const events = [];
  for (const enemy of battle.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.rot > 0) {
      damageEnemy(battle, enemy, enemy.rot, events, 'rot');
      enemy.rot = Math.max(0, enemy.rot - 1);
      if (enemy.hp <= 0) continue;
    }
    const it = enemy.intent;
    if (!it) continue;
    events.push({ type: 'enemyAct', enemy, kind: it.kind });
    if (it.kind === 'block' || it.kind === 'guardAtk') enemy.block += it.n;
    if (it.kind === 'buff') enemy.might += it.n;
    if (it.kind === 'dim') run.dim += it.n;
    if (it.kind === 'exp') run.exp += it.n;
    if (it.kind === 'rot') run.rot += it.n;
    if (['atk', 'multi', 'guardAtk'].includes(it.kind)) {
      let per = it.n + enemy.might;
      if (enemy.dim > 0) per = Math.floor(per * 0.75);
      if (run.dim > 0 && false) per = per; // your Dimmed affects your attacks, not theirs
      for (let i = 0; i < (it.hits || 1); i++) {
        if (run.hp <= 0) break;
        damagePlayer(run, battle, per, events);
        if (run.thorns > 0 && enemy.hp > 0) damageEnemy(battle, enemy, run.thorns, events, 'thorns');
      }
    }
    if (enemy.exp > 0) enemy.exp--;
    if (enemy.dim > 0) enemy.dim--;
  }
  return events;
}

export function startPlayerTurn(run, battle, rng) {
  const events = [];
  battle.turn++;
  battle.cardsPlayedThisTurn = 0;
  const keepBlock = run.relics.includes('anchor-charm') ? Math.min(8, run.block) : 0;
  run.block = keepBlock;
  if (run.powers.plated) run.block += run.powers.plated;
  if (run.powers.heart) healPlayer(run, run.powers.heart, events);
  battle.energy = battle.maxEnergy + (run.powers.eternal || 0);
  if (battle.turn === 1 && run.relics.includes('ember-jar')) battle.energy += 1;
  const drawCount = 5 + (run.powers.reader || 0)
    + (run.relics.includes('eternal-oil') ? 1 : 0)
    - (run.relics.includes('beacon-shard') ? 1 : 0)
    + (battle.turn === 1 && run.relics.includes('spare-wick') ? 1 : 0);
  drawCards(battle, rng, Math.max(3, drawCount), events);
  if (run.rot > 0) {
    run.hp = Math.max(0, run.hp - run.rot);
    events.push({ type: 'damage', side: 'player', amount: run.rot, blocked: 0, source: 'rot' });
    run.rot = Math.max(0, run.rot - 1);
  }
  for (const enemy of battle.enemies) if (enemy.hp > 0) planEnemyIntent(enemy, rng, battle.turn);
  return events;
}

export function endPlayerTurn(run, battle) {
  const events = [];
  if (run.powers.storm) {
    for (const e of battle.enemies) if (e.hp > 0) damageEnemy(battle, e, run.powers.storm, events, 'storm');
  }
  for (const instance of battle.hand) {
    const fx = cardEffects(CARD_BY_ID[instance.id], instance.up);
    if (fx.endLose) {
      run.hp = Math.max(0, run.hp - fx.endLose);
      events.push({ type: 'damage', side: 'player', amount: fx.endLose, blocked: 0, source: 'curse' });
    }
  }
  battle.discard.push(...battle.hand);
  battle.hand = [];
  if (run.exp > 0) run.exp--;
  if (run.dim > 0) run.dim--;
  return events;
}

export function battleIsWon(battle) {
  return battle.enemies.every((e) => e.hp <= 0);
}
