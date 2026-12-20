import type { SkillGroup } from '../data/types';
import section from '../styles/section.module.css';
import styles from './SkillsSection.module.css';

interface SkillsSectionProps {
  skills: SkillGroup[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section aria-label="Technical Skills">
      <h2 className={section.sectionHeading}>Technical Skills</h2>
      <div className={styles.list}>
        {skills.map((group) => (
          <p key={group.category} className={styles.row}>
            <strong className={styles.category}>{group.category}:</strong> {group.items.join(', ')}
          </p>
        ))}
      </div>
    </section>
  );
}
