import type { ExperienceItem, RoleTitlePeriod } from '../data/types';
import section from '../styles/section.module.css';
import styles from './ExperienceEntry.module.css';

interface ExperienceEntryProps {
  item: ExperienceItem;
  showSectionHeading?: boolean;
}

const RANGE_SPLIT_RE = /[–—-]/;

function formatOverallPeriod(roles: RoleTitlePeriod[]): string {
  if (roles.length === 0) return '';
  if (roles.length === 1) return roles[0].period;
  const start = roles[roles.length - 1].period.split(RANGE_SPLIT_RE)[0]?.trim() ?? '';
  const endParts = roles[0].period.split(RANGE_SPLIT_RE);
  const end = endParts[endParts.length - 1]?.trim() ?? '';
  return start && end ? `${start} – ${end}` : roles[0].period;
}

export function ExperienceEntry({ item, showSectionHeading = false }: ExperienceEntryProps) {
  const isSingleRole = item.roles.length <= 1;
  const headerPeriod = formatOverallPeriod(item.roles);
  const primaryTitle = item.roles[0]?.title ?? '';

  return (
    <article className={styles.entry}>
      {showSectionHeading && <h2 className={section.sectionHeading}>Experience</h2>}

      <div className={section.entryHeader}>
        <h3 className={section.entryOrg}>
          {item.company}
          {item.team && <span className={section.entryTeam}> — {item.team}</span>}
        </h3>
        <span className={section.entryMeta}>
          {headerPeriod ? `${headerPeriod} · ${item.location}` : item.location}
        </span>
      </div>

      {primaryTitle && (
        <p className={styles.roles}>
          {isSingleRole ? (
            primaryTitle
          ) : (
            <>
              {primaryTitle}{' '}
              <span className={styles.roleNote}>
                (promoted from{' '}
                {item.roles
                  .slice(1)
                  .map((r) => r.title)
                  .join(', ')}
                )
              </span>
            </>
          )}
        </p>
      )}

      <ul className={styles.bullets}>
        {item.bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>

      {item.techStack.length > 0 && (
        <div className={styles.stack} aria-label="Tech stack">
          {item.techStack.map((tech) => (
            <span key={tech} className={styles.pill}>
              {tech}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
