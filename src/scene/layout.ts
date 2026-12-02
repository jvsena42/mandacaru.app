/**
 * 3D layout of the Mandacaru mark, derived from the app's launcher icon
 * (a 108-unit Android vector). SVG y grows downward; world y grows upward.
 * Pure data + math so it can be unit-tested without WebGL.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Block {
  /** World-space centre. */
  position: [number, number, number];
  size: [number, number, number];
  /** Order in which the block lands during the intro ("sync") animation. */
  order: number;
  part: 'trunk' | 'arm';
}

export interface Segment {
  from: [number, number, number];
  to: [number, number, number];
  kind: 'link' | 'spine';
}

/** Icon units per world unit. */
export const SCALE = 10;
/** Icon point that maps to the world origin: horizontal centre, ground line. */
export const ORIGIN = { x: 54, y: 83 } as const;

export const TRUNK: Rect[] = [
  { x: 44, y: 63, w: 20, h: 14 },
  { x: 44, y: 47, w: 20, h: 14 },
  { x: 44, y: 31, w: 20, h: 14 },
];

export const ARMS: Rect[] = [
  { x: 20, y: 47, w: 22, h: 12 },
  { x: 20, y: 31, w: 14, h: 14 },
  { x: 66, y: 53, w: 22, h: 12 },
  { x: 74, y: 37, w: 14, h: 14 },
];

/** Connector strokes between blocks (the "chain" links). */
export const LINKS: [number, number, number, number][] = [
  [54, 63, 54, 61],
  [54, 47, 54, 45],
  [54, 77, 54, 83],
  [42, 53, 44, 53],
  [27, 47, 27, 45],
  [64, 59, 66, 59],
  [81, 53, 81, 51],
  [54, 22, 54, 31],
];

/** Thin cactus spines. */
export const SPINES: [number, number, number, number][] = [
  [44, 38, 37, 33],
  [44, 50, 37, 45],
  [64, 38, 71, 33],
  [64, 50, 71, 45],
  [20, 51, 14, 46],
  [88, 57, 94, 52],
];

/** The node "flower" on top. */
export const CROWN = { x: 54, y: 16, r: 7 } as const;

export function toWorld(x: number, y: number, z = 0): [number, number, number] {
  return [(x - ORIGIN.x) / SCALE, (ORIGIN.y - y) / SCALE, z];
}

export function rectToBlock(rect: Rect, depth: number, order: number, part: Block['part']): Block {
  const [cx, cy] = toWorld(rect.x + rect.w / 2, rect.y + rect.h / 2);
  return {
    position: [cx, cy, 0],
    size: [rect.w / SCALE, rect.h / SCALE, depth],
    order,
    part,
  };
}

/**
 * Blocks sorted bottom-up so the cactus "grows" like a chain being synced:
 * trunk first (genesis → tip), then arms from the lowest.
 */
export function buildBlocks(): Block[] {
  const trunk = TRUNK.map((r) => rectToBlock(r, 1.6, 0, 'trunk')).sort((a, b) => a.position[1] - b.position[1]);
  const arms = ARMS.map((r) => rectToBlock(r, 1.2, 0, 'arm')).sort((a, b) => a.position[1] - b.position[1]);
  return [...trunk, ...arms].map((b, i) => ({ ...b, order: i }));
}

export function buildSegments(): Segment[] {
  return [
    ...LINKS.map(([x1, y1, x2, y2]): Segment => ({ from: toWorld(x1, y1), to: toWorld(x2, y2), kind: 'link' })),
    ...SPINES.map(([x1, y1, x2, y2]): Segment => ({ from: toWorld(x1, y1), to: toWorld(x2, y2), kind: 'spine' })),
  ];
}

/** Axis-aligned bounds of all blocks (world units), used to frame the camera. */
export function bounds(blocks: Block[]): { min: [number, number]; max: [number, number] } {
  const min: [number, number] = [Infinity, Infinity];
  const max: [number, number] = [-Infinity, -Infinity];
  for (const b of blocks) {
    min[0] = Math.min(min[0], b.position[0] - b.size[0] / 2);
    min[1] = Math.min(min[1], b.position[1] - b.size[1] / 2);
    max[0] = Math.max(max[0], b.position[0] + b.size[0] / 2);
    max[1] = Math.max(max[1], b.position[1] + b.size[1] / 2);
  }
  return { min, max };
}

/** Intro timeline: when (seconds) block `order` starts falling. */
export function dropStart(order: number, stagger = 0.18, delay = 0.25): number {
  return delay + order * stagger;
}
