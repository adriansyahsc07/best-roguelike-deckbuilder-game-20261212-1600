// shop-and-events.js — 8 story events with real choices, plus shop pricing.
export const STORY_EVENTS = [
  { id: 'shrine', title: 'The Sunken Shrine', glyph: '⛩', text: 'A shrine to a forgotten keeper hums below the waterline. Offerings glitter in the silt.',
    choices: [
      { label: 'Pray (−8 HP, upgrade a random card)', fx: { lose: 8, upgradeRandom: 1 } },
      { label: 'Take the offerings (+70 gold, gain a curse)', fx: { gold: 70, curse: 'soggy-page' } },
      { label: 'Leave quietly', fx: {} },
    ] },
  { id: 'ferryman', title: 'The Ferryman', glyph: '⛵', text: 'A hooded figure poles a boat of lashed doors. “One fare,” it says. “Memories or gold.”',
    choices: [
      { label: 'Pay 50 gold (gain a relic)', fx: { gold: -50, relic: 1 } },
      { label: 'Give a memory (remove a card)', fx: { removeCard: 1 } },
      { label: 'Swim instead (−10 HP)', fx: { lose: 10 } },
    ] },
  { id: 'mirror-pool', title: 'The Mirror Pool', glyph: '◐', text: 'Your reflection is holding a card you do not own. It smiles first.',
    choices: [
      { label: 'Trade reflections (duplicate a random card)', fx: { duplicateRandom: 1 } },
      { label: 'Shatter it (+40 gold)', fx: { gold: 40 } },
      { label: 'Drink (heal 14, gain a curse)', fx: { heal: 14, curse: 'drowned-name' } },
    ] },
  { id: 'wreck', title: 'The Wreck of the Bright', glyph: '⚓', text: 'A sister ship, broken on the stairs. Her lantern room is still sealed.',
    choices: [
      { label: 'Force the door (−12 HP, gain a relic + potion)', fx: { lose: 12, relic: 1, potion: 1 } },
      { label: 'Salvage the deck (+55 gold)', fx: { gold: 55 } },
      { label: 'Take her charts (upgrade a card)', fx: { upgradeChoice: 1 } },
    ] },
  { id: 'gull-market', title: 'The Gull Market', glyph: '🕊', text: 'Gulls have arranged shiny things in a row. They clearly expect payment.',
    choices: [
      { label: 'Buy a shiny thing (−40 gold, gain a potion)', fx: { gold: -40, potion: 1 } },
      { label: 'Trade a card (remove 1, gain a rare card)', fx: { removeCard: 1, rareCard: 1 } },
      { label: 'Shoo them (gain a curse, +30 gold)', fx: { gold: 30, curse: 'barnacle-burden' } },
    ] },
  { id: 'quiet-room', title: 'A Quiet Room', glyph: '♨', text: 'Dry floor. A kettle. A chair that remembers being sat in. The tower holds its breath.',
    choices: [
      { label: 'Rest properly (heal 22)', fx: { heal: 22 } },
      { label: 'Study the charts (upgrade a card)', fx: { upgradeChoice: 1 } },
      { label: 'Meditate (+6 Max HP)', fx: { maxHp: 6 } },
    ] },
  { id: 'drowned-library', title: 'The Drowned Library', glyph: '▤', text: 'Books float spine-up like patient fish. One is open to a page with your name.',
    choices: [
      { label: 'Read it (gain a rare card, gain a curse)', fx: { rareCard: 1, curse: 'soggy-page' } },
      { label: 'Dry a manual (upgrade 2 random cards)', fx: { upgradeRandom: 2 } },
      { label: 'Close it gently (heal 10)', fx: { heal: 10 } },
    ] },
  { id: 'beacon-echo', title: 'Echo of the Beacon', glyph: '☀', text: 'For one second the whole tower is lit, and every shadow points up.',
    choices: [
      { label: 'Bask in it (+8 Max HP, heal 8)', fx: { maxHp: 8, heal: 8 } },
      { label: 'Bottle the light (gain 2 potions)', fx: { potion: 2 } },
      { label: 'Follow the shadows (+60 gold)', fx: { gold: 60 } },
    ] },
];

export function shopPrices(rng, discount) {
  const cut = (n) => Math.max(1, Math.round(n * (discount ? 0.75 : 1)));
  return {
    cardCommon: cut(rng.int(45, 60)),
    cardUncommon: cut(rng.int(70, 95)),
    cardRare: cut(rng.int(130, 170)),
    relic: cut(rng.int(140, 190)),
    potion: cut(rng.int(35, 55)),
    remove: cut(75),
  };
}
