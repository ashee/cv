import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ResumeData } from '../data/types';
import { buildAtomicBlocks, type AtomicBlock } from '../lib/blocks';
import { packBlocks, type BlockMeasurement, type PageAllocation } from '../lib/paginate';
import { EducationSection } from './EducationSection';
import { ExperienceEntry } from './ExperienceEntry';
import { Header } from './Header';
import { PageSheet } from './PageSheet';
import styles from './ResumeDocument.module.css';
import { SkillsSection } from './SkillsSection';

interface ResumeDocumentProps {
  data: ResumeData;
}

const SAFETY_BUFFER_PX = 4;

function renderBlock(block: AtomicBlock, data: ResumeData) {
  switch (block.kind) {
    case 'header':
      return <Header header={data.header} />;
    case 'skills':
      return <SkillsSection skills={data.skills} />;
    case 'experience-first':
      return <ExperienceEntry item={data.experience[block.experienceIndex]} showSectionHeading />;
    case 'experience':
      return <ExperienceEntry item={data.experience[block.experienceIndex]} />;
    case 'education':
      return <EducationSection education={data.education} />;
  }
}

export function ResumeDocument({ data }: ResumeDocumentProps) {
  const blocks = useMemo(() => buildAtomicBlocks(data), [data]);
  const blockMap = useMemo(() => new Map(blocks.map((b) => [b.id, b])), [blocks]);

  const blockRulerRef = useRef<HTMLDivElement>(null);
  const pageHeightRulerRef = useRef<HTMLDivElement>(null);

  const [pages, setPages] = useState<PageAllocation[]>(() => [
    { blockIds: blocks.map((b) => b.id), usedHeight: 0, fillRatio: 0, blockGap: 10.5 },
  ]);
  const [paginated, setPaginated] = useState(false);

  const measureAndPack = (markReady: boolean) => {
    const blockRuler = blockRulerRef.current;
    const pageHeightRuler = pageHeightRulerRef.current;
    if (!blockRuler || !pageHeightRuler) return;

    const rulerHeight = pageHeightRuler.getBoundingClientRect().height;
    const rulerWidth = blockRuler.getBoundingClientRect().width;
    // Ignore hidden states (e.g. @media print hiding both rulers)
    if (rulerHeight <= 0 || rulerWidth <= 0) return;

    const pageContentHeight = rulerHeight - SAFETY_BUFFER_PX;
    const blockGap = Number.parseFloat(getComputedStyle(blockRuler).rowGap) || 10.5;

    const measurements: BlockMeasurement[] = blocks.map((block) => {
      const el = blockRuler.querySelector<HTMLElement>(`[data-block-id="${block.id}"]`);
      return {
        id: block.id,
        height: el ? Math.ceil(el.getBoundingClientRect().height) : 0,
      };
    });

    const packed = packBlocks(measurements, pageContentHeight, blockGap);
    if (packed.length > 0) {
      setPages(packed);
      if (markReady) setPaginated(true);
    }
  };

  useLayoutEffect(() => {
    measureAndPack(false);
  }, [blocks]);

  useEffect(() => {
    let cancelled = false;
    let fontsReady = false;

    const run = () => {
      if (!cancelled) measureAndPack(fontsReady);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
        run();
      });
    } else {
      fontsReady = true;
      run();
    }

    const blockRuler = blockRulerRef.current;
    if (!blockRuler || typeof ResizeObserver === 'undefined')
      return () => {
        cancelled = true;
      };

    const observer = new ResizeObserver(run);
    observer.observe(blockRuler);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [blocks]);

  return (
    <main className={styles.shell} data-paginated={paginated ? 'true' : 'false'}>
      <div ref={pageHeightRulerRef} className={styles.pageHeightRuler} aria-hidden="true" />
      <div ref={blockRulerRef} className={styles.blockRuler} aria-hidden="true">
        {blocks.map((block) => (
          <div key={block.id} data-block-id={block.id}>
            {renderBlock(block, data)}
          </div>
        ))}
      </div>

      {pages.map((page, index) => (
        <PageSheet
          key={index}
          pageNumber={index + 1}
          totalPages={pages.length}
          blockGap={page.blockGap}
        >
          {page.blockIds.map((id) => {
            const block = blockMap.get(id);
            return block ? <div key={id}>{renderBlock(block, data)}</div> : null;
          })}
        </PageSheet>
      ))}
    </main>
  );
}
