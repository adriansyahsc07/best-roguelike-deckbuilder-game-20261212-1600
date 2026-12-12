// render-map.js — branching act map: every road, the path taken, and the boss waiting at the top.
import { NODE_TYPES, reachableNodeIds } from './run-map-generator.js';
import { ACT_NAMES, bossForAct } from './enemy-bestiary.js';
import { headerHtml } from './render-battle.js';

function nodePosition(map, node) {
  const y = node.type === 'boss' ? 5 : 93 - (node.row / (map.rows - 1)) * 80;
  return { x: node.x * 100, y };
}

export function mapHtml(run) {
  const map = run.map;
  const reachable = new Set(reachableNodeIds(map, run.currentNodeId));
  const byId = Object.fromEntries(map.nodes.map((n) => [n.id, n]));
  const edges = [];
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const a = nodePosition(map, node);
      const b = nodePosition(map, byId[nextId]);
      const taken = node.visited && byId[nextId].visited;
      const open = reachable.has(nextId) && (node.id === run.currentNodeId || !run.currentNodeId);
      edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        class="map-edge ${taken ? 'taken' : ''} ${open ? 'open' : ''}"/>`);
    }
  }
  const nodes = map.nodes.map((node) => {
    const pos = nodePosition(map, node);
    const meta = NODE_TYPES[node.type];
    const isReachable = reachable.has(node.id);
    const isCurrent = node.id === run.currentNodeId;
    return `<button class="map-node node-${node.type} ${isReachable ? 'reachable' : ''} ${node.visited ? 'visited' : ''} ${isCurrent ? 'current' : ''}"
      style="left:${pos.x}%;top:${pos.y}%;--hue:${meta.hue}"
      data-action="node" data-id="${node.id}" ${isReachable ? '' : 'disabled'}
      title="${meta.label}${node.type === 'boss' ? ` — ${bossForAct(run.act).name}` : ''}">
      <span>${meta.glyph}</span>${node.type === 'boss' ? `<small>${bossForAct(run.act).name}</small>` : ''}
    </button>`;
  }).join('');
  const legend = Object.values(NODE_TYPES).map((t) =>
    `<span class="legend-item" style="--hue:${t.hue}"><b>${t.glyph}</b> ${t.label}</span>`).join('');
  return `<section class="screen map-screen act-${run.act}">
    ${headerHtml(run)}
    <div class="map-title">
      <h1>${ACT_NAMES[run.act - 1]}</h1>
      <p>Choose your road upward. Every room ends the run — or feeds it. <b>Deck ${run.deck.length} cards · Seed ${run.seedText}</b></p>
    </div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}
