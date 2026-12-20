import { describe, expect, it } from 'vitest';
import { resume } from '../data/resume';
import { buildAtomicBlocks } from './blocks';

describe('buildAtomicBlocks', () => {
  it('bundles Experience heading with the first role to prevent orphan headings', () => {
    const blocks = buildAtomicBlocks(resume);
    expect(blocks[0]).toEqual({ id: 'header', kind: 'header' });
    expect(blocks[1]).toEqual({ id: 'skills', kind: 'skills' });
    expect(blocks[2]).toEqual({
      id: 'exp-airwallex',
      kind: 'experience-first',
      experienceIndex: 0,
    });
    expect(blocks[3]).toEqual({ id: 'exp-gic', kind: 'experience', experienceIndex: 1 });
    expect(blocks[blocks.length - 1]).toEqual({ id: 'education', kind: 'education' });
    expect(blocks).toHaveLength(9);
  });
});
