import type { MouseEvent } from 'react';
import styles from './Toolbar.module.css';

const PDF_HREF = './cv.pdf';
const PDF_FILENAME = 'Yun_Long_Chong_CV.pdf';

export function Toolbar() {
  const handleDownloadClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!import.meta.env.DEV) return;
    event.preventDefault();
    try {
      const res = await fetch(PDF_HREF, { method: 'HEAD' });
      if (res.ok) {
        const link = document.createElement('a');
        link.href = PDF_HREF;
        link.download = PDF_FILENAME;
        link.click();
        return;
      }
    } catch {
      // Fall through to print dialog
    }
    window.print();
  };

  return (
    <nav className={styles.toolbar} aria-label="Document actions">
      <a
        className={`${styles.btn} ${styles.btnPrimary}`}
        href={PDF_HREF}
        download={PDF_FILENAME}
        onClick={handleDownloadClick}
      >
        Download PDF
      </a>
      <button type="button" className={styles.btn} onClick={() => window.print()}>
        Print
      </button>
    </nav>
  );
}
