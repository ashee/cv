import { describe, expect, it } from 'vitest';
import { resume } from './resume';

const FORBIDDEN_PATTERNS = [
  /\bDiagno\b/,
  /\bCCSS\b/,
  /\b180-DPD\b/,
  /\bvictorialogs-mcp\b/,
  /\bStaff Scope\b/,
  /\bStaff-Scope\b/,
];

describe('resume data', () => {
  it('contains all 6 roles and 4 skill groups', () => {
    expect(resume.header.name).toBe('Yun Long Chong');
    expect(resume.skills).toHaveLength(4);
    expect(resume.experience).toHaveLength(6);
    expect(resume.experience[0].company).toBe('Airwallex');
    expect(resume.experience[0].bullets).toHaveLength(8);
    expect(resume.education).toHaveLength(1);
  });

  it('excludes internal jargon, awkward self-labels, and semicolons in bullets', () => {
    const serialized = JSON.stringify(resume);
    for (const pattern of FORBIDDEN_PATTERNS) {
      expect(serialized).not.toMatch(pattern);
    }
    for (const role of resume.experience) {
      for (const bullet of role.bullets) {
        expect(bullet).not.toContain(';');
      }
    }
  });
});
