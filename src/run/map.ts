import { makeRng } from '../sim/rng';
import type { NodeKind } from './types';

export interface MapNode {
  id: number; row: number; col: number; kind: NodeKind; next: number[];
  /** Hand-drawn wobble, -1..1 on each axis. */
  jx: number; jy: number;
}
export const LANES = 4;
/** Rows per region: a battle, three open rows, treasure, one more, a rest and the boss. */
export const ROWS = 8;
export const ELITE_FROM = 3;
export const TREASURE_ROW = 4;
export const REST_ROW = ROWS - 2;

/** A branching map that always reads left to right and never crosses itself. */
export function makeMap(seed: number): MapNode[] {
  const r = makeRng(seed);
  const nodes: MapNode[] = [];
  const grid = new Map<string, MapNode>();
  const at = (row: number, col: number): MapNode => {
    const key = `${row},${col}`;
    let n = grid.get(key);
    if (!n) {
      n = { id: 0, row, col, kind: 'battle', next: [], jx: r() * 2 - 1, jy: r() * 2 - 1 };
      grid.set(key, n);
      nodes.push(n);
    }
    return n;
  };
  const edges = new Set<string>();
  const starts = [0, 1, 2, 3].sort(() => r() - 0.5);
  for (let p = 0; p < 5; p++) {
    // Three ways to set out, and never a fourth.
    let col = starts[p < 3 ? p : Math.floor(r() * 3)];
    at(0, col);
    for (let row = 0; row < REST_ROW; row++) {
      const options = [col - 1, col, col, col + 1].filter((c) => {
        if (c < 0 || c >= LANES) return false;
        return c === col || !edges.has(`${row}:${c}>${col}`); // that edge would cross ours
      });
      const to = options[Math.floor(r() * options.length)];
      edges.add(`${row}:${col}>${to}`);
      at(row + 1, to);
      col = to;
    }
  }
  const boss = at(ROWS - 1, 1.5);
  boss.kind = 'boss';
  nodes.sort((a, b) => a.row - b.row || a.col - b.col);
  nodes.forEach((n, i) => (n.id = i));
  for (const e of edges) {
    const [row, cols] = e.split(':');
    const [from, to] = cols.split('>').map(Number);
    grid.get(`${row},${from}`)!.next.push(grid.get(`${Number(row) + 1},${to}`)!.id);
  }
  for (const n of nodes) {
    if (n.row === REST_ROW) n.next = [boss.id];
    n.next.sort((a, b) => a - b);
  }
  paint(nodes, r);
  return nodes;
}

function paint(nodes: MapNode[], r: () => number): void {
  const parents = (n: MapNode) => nodes.filter((p) => p.next.includes(n.id));
  const clashes = (n: MapNode, kind: NodeKind) =>
    parents(n).some((p) => p.kind === kind) || n.next.some((i) => nodes[i].kind === kind && nodes[i].row !== TREASURE_ROW);
  const open: MapNode[] = [];
  for (const n of nodes) {
    if (n.kind === 'boss' || n.row === 0) continue;
    if (n.row === REST_ROW) { n.kind = 'rest'; continue; }
    if (n.row === TREASURE_ROW) { n.kind = 'treasure'; continue; }
    open.push(n);
    const roll = r();
    let kind: NodeKind = roll < 0.46 ? 'battle' : roll < 0.74 ? 'event' : roll < 0.87 ? 'shop' : 'elite';
    if (kind === 'elite' && n.row < ELITE_FROM) kind = 'battle';
    if (kind !== 'battle' && clashes(n, kind)) kind = 'battle';
    n.kind = kind;
  }
  const ensure = (kind: NodeKind, minRow: number) => {
    if (open.some((n) => n.kind === kind)) return;
    const spots = open.filter((n) => n.row >= minRow && n.kind !== 'shop' && n.kind !== 'elite');
    const calm = spots.filter((n) => !clashes(n, kind));
    const pool = calm.length ? calm : spots;
    pool[Math.floor(r() * pool.length)].kind = kind;
  };
  ensure('shop', 2);
  ensure('elite', ELITE_FROM);
  ensure('event', 1);
}

export function reachable(nodes: MapNode[], at: number | null): number[] {
  return at === null ? nodes.filter((n) => n.row === 0).map((n) => n.id) : nodes[at].next;
}
