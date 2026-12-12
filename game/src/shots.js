// shots.js — deterministic screenshot states (?shot=cover|map|draft|boss&seed=7), built through real game code.
import { ENEMY_BESTIARY } from './enemy-bestiary.js';
import { spawnFloater } from './render-battle.js';

const foeById = (id) => ENEMY_BESTIARY.find((f) => f.id === id);

// Static damage numbers for the still frame (the live game animates the same floaters).
function stillFloater(app, anchorName, text, kind) {
  const anchor = app.root.querySelector(`[data-floater="${anchorName}"]`);
  if (!anchor) return;
  const el = document.createElement('div');
  el.className = `floater floater-${kind} floater-static`;
  el.textContent = text;
  el.style.left = '42%';
  anchor.appendChild(el);
}

function enrichRun(app, { act, floor, hp, maxHp, gold, relics, extraCards }) {
  const run = app.run;
  run.act = act; run.floor = floor; run.hp = hp; run.maxHp = maxHp; run.gold = gold;
  run.relics = [...relics];
  for (const [id, up] of extraCards) run.deck.push(app.makeCard(id, up));
  return run;
}

export function setupShotState(app, shot) {
  app.startRun('7', 'normal', { silent: true });
  const run = app.run;
  if (shot === 'cover') {
    enrichRun(app, {
      act: 1, floor: 6, hp: 63, maxHp: 80, gold: 132,
      relics: ['brass-compass', 'iron-lens', 'spare-wick', 'salt-pouch', 'ember-jar'],
      extraCards: [['shatter-glass', true], ['double-flare', false], ['salt-shield', false],
        ['glare', false], ['lantern-swing', false], ['rot-vial', false], ['kindle-might', false],
        ['cinder-sweep', false], ['hook-line', false], ['gull-strike', false]],
    });
    app.enterBattle([foeById('rust-crab'), foeById('lantern-moth'), foeById('foam-wraith')], 'battle');
    const b = app.battle;
    run.block = 8; run.might = 2;
    b.enemies[0].hp = 31; b.enemies[0].maxHp = 40; b.enemies[0].exp = 2; b.enemies[0].intent = { kind: 'guardAtk', n: 6, hits: 1 };
    b.enemies[1].hp = 18; b.enemies[1].maxHp = 22; b.enemies[1].rot = 3; b.enemies[1].intent = { kind: 'multi', n: 2, hits: 3 };
    b.enemies[2].hp = 24; b.enemies[2].maxHp = 29; b.enemies[2].dim = 1; b.enemies[2].intent = { kind: 'atk', n: 8, hits: 1 };
    app.setHand([['shatter-glass', true], ['double-flare', false], ['salt-shield', false], ['glare', false], ['lantern-swing', false]]);
    b.energy = 3; b.draw = b.draw.slice(0, 13); b.discard = run.deck.slice(0, 6).map((c) => ({ ...c }));
    app.ui.log = 'Shatterglass+ loves an Exposed foe — <b>+12 bonus</b>. Incoming 18, your Block is 8. Plan the turn!';
    app.render();
    stillFloater(app, 'enemy-0', '-18', 'damage');
    stillFloater(app, 'enemy-1', '☣ 3', 'rot');
    stillFloater(app, 'player', '⛨ 8', 'block');
  } else if (shot === 'map') {
    enrichRun(app, {
      act: 2, floor: 21, hp: 49, maxHp: 80, gold: 214,
      relics: ['brass-compass', 'ember-jar', 'mirror-shard', 'fishing-hook', 'glass-heart', 'rot-lantern'],
      extraCards: [['flare-lance', true], ['triple-spark', false], ['storm-lantern', false],
        ['deep-breath', false], ['rot-bloom', false], ['beacon-pulse', false], ['ember-armor', false],
        ['siphon-flame', false], ['fog-veil', false], ['molten-core', true], ['glass-dagger', false], ['undertow', false]],
    });
    app.newActMap(2);
    // walk a real path seven rows up so the taken road highlights
    let current = null;
    for (let step = 0; step < 7; step++) {
      const options = current
        ? run.map.nodes.filter((n) => current.next.includes(n.id))
        : run.map.nodes.filter((n) => n.row === 0);
      current = options[Math.min(1, options.length - 1)];
      current.visited = true;
      run.currentNodeId = current.id;
    }
    app.screen = 'map';
    app.render();
  } else if (shot === 'draft') {
    enrichRun(app, {
      act: 1, floor: 9, hp: 58, maxHp: 80, gold: 168,
      relics: ['brass-compass', 'spare-wick', 'gull-feather', 'wax-seal'],
      extraCards: [['brine-slash', true], ['cinder-sweep', false], ['oil-slick', false],
        ['stoke', false], ['reef-ward', false], ['gull-strike', false], ['scavenge', false]],
    });
    app.screen = 'reward';
    app.reward = {
      gold: 58, potion: 'flare-potion', healed: 3,
      draft: ['flare-lance', 'eternal-flame', 'rot-bloom'],
      relicChoices: ['second-lantern', 'leviathan-tooth'], pickedRelic: null, kind: 'elite',
    };
    app.render();
  } else if (shot === 'boss') {
    enrichRun(app, {
      act: 3, floor: 44, hp: 36, maxHp: 88, gold: 96,
      relics: ['second-lantern', 'leviathan-tooth', 'tide-crown', 'eternal-oil', 'mirror-shard', 'glass-heart', 'anchor-charm', 'phoenix-ash'],
      extraCards: [['final-beacon', true], ['mirror-storm', true], ['aegis-of-dawn', false],
        ['eclipse', false], ['abyssal-rot', true], ['time-tide', false], ['starfall', false],
        ['wardens-heart', false], ['supernova-wick', false], ['leviathan-bite', true],
        ['molten-core', true], ['deep-breath', true], ['beacon-pulse', true], ['shatter-glass', true]],
    });
    app.enterBattle([foeById('hollow-beacon')], 'boss');
    const b = app.battle;
    run.block = 14; run.might = 4; run.powers = { storm: 5, plated: 4, heart: 2 };
    b.maxEnergy = 4; b.energy = 4; b.turn = 6;
    b.enemies[0].hp = 138; b.enemies[0].maxHp = 218; b.enemies[0].exp = 2; b.enemies[0].rot = 9; b.enemies[0].might = 2;
    b.enemies[0].intent = { kind: 'multi', n: 8, hits: 3 };
    app.setHand([['final-beacon', true], ['mirror-storm', true], ['aegis-of-dawn', false], ['eclipse', false], ['abyssal-rot', true], ['time-tide', false]]);
    b.draw = b.draw.slice(0, 15); b.discard = run.deck.slice(0, 9).map((c) => ({ ...c })); b.exhaust = run.deck.slice(9, 12).map((c) => ({ ...c }));
    app.ui.log = 'Final Beacon+ for <b>55</b> — but the Beacon answers <b>10×3</b>. Block first, or end it now?';
    app.render();
    stillFloater(app, 'enemy-0', '-24', 'damage');
    stillFloater(app, 'player', '♥ +2', 'heal');
  }
}
