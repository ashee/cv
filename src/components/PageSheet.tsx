import type { CSSProperties, ReactNode } from 'react';
import styles from './PageSheet.module.css';

interface PageSheetProps {
  pageNumber: number;
  totalPages: number;
  blockGap?: number;
  children: ReactNode;
}

export function PageSheet({ pageNumber, totalPages, blockGap, children }: PageSheetProps) {
  const contentStyle: CSSProperties | undefined = blockGap
    ? { rowGap: `${blockGap}px` }
    : undefined;

  return (
    <section
      className={styles.page}
      data-page=""
      aria-label={`Page ${pageNumber} of ${totalPages}`}
    >
      <div className={styles.content} data-page-content="" style={contentStyle}>
        {children}
      </div>
      {totalPages > 1 && (
        <footer className={styles.footer} data-page-footer="">
          <span>
            {pageNumber} / {totalPages}
          </span>
        </footer>
      )}
    </section>
  );
}
