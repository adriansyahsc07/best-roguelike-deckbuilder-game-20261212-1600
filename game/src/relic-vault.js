// relic-vault.js — 24 relics and 6 potions that bend a run's rules.
const relic = (id, name, glyph, rarity, text) => ({ id, name, glyph, rarity, text });

export const RELIC_VAULT = [
  relic('brass-compass', 'Brass Compass', '🧭', 'common', 'Start each combat with 6 Block.'),
  relic('spare-wick', 'Spare Wick', '🕯', 'common', 'Draw +1 card on turn 1.'),
  relic('salt-pouch', 'Salt Pouch', '🧂', 'common', 'Heal 3 HP after each combat.'),
  relic('gull-feather', 'Gull Feather', '🪶', 'common', 'Gain 25% more gold.'),
  relic('iron-lens', 'Iron Lens', '◎', 'common', 'Your first attack each combat deals +4.'),
  relic('tide-coin', 'Tide Coin', '◉', 'common', 'Gain 8 gold at each rest site.'),
  relic('wax-seal', 'Wax Seal', '⬢', 'common', '+8 Max HP.'),
  relic('fishing-hook', 'Fishing Hook', '⚓', 'common', 'Card rewards offer 4 choices.'),
  relic('ember-jar', 'Ember Jar', '♨', 'uncommon', 'Gain 1 Energy on turn 1.'),
  relic('rot-lantern', 'Rot Lantern', '☣', 'uncommon', 'Enemies start combat with 3 Rot.'),
  relic('mirror-shard', 'Mirror Shard', '◐', 'uncommon', 'Start each combat with 1 Might.'),
  relic('deep-pockets', 'Deep Pockets', '▤', 'uncommon', 'Hold +2 potions.'),
  relic('storm-bell', 'Storm Bell', '⛈', 'uncommon', 'Elites drop an extra relic choice.'),
  relic('glass-heart', 'Glass Heart', '♥', 'uncommon', 'Heal 2 HP at the start of each combat.'),
  relic('anchor-charm', 'Anchor Charm', '⚓', 'uncommon', 'Keep up to 8 Block between turns.'),
  relic('oil-flask', 'Oil Flask', '◍', 'uncommon', 'Potions are 50% stronger.'),
  relic('second-lantern', 'Second Lantern', '☀', 'rare', 'Gain +1 Energy every turn.'),
  relic('leviathan-tooth', 'Leviathan Tooth', '♆', 'rare', 'Attacks deal +2 damage.'),
  relic('phoenix-ash', 'Phoenix Ash', '🕊', 'rare', 'Once per run, survive death at 20 HP.'),
  relic('tide-crown', 'Tide Crown', '♛', 'rare', 'Start each combat with 2 Might and 10 Block.'),
  relic('star-map', 'Star Map', '★', 'rare', 'See all map node types; shops are 25% cheaper.'),
  relic('hollow-key', 'Hollow Key', '🗝', 'rare', 'Treasure rooms offer 3 relics and +40 gold.'),
  relic('eternal-oil', 'Eternal Oil', '♾', 'rare', 'Draw +1 card every turn.'),
  relic('beacon-shard', 'Beacon Shard', '✹', 'boss', 'Boss reward: +1 Energy every turn, draw 1 less.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELIC_VAULT.map((r) => [r.id, r]));

const potion = (id, name, glyph, hue, text, fx) => ({ id, name, glyph, hue, text, fx });
export const POTION_SHELF = [
  potion('flare-potion', 'Flare Potion', '♨', 20, 'Deal 16 damage to a foe.', { d: 16, target: 'enemy' }),
  potion('ward-potion', 'Ward Potion', '⛨', 205, 'Gain 14 Block.', { b: 14 }),
  potion('surge-potion', 'Surge Potion', '⚡', 48, 'Gain 2 Energy.', { en: 2 }),
  potion('clarity-potion', 'Clarity Potion', '◎', 185, 'Draw 3 cards.', { dr: 3 }),
  potion('mend-potion', 'Mend Potion', '✚', 140, 'Heal 12 HP.', { heal: 12 }),
  potion('rot-potion', 'Rot Potion', '☣', 115, 'Apply 8 Rot to a foe.', { rot: 8, target: 'enemy' }),
];
export const POTION_BY_ID = Object.fromEntries(POTION_SHELF.map((p) => [p.id, p]));
