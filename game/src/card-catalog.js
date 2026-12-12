// card-catalog.js — all 60 Tide Lantern cards: attacks, skills, powers and curses, with upgrades.
// Effect keys: d damage/hit, h hits, aoe all-enemy damage, b block, dr draw, en energy,
// exp Exposed (takes +50%), dim Dimmed (deals -25%), rot Rot (poison), might +damage, heal.
const card = (id, name, cost, type, rarity, glyph, hue, target, fx, up, flavor) =>
  ({ id, name, cost, type, rarity, glyph, hue, target, fx, up: up || {}, flavor });

export const CARD_CATALOG = [
  // --- starter deck (4) ---
  card('lantern-jab', 'Lantern Jab', 1, 'attack', 'starter', '✦', 38, 'enemy', { d: 7 }, { d: 10 }, 'A keeper’s first lesson.'),
  card('tide-guard', 'Tide Guard', 1, 'skill', 'starter', '⛨', 205, 'self', { b: 6 }, { b: 9 }, 'Hold the light steady.'),
  card('wick-trim', 'Wick Trim', 0, 'skill', 'starter', '✂', 45, 'self', { dr: 1 }, { dr: 2 }, 'Shorter wick, brighter plans.'),
  card('ember-toss', 'Ember Toss', 1, 'attack', 'starter', '♨', 18, 'enemy', { d: 4, exp: 1 }, { d: 6, exp: 2 }, 'Mark them for the flame.'),
  // --- common (20) ---
  card('spark-dart', 'Spark Dart', 0, 'attack', 'common', '➶', 42, 'enemy', { d: 4 }, { d: 7 }, 'Fast as a struck match.'),
  card('brine-slash', 'Brine Slash', 1, 'attack', 'common', '⚔', 190, 'enemy', { d: 8 }, { d: 11 }, 'Salt in every cut.'),
  card('double-flare', 'Double Flare', 1, 'attack', 'common', '✷', 28, 'enemy', { d: 4, h: 2 }, { d: 5, h: 2 }, 'One for each eye.'),
  card('cinder-sweep', 'Cinder Sweep', 1, 'attack', 'common', '≋', 12, 'all', { aoe: 5 }, { aoe: 8 }, 'Sweep the whole deck.'),
  card('salt-shield', 'Salt Shield', 1, 'skill', 'common', '⬡', 200, 'self', { b: 8 }, { b: 11 }, 'Crusted, stubborn, safe.'),
  card('quick-mend', 'Quick Mend', 1, 'skill', 'common', '✚', 140, 'self', { heal: 4, exh: 1 }, { heal: 7 }, 'Stitch now, swim later.'),
  card('oil-slick', 'Oil Slick', 1, 'skill', 'common', '◍', 260, 'enemy', { dim: 2 }, { dim: 3 }, 'Their footing betrays them.'),
  card('glare', 'Glare', 0, 'skill', 'common', '☀', 50, 'enemy', { exp: 2, exh: 1 }, { exp: 3, exh: 0 }, 'Look at the light.'),
  card('stoke', 'Stoke', 1, 'skill', 'common', '♻', 24, 'self', { en: 1, dr: 1, exh: 1 }, { en: 1, dr: 2, exh: 1 }, 'Feed the flame.'),
  card('hook-line', 'Hook & Line', 1, 'attack', 'common', '⚓', 175, 'enemy', { d: 7, dr: 1 }, { d: 10, dr: 1 }, 'Reel in an idea.'),
  card('reef-ward', 'Reef Ward', 2, 'skill', 'common', '♜', 215, 'self', { b: 14 }, { b: 18 }, 'The reef does not move.'),
  card('lantern-swing', 'Lantern Swing', 2, 'attack', 'common', '☄', 35, 'enemy', { d: 13 }, { d: 17 }, 'A wide, burning arc.'),
  card('rot-vial', 'Rot Vial', 1, 'skill', 'common', '☣', 110, 'enemy', { rot: 4 }, { rot: 6 }, 'Bottled low tide.'),
  card('second-wind', 'Second Wind', 0, 'skill', 'common', '༄', 160, 'self', { b: 4, exh: 1 }, { b: 7, exh: 1 }, 'Breathe. Again.'),
  card('kindle-might', 'Kindle Might', 1, 'power', 'common', '♞', 8, 'self', { might: 2 }, { might: 3 }, 'The flame learns your name.'),
  card('foam-step', 'Foam Step', 1, 'skill', 'common', '≈', 185, 'self', { b: 6, en: 1 }, { b: 9, en: 1 }, 'Never where they strike.'),
  card('gull-strike', 'Gull Strike', 1, 'attack', 'common', '🕊', 55, 'enemy', { d: 6, bonusExp: 6 }, { d: 8, bonusExp: 8 }, 'It aims for the exposed eye.'),
  card('anchor-drop', 'Anchor Drop', 2, 'attack', 'common', '⚓', 230, 'enemy', { d: 10, dim: 1 }, { d: 14, dim: 2 }, 'Gravity, delivered.'),
  card('mirror-tide', 'Mirror Tide', 1, 'skill', 'common', '◐', 195, 'self', { bPerEnemy: 4 }, { bPerEnemy: 6 }, 'Every foe lends a wall.'),
  card('scavenge', 'Scavenge', 1, 'skill', 'common', '♺', 90, 'self', { dr: 2, exh: 1 }, { dr: 3, exh: 1 }, 'The wreck provides.'),
  // --- uncommon (20) ---
  card('flare-lance', 'Flare Lance', 2, 'attack', 'uncommon', '♆', 20, 'enemy', { d: 16, exp: 1 }, { d: 22, exp: 1 }, 'A spear of noon.'),
  card('triple-spark', 'Triple Spark', 1, 'attack', 'uncommon', '⁂', 44, 'enemy', { d: 3, h: 3 }, { d: 4, h: 3 }, 'Three small arguments.'),
  card('storm-lantern', 'Storm Lantern', 2, 'power', 'uncommon', '⛈', 250, 'self', { pw: 'storm', pwN: 3 }, { pw: 'storm', pwN: 5 }, 'It crackles on its own now.'),
  card('iron-wick', 'Iron Wick', 1, 'power', 'uncommon', '♜', 220, 'self', { pw: 'plated', pwN: 3 }, { pw: 'plated', pwN: 4 }, 'Armor that relights itself.'),
  card('deep-breath', 'Deep Breath', 1, 'skill', 'uncommon', '◎', 170, 'self', { dr: 3 }, { dr: 3, cost: 0 }, 'The whole sea, inhaled.'),
  card('blood-oil', 'Blood Oil', 0, 'skill', 'uncommon', '🩸', 350, 'self', { lose: 3, en: 2, dr: 1 }, { lose: 2, en: 2, dr: 2 }, 'It burns so well.'),
  card('rot-bloom', 'Rot Bloom', 2, 'skill', 'uncommon', '❀', 120, 'all', { rotAll: 5 }, { rotAll: 7 }, 'A garden of low tide.'),
  card('shatter-glass', 'Shatterglass', 1, 'attack', 'uncommon', '✧', 280, 'enemy', { d: 9, bonusExp: 9 }, { d: 12, bonusExp: 12 }, 'The lens breaks beautifully.'),
  card('wardens-oath', 'Warden’s Oath', 2, 'skill', 'uncommon', '♟', 40, 'self', { b: 10, might: 1 }, { b: 14, might: 2 }, 'Sworn before the deep.'),
  card('undertow', 'Undertow', 1, 'attack', 'uncommon', '↯', 205, 'enemy', { d: 8, dim: 2 }, { d: 11, dim: 3 }, 'The sea pulls back.'),
  card('beacon-pulse', 'Beacon Pulse', 2, 'attack', 'uncommon', '◉', 48, 'all', { aoe: 9, expAll: 1 }, { aoe: 12, expAll: 2 }, 'Everyone looks up.'),
  card('glass-dagger', 'Glass Dagger', 0, 'attack', 'uncommon', '🗡', 300, 'enemy', { d: 7, exh: 1 }, { d: 10, exh: 1 }, 'One perfect use.'),
  card('tide-reader', 'Tide Reader', 1, 'power', 'uncommon', '☰', 185, 'self', { pw: 'reader', pwN: 1 }, { pw: 'reader', pwN: 1, cost: 0 }, 'You read the water now.'),
  card('ember-armor', 'Ember Armor', 1, 'skill', 'uncommon', '♨', 16, 'self', { b: 7, thorns: 3 }, { b: 10, thorns: 5 }, 'Touch and regret.'),
  card('siphon-flame', 'Siphon Flame', 1, 'attack', 'uncommon', '♡', 330, 'enemy', { d: 7, heal: 3 }, { d: 10, heal: 5 }, 'Warmth, stolen back.'),
  card('cleanse', 'Salt Cleanse', 1, 'skill', 'uncommon', '✦', 150, 'self', { cleanse: 1, heal: 3, exh: 1 }, { cleanse: 1, heal: 6, exh: 1 }, 'Wash the curses off.'),
  card('riptide-combo', 'Riptide Combo', 1, 'attack', 'uncommon', '≋', 195, 'enemy', { d: 4, hitsPlayed: 1 }, { d: 6, hitsPlayed: 1 }, 'Every card feeds the current.'),
  card('fog-veil', 'Fog Veil', 1, 'skill', 'uncommon', '☁', 240, 'all', { dimAll: 2, b: 5 }, { dimAll: 3, b: 8 }, 'They swing at weather.'),
  card('molten-core', 'Molten Core', 2, 'power', 'uncommon', '⬢', 14, 'self', { might: 3 }, { might: 4, cost: 1 }, 'A heart of furnace glass.'),
  card('last-light', 'Last Light', 3, 'attack', 'uncommon', '☀', 46, 'enemy', { d: 24, exh: 1 }, { d: 32, exh: 1 }, 'Spend it all at once.'),
  // --- rare (12) ---
  card('supernova-wick', 'Supernova Wick', 3, 'attack', 'rare', '✹', 30, 'all', { aoe: 18 }, { aoe: 24 }, 'The tower blinks.'),
  card('eternal-flame', 'Eternal Flame', 2, 'power', 'rare', '♾', 36, 'self', { pw: 'eternal', pwN: 1 }, { pw: 'eternal', pwN: 1, cost: 1 }, 'It will not go out.'),
  card('leviathan-bite', 'Leviathan Bite', 2, 'attack', 'rare', '♆', 200, 'enemy', { d: 20, heal: 6 }, { d: 27, heal: 9 }, 'Borrowed jaws.'),
  card('phoenix-rite', 'Phoenix Rite', 2, 'skill', 'rare', '🕊', 24, 'self', { heal: 12, dr: 2, exh: 1 }, { heal: 18, dr: 2, exh: 1 }, 'Ash is just a draft.'),
  card('mirror-storm', 'Mirror Storm', 2, 'attack', 'rare', '✷', 270, 'enemy', { d: 6, h: 4 }, { d: 8, h: 4 }, 'Every reflection strikes.'),
  card('abyssal-rot', 'Abyssal Rot', 2, 'skill', 'rare', '☠', 130, 'enemy', { rot: 14 }, { rot: 20 }, 'The deep keeps eating.'),
  card('aegis-of-dawn', 'Aegis of Dawn', 2, 'skill', 'rare', '⛨', 52, 'self', { b: 22 }, { b: 30 }, 'Morning, held like a shield.'),
  card('time-tide', 'Time Tide', 1, 'skill', 'rare', '⌛', 290, 'self', { en: 2, dr: 2, exh: 1 }, { en: 3, dr: 2, exh: 1 }, 'An extra hour, borrowed.'),
  card('starfall', 'Starfall', 3, 'attack', 'rare', '★', 255, 'random', { d: 10, h: 3 }, { d: 13, h: 3 }, 'The sky takes sides.'),
  card('wardens-heart', 'Warden’s Heart', 1, 'power', 'rare', '♥', 345, 'self', { pw: 'heart', pwN: 2, might: 1 }, { pw: 'heart', pwN: 3, might: 2 }, 'It beats against the dark.'),
  card('eclipse', 'Eclipse', 2, 'skill', 'rare', '●', 265, 'all', { dimAll: 3, expAll: 3 }, { dimAll: 4, expAll: 4 }, 'Day, cancelled.'),
  card('final-beacon', 'Final Beacon', 4, 'attack', 'rare', '☀', 44, 'enemy', { d: 40, exh: 1 }, { d: 55, exh: 1, cost: 3 }, 'One light to end the climb.'),
  // --- curses (4) — clog the hand until removed ---
  card('soggy-page', 'Soggy Page', 9, 'curse', 'curse', '▤', 220, 'self', { unplayable: 1 }, {}, 'Unreadable. Unforgettable.'),
  card('barnacle-burden', 'Barnacle Burden', 1, 'curse', 'curse', '⬟', 160, 'self', { lose: 2, exh: 1 }, {}, 'Pay 1⚡ and 2 HP to scrape it off.'),
  card('drowned-name', 'Drowned Name', 9, 'curse', 'curse', '☠', 240, 'self', { unplayable: 1, endLose: 1 }, {}, 'It whispers at turn’s end.'),
  card('rusted-anchor', 'Rusted Anchor', 9, 'curse', 'curse', '⚓', 20, 'self', { unplayable: 1 }, {}, 'It only ever holds you back.'),
];

export const CARD_BY_ID = Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]));
export const DRAFTABLE_CARDS = CARD_CATALOG.filter((c) => ['common', 'uncommon', 'rare'].includes(c.rarity));
export const STARTER_DECK = ['lantern-jab', 'lantern-jab', 'lantern-jab', 'lantern-jab', 'tide-guard', 'tide-guard', 'tide-guard', 'tide-guard', 'ember-toss', 'wick-trim'];

export function cardEffects(def, upgraded) {
  return upgraded ? { ...def.fx, ...def.up } : { ...def.fx };
}
export function cardCost(def, upgraded) {
  const fx = cardEffects(def, upgraded);
  return fx.cost !== undefined ? fx.cost : def.cost;
}
export function describeCard(def, upgraded) {
  const fx = cardEffects(def, upgraded);
  const parts = [];
  if (fx.unplayable) parts.push('Unplayable.');
  if (fx.d) parts.push(`Deal <b>${fx.d}</b> damage${fx.h ? ` <b>${fx.h}</b> times` : ''}${fx.hitsPlayed ? ' +1 hit per card played this turn' : ''}${def.target === 'random' ? ' to random foes' : ''}.`);
  if (fx.bonusExp) parts.push(`<b>+${fx.bonusExp}</b> if target is Exposed.`);
  if (fx.aoe) parts.push(`Deal <b>${fx.aoe}</b> damage to ALL foes.`);
  if (fx.b) parts.push(`Gain <b>${fx.b}</b> Block.`);
  if (fx.bPerEnemy) parts.push(`Gain <b>${fx.bPerEnemy}</b> Block per foe.`);
  if (fx.exp) parts.push(`Apply <b>${fx.exp}</b> Exposed.`);
  if (fx.expAll) parts.push(`Apply <b>${fx.expAll}</b> Exposed to ALL.`);
  if (fx.dim) parts.push(`Apply <b>${fx.dim}</b> Dimmed.`);
  if (fx.dimAll) parts.push(`Apply <b>${fx.dimAll}</b> Dimmed to ALL.`);
  if (fx.rot) parts.push(`Apply <b>${fx.rot}</b> Rot.`);
  if (fx.rotAll) parts.push(`Apply <b>${fx.rotAll}</b> Rot to ALL.`);
  if (fx.might) parts.push(`Gain <b>${fx.might}</b> Might.`);
  if (fx.thorns) parts.push(`Gain <b>${fx.thorns}</b> Thorns.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b>.`);
  if (fx.lose) parts.push(`Lose <b>${fx.lose}</b> HP.`);
  if (fx.cleanse) parts.push('Remove your debuffs.');
  if (fx.en) parts.push(`Gain <b>${fx.en}</b> Energy.`);
  if (fx.dr) parts.push(`Draw <b>${fx.dr}</b>.`);
  if (fx.pw === 'storm') parts.push(`End of turn: deal <b>${fx.pwN}</b> to ALL foes.`);
  if (fx.pw === 'plated') parts.push(`Start of turn: gain <b>${fx.pwN}</b> Block.`);
  if (fx.pw === 'reader') parts.push(`Draw <b>+${fx.pwN}</b> each turn.`);
  if (fx.pw === 'eternal') parts.push(`Gain <b>+${fx.pwN}</b> Energy each turn.`);
  if (fx.pw === 'heart') parts.push(`Heal <b>${fx.pwN}</b> each turn.`);
  if (fx.endLose) parts.push(`End of turn in hand: lose <b>${fx.endLose}</b> HP.`);
  if (fx.exh) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}
