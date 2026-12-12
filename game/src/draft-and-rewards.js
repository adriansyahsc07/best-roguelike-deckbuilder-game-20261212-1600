// draft-and-rewards.js — card drafts, gold, relic and potion rewards after a won fight.
import { DRAFTABLE_CARDS } from './card-catalog.js';
import { RELIC_VAULT, POTION_SHELF } from './relic-vault.js';

export function rollCardDraft(rng, run, kind) {
  const choices = run.relics.includes('fishing-hook') ? 4 : 3;
  const rareChance = kind === 'boss' ? 0.55 : kind === 'elite' ? 0.28 : 0.07;
  const uncommonChance = kind === 'battle' ? 0.34 : 0.5;
  const picked = [];
  let guard = 0;
  while (picked.length < choices && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const pool = DRAFTABLE_CARDS.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (pool.length) picked.push(rng.pick(pool).id);
  }
  return picked;
}

export function rollRelicChoices(rng, run, count = 1, bossPool = false) {
  const pool = RELIC_VAULT.filter((r) =>
    !run.relics.includes(r.id) && (bossPool ? r.rarity === 'boss' || r.rarity === 'rare' : r.rarity !== 'boss'));
  return rng.sample(pool, Math.min(count, pool.length)).map((r) => r.id);
}

export function rollPotion(rng) {
  return rng.pick(POTION_SHELF).id;
}

export function goldReward(rng, run, kind, act) {
  const base = kind === 'boss' ? rng.int(90, 120) : kind === 'elite' ? rng.int(45, 65) : rng.int(16, 30);
  const scaled = base + (act - 1) * 8;
  return Math.round(scaled * (run.relics.includes('gull-feather') ? 1.25 : 1));
}

export function potionSlots(run) {
  return 3 + (run.relics.includes('deep-pockets') ? 2 : 0);
}
