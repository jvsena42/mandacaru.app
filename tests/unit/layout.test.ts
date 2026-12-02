import { describe, expect, it } from 'vitest';
import {
  ARMS,
  LINKS,
  SPINES,
  TRUNK,
  bounds,
  buildBlocks,
  buildSegments,
  dropStart,
  toWorld,
} from '../../src/scene/layout';

describe('cactus layout', () => {
  const blocks = buildBlocks();

  it('maps the icon origin to world origin with y up', () => {
    expect(toWorld(54, 83)).toEqual([0, 0, 0]);
    expect(toWorld(64, 73)[1]).toBeGreaterThan(0);
  });

  it('creates one block per icon rectangle', () => {
    expect(blocks).toHaveLength(TRUNK.length + ARMS.length);
    expect(blocks.filter((b) => b.part === 'trunk')).toHaveLength(TRUNK.length);
  });

  it('grows the trunk bottom-up before the arms', () => {
    const trunk = blocks.filter((b) => b.part === 'trunk');
    expect(trunk.map((b) => b.order)).toEqual([0, 1, 2]);
    for (let i = 1; i < trunk.length; i++) expect(trunk[i]!.position[1]).toBeGreaterThan(trunk[i - 1]!.position[1]);
    expect(Math.min(...blocks.filter((b) => b.part === 'arm').map((b) => b.order))).toBe(trunk.length);
  });

  it('has unique, sequential landing order', () => {
    expect(blocks.map((b) => b.order)).toEqual(blocks.map((_, i) => i));
  });

  it('keeps the trunk centred and the whole mark roughly symmetric', () => {
    for (const b of blocks.filter((x) => x.part === 'trunk')) expect(b.position[0]).toBeCloseTo(0);
    const { min, max } = bounds(blocks);
    expect(Math.abs(min[0] + max[0])).toBeLessThan(0.01);
    expect(min[1]).toBeGreaterThan(0);
  });

  it('builds links and spines', () => {
    const segs = buildSegments();
    expect(segs.filter((s) => s.kind === 'link')).toHaveLength(LINKS.length);
    expect(segs.filter((s) => s.kind === 'spine')).toHaveLength(SPINES.length);
  });

  it('staggers drop start times', () => {
    expect(dropStart(1)).toBeGreaterThan(dropStart(0));
    expect(dropStart(0)).toBeGreaterThan(0);
  });
});
