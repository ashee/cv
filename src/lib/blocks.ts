import type { ResumeData } from '../data/types';

export type AtomicBlock =
  | { id: 'header'; kind: 'header' }
  | { id: 'skills'; kind: 'skills' }
  | { id: string; kind: 'experience-first'; experienceIndex: number }
  | { id: string; kind: 'experience'; experienceIndex: number }
  | { id: 'education'; kind: 'education' };

export function buildAtomicBlocks(data: ResumeData): AtomicBlock[] {
  const blocks: AtomicBlock[] = [{ id: 'header', kind: 'header' }];

  if (data.skills.length > 0) {
    blocks.push({ id: 'skills', kind: 'skills' });
  }

  data.experience.forEach((item, index) => {
    blocks.push({
      id: `exp-${item.id}`,
      kind: index === 0 ? 'experience-first' : 'experience',
      experienceIndex: index,
    });
  });

  if (data.education.length > 0) {
    blocks.push({ id: 'education', kind: 'education' });
  }

  return blocks;
}
