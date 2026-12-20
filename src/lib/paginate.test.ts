import { describe, expect, it } from 'vitest';
import { packBlocks } from './paginate';

describe('packBlocks', () => {
  it('returns empty array for no blocks', () => {
    expect(packBlocks([], 900, 12)).toEqual([]);
  });

  it('packs blocks that fit on one page without splitting', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 200 },
        { id: 'b', height: 300 },
      ],
      600,
      16,
      { maxBlockGap: 16 },
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
    expect(pages[0].usedHeight).toBe(516);
    expect(pages[0].fillRatio).toBeCloseTo(516 / 600);
  });

  it('moves an entire block to the next page when it would overflow', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 400 },
        { id: 'b', height: 400 },
        { id: 'c', height: 300 },
      ],
      700,
      16,
    );
    expect(pages.map((p) => p.blockIds)).toEqual([['a'], ['b'], ['c']]);
  });

  it('handles exact-fit boundary without creating an extra page', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 490 },
        { id: 'b', height: 500 },
      ],
      1000,
      10,
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
  });

  it('places an oversized single block on its own page without looping', () => {
    const pages = packBlocks(
      [
        { id: 'small', height: 100 },
        { id: 'giant', height: 1200 },
        { id: 'after', height: 100 },
      ],
      900,
      10,
    );
    expect(pages.map((p) => p.blockIds)).toEqual([['small'], ['giant'], ['after']]);
  });

  it('distributes leftover whitespace evenly across inter-block gaps on well-filled pages, capped at maxBlockGap', () => {
    // 3 blocks: 300 + 300 + 250 = 850; 2 gaps of 10 = 20; base used = 870 / 900 (96.7% fill), 30px slack -> +15px per gap = 25px, capped at maxBlockGap=22
    const pages = packBlocks(
      [
        { id: 'a', height: 300 },
        { id: 'b', height: 300 },
        { id: 'c', height: 250 },
      ],
      900,
      10,
      { maxBlockGap: 22 },
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockGap).toBe(22);
    expect(pages[0].usedHeight).toBe(894);
  });

  it('keeps base blockGap on lightly filled trailing pages so blocks do not stretch apart', () => {
    // 2 blocks: 200 + 200 + 10 = 410 / 900 (45.6% fill < 0.72)
    const pages = packBlocks(
      [
        { id: 'a', height: 200 },
        { id: 'b', height: 200 },
      ],
      900,
      10,
      { maxBlockGap: 24 },
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockGap).toBe(10);
  });
});
