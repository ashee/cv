import type { EducationItem } from '../data/types';
import section from '../styles/section.module.css';
import styles from './EducationSection.module.css';

interface EducationSectionProps {
  education: EducationItem[];
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section aria-label="Education">
      <h2 className={section.sectionHeading}>Education</h2>
      {education.map((edu) => (
        <div key={edu.institution} className={styles.item}>
          <div className={section.entryHeader}>
            <h3 className={section.entryOrg}>{edu.institution}</h3>
            <span className={section.entryMeta}>{edu.period}</span>
          </div>
          <p className={styles.degree}>{edu.degree}</p>
          {edu.highlights.map((line, idx) => (
            <p key={idx} className={styles.highlight}>
              {line}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}
