import type { HeaderInfo } from '../data/types';
import styles from './Header.module.css';

interface HeaderProps {
  header: HeaderInfo;
}

export function Header({ header }: HeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.name}>{header.name}</h1>
      <p className={styles.headline}>{header.headline}</p>
      <div className={styles.contact}>
        <span>{header.location}</span>
        <a href={`mailto:${header.email}`}>{header.email}</a>
        {header.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        ))}
      </div>
    </header>
  );
}
