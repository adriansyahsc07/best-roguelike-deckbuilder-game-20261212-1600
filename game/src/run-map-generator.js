// run-map-generator.js — branching room map for one act: 12 rows of choices ending in a boss.
export const NODE_TYPES = {
  battle: { glyph: '⚔', label: 'Battle', hue: 12 },
  elite: { glyph: '♞', label: 'Elite', hue: 280 },
  event: { glyph: '?', label: 'Event', hue: 190 },
  rest: { glyph: '♨', label: 'Rest', hue: 38 },
  shop: { glyph: '◉', label: 'Shop', hue: 48 },
  treasure: { glyph: '✦', label: 'Treasure', hue: 52 },
  boss: { glyph: '☠', label: 'Boss', hue: 350 },
};

function pickNodeType(rng, row, rows) {
  if (row === 0) return 'battle';
  if (row === rows - 1) return 'rest';
  if (row === Math.floor(rows / 2)) return rng.chance(0.6) ? 'treasure' : 'elite';
  const roll = rng.next();
  if (roll < 0.44) return 'battle';
  if (roll < 0.58) return row > 2 ? 'elite' : 'battle';
  if (roll < 0.74) return 'event';
  if (roll < 0.84) return 'rest';
  if (roll < 0.94) return 'shop';
  return 'treasure';
}

export function generateActMap(rng, act) {
  const rows = 12;
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < rows; row++) {
    const count = row === 0 ? 3 : rng.int(2, 4);
    const cols = rng.sample([0, 1, 2, 3, 4, 5], count).sort((a, b) => a - b);
    byRow[row] = cols.map((col) => {
      const node = {
        id: `a${act}r${row}c${col}`, row, col,
        x: (col + 0.5) / 6 + rng.next() * 0.04 - 0.02,
        type: pickNodeType(rng, row, rows), next: [], visited: false,
      };
      nodes.push(node);
      return node;
    });
  }
  const boss = { id: `a${act}boss`, row: rows, col: 2.5, x: 0.5, type: 'boss', next: [], visited: false };
  nodes.push(boss);
  for (let row = 0; row < rows; row++) {
    const targets = row === rows - 1 ? [boss] : byRow[row + 1];
    for (const node of byRow[row]) {
      const sorted = [...targets].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = sorted.slice(0, rng.chance(0.45) && sorted[1] ? 2 : 1).map((t) => t.id);
    }
    // guarantee every node above is reachable from somewhere below
    for (const target of targets) {
      if (!byRow[row].some((n) => n.next.includes(target.id))) {
        const nearest = [...byRow[row]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        if (!nearest.next.includes(target.id)) nearest.next.push(target.id);
      }
    }
  }
  return { act, rows, nodes, bossId: boss.id };
}

export function reachableNodeIds(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  const current = map.nodes.find((n) => n.id === currentId);
  return current ? current.next : [];
}
