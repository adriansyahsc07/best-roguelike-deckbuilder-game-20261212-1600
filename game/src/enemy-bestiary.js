// enemy-bestiary.js — 27 original foes across 3 drowned acts: 18 regular, 6 elites, 3 bosses.
// Move kinds: atk, multi (dmg x hits), block, buff (+Might), dim/exp/rot (debuffs on you), guardAtk.
const foe = (id, name, act, tier, hp, hue, shape, moves, flavor) =>
  ({ id, name, act, tier, hp, hue, shape, moves, flavor });
const mv = (kind, n, hits) => ({ kind, n, hits: hits || 1 });

export const ENEMY_BESTIARY = [
  // Act I — The Sunken Stairs
  foe('bilge-rat', 'Bilge Rat', 1, 'normal', 26, 90, 'beast', [mv('atk', 6), mv('multi', 3, 2), mv('atk', 8)], 'It nests in your light.'),
  foe('kelp-husk', 'Kelp Husk', 1, 'normal', 36, 130, 'tentacle', [mv('atk', 7), mv('block', 8), mv('dim', 1)], 'Something still wears the seaweed.'),
  foe('lantern-moth', 'Lantern Moth', 1, 'normal', 22, 45, 'winged', [mv('atk', 5), mv('exp', 1), mv('multi', 2, 3)], 'Drawn to exactly what you carry.'),
  foe('rust-crab', 'Rust Crab', 1, 'normal', 40, 18, 'crab', [mv('block', 10), mv('atk', 8), mv('guardAtk', 6)], 'Armor first, questions never.'),
  foe('drowned-bell', 'Drowned Bell', 1, 'normal', 33, 210, 'bell', [mv('atk', 8), mv('dim', 2), mv('atk', 9)], 'It tolls underwater.'),
  foe('foam-wraith', 'Foam Wraith', 1, 'normal', 29, 190, 'wraith', [mv('multi', 3, 2), mv('exp', 2), mv('atk', 8)], 'Seafoam with a grudge.'),
  foe('tide-hound', 'Tide Hound', 1, 'elite', 64, 200, 'beast', [mv('atk', 10), mv('multi', 4, 2), mv('buff', 2)], 'It hunts by lamplight.'),
  foe('barnacle-knight', 'Barnacle Knight', 1, 'elite', 76, 160, 'knight', [mv('guardAtk', 8), mv('block', 14), mv('atk', 12)], 'Sworn to a drowned court.'),
  foe('marrow-eel', 'Marrow Eel, Stair Warden', 1, 'boss', 112, 150, 'serpent', [mv('atk', 11), mv('multi', 5, 2), mv('buff', 2), mv('dim', 2)], 'It guards the first landing.'),
  // Act II — The Glass Galleries
  foe('glass-jelly', 'Glass Jelly', 2, 'normal', 40, 285, 'jelly', [mv('rot', 3), mv('atk', 9), mv('block', 9)], 'Beautiful. Do not touch.'),
  foe('mirror-gull', 'Mirror Gull', 2, 'normal', 38, 200, 'winged', [mv('multi', 4, 2), mv('atk', 10), mv('exp', 2)], 'Your reflection, armed.'),
  foe('candle-cultist', 'Candle Cultist', 2, 'normal', 44, 32, 'cultist', [mv('buff', 3), mv('atk', 10), mv('dim', 2)], 'It worships a smaller flame.'),
  foe('silt-golem', 'Silt Golem', 2, 'normal', 60, 35, 'golem', [mv('atk', 11), mv('block', 14), mv('atk', 14)], 'The gallery floor, standing up.'),
  foe('pearl-siren', 'Pearl Siren', 2, 'normal', 47, 320, 'wraith', [mv('dim', 2), mv('multi', 4, 2), mv('atk', 11)], 'Her song is a locked door.'),
  foe('ink-squid', 'Ink Squid', 2, 'normal', 50, 260, 'tentacle', [mv('exp', 2), mv('atk', 11), mv('multi', 4, 3)], 'It writes in darkness.'),
  foe('vitrine-duelist', 'Vitrine Duelist', 2, 'elite', 92, 275, 'knight', [mv('multi', 5, 2), mv('guardAtk', 10), mv('buff', 2)], 'En garde, behind glass.'),
  foe('chorus-of-bells', 'Chorus of Bells', 2, 'elite', 86, 48, 'bell', [mv('atk', 12), mv('dim', 2), mv('multi', 4, 3)], 'Every bell rings your name.'),
  foe('glass-leviathan', 'The Glass Leviathan', 2, 'boss', 158, 265, 'serpent', [mv('atk', 14), mv('multi', 6, 3), mv('block', 18), mv('buff', 2)], 'The gallery’s largest exhibit.'),
  // Act III — The Hollow Beacon
  foe('ash-revenant', 'Ash Revenant', 3, 'normal', 58, 10, 'wraith', [mv('atk', 12), mv('rot', 4), mv('multi', 5, 2)], 'A keeper who stayed too long.'),
  foe('starved-star', 'Starved Star', 3, 'normal', 54, 55, 'eye', [mv('exp', 2), mv('atk', 13), mv('multi', 4, 3)], 'It fell, and it is hungry.'),
  foe('obsidian-crab', 'Obsidian Crab', 3, 'normal', 78, 280, 'crab', [mv('block', 17), mv('atk', 14), mv('guardAtk', 10)], 'Volcanic glass, walking.'),
  foe('void-moth', 'Void Moth', 3, 'normal', 49, 255, 'winged', [mv('dim', 2), mv('multi', 5, 2), mv('atk', 12)], 'It eats the edges of light.'),
  foe('beacon-warden', 'Beacon Warden', 3, 'normal', 70, 40, 'knight', [mv('guardAtk', 11), mv('atk', 15), mv('buff', 2)], 'The last shift never ended.'),
  foe('rot-oracle', 'Rot Oracle', 3, 'normal', 57, 120, 'cultist', [mv('rot', 5), mv('dim', 2), mv('atk', 12)], 'She reads your ending aloud.'),
  foe('hollow-choir', 'Hollow Choir', 3, 'elite', 112, 230, 'bell', [mv('multi', 6, 3), mv('atk', 16), mv('exp', 2)], 'Harmony from empty throats.'),
  foe('ember-dragon', 'Ember Dragon', 3, 'elite', 124, 16, 'serpent', [mv('atk', 17), mv('buff', 3), mv('multi', 7, 2)], 'It hoards unlit lanterns.'),
  foe('hollow-beacon', 'THE HOLLOW BEACON', 3, 'boss', 218, 36, 'eye', [mv('atk', 18), mv('multi', 7, 3), mv('block', 22), mv('buff', 2), mv('dim', 2)], 'The light at the top is empty. Fill it — or feed it.'),
];

export const ACT_NAMES = ['Act I · The Sunken Stairs', 'Act II · The Glass Galleries', 'Act III · The Hollow Beacon'];
export function foesForAct(act, tier) {
  return ENEMY_BESTIARY.filter((f) => f.act === act && f.tier === tier);
}
export function bossForAct(act) {
  return ENEMY_BESTIARY.find((f) => f.act === act && f.tier === 'boss');
}
