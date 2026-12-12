// intent-planner.js — enemies telegraph their next move so every turn is a planning puzzle.
export function planEnemyIntent(enemy, rng, turn) {
  const moves = enemy.def.moves;
  let move = rng.pick(moves);
  // avoid buffing twice in a row; openers are rarely the biggest hit
  if (enemy.lastMove === 'buff' && move.kind === 'buff') move = moves.find((m) => m.kind === 'atk') || move;
  if (turn === 1 && move.kind === 'buff' && rng.chance(0.6)) move = rng.pick(moves.filter((m) => m.kind !== 'buff'));
  enemy.lastMove = move.kind;
  enemy.intent = { ...move };
  return enemy.intent;
}

export function intentDamage(enemy) {
  const it = enemy.intent;
  if (!it || !['atk', 'multi', 'guardAtk'].includes(it.kind)) return 0;
  let per = it.n + (enemy.might || 0);
  if (enemy.dim > 0) per = Math.floor(per * 0.75);
  return per * (it.hits || 1);
}

export function describeIntent(enemy) {
  const it = enemy.intent;
  if (!it) return { glyph: '…', label: 'Thinking', danger: 0 };
  const per = it.n + (enemy.might || 0);
  const dimmed = enemy.dim > 0 ? Math.floor(per * 0.75) : per;
  switch (it.kind) {
    case 'atk': return { glyph: '⚔', label: `Attack ${dimmed}`, danger: dimmed };
    case 'multi': return { glyph: '⚔⚔', label: `Attack ${dimmed}×${it.hits}`, danger: dimmed * it.hits };
    case 'guardAtk': return { glyph: '⛨⚔', label: `Block ${it.n} + Attack ${dimmed}`, danger: dimmed };
    case 'block': return { glyph: '⛨', label: `Block ${it.n}`, danger: 0 };
    case 'buff': return { glyph: '▲', label: `+${it.n} Might`, danger: 1 };
    case 'dim': return { glyph: '☁', label: `Dim you ${it.n}`, danger: 2 };
    case 'exp': return { glyph: '◎', label: `Expose you ${it.n}`, danger: 2 };
    case 'rot': return { glyph: '☣', label: `Rot you ${it.n}`, danger: 3 };
    default: return { glyph: '?', label: it.kind, danger: 0 };
  }
}

export function totalIncomingDamage(enemies) {
  return enemies.filter((e) => e.hp > 0).reduce((sum, e) => sum + intentDamage(e), 0);
}
