export interface BlockMeasurement {
  id: string;
  height: number;
}

export interface PackOptions {
  maxBlockGap?: number;
  minStretchFill?: number;
}

export interface PageAllocation {
  blockIds: string[];
  usedHeight: number;
  fillRatio: number;
  blockGap: number;
}

export function packBlocks(
  blocks: BlockMeasurement[],
  pageContentHeight: number,
  blockGap: number,
  options: PackOptions = {},
): PageAllocation[] {
  if (blocks.length === 0) return [];

  const safeGap = Math.max(0, blockGap);
  const maxBlockGap = Math.max(safeGap, options.maxBlockGap ?? Math.round(safeGap * 2.2));
  const minStretchFill = options.minStretchFill ?? 0.72;

  if (pageContentHeight <= 0) {
    const usedHeight = blocks.reduce((sum, b) => sum + b.height, 0) + safeGap * (blocks.length - 1);
    return [{ blockIds: blocks.map((b) => b.id), usedHeight, fillRatio: 1, blockGap: safeGap }];
  }

  const pages: PageAllocation[] = [];
  let currentIds: string[] = [];
  let currentHeight = 0;

  const flush = () => {
    if (currentIds.length === 0) return;

    const baseFillRatio = currentHeight / pageContentHeight;
    const gapCount = currentIds.length - 1;
    let finalGap = safeGap;
    let finalHeight = currentHeight;

    if (gapCount > 0 && baseFillRatio >= minStretchFill && currentHeight < pageContentHeight) {
      const slack = pageContentHeight - currentHeight;
      const extraPerGap = Math.floor((slack / gapCount) * 10) / 10;
      finalGap = Math.min(maxBlockGap, Number((safeGap + extraPerGap).toFixed(1)));
      finalHeight = currentHeight + (finalGap - safeGap) * gapCount;
    }

    pages.push({
      blockIds: currentIds,
      usedHeight: finalHeight,
      fillRatio: finalHeight / pageContentHeight,
      blockGap: finalGap,
    });
    currentIds = [];
    currentHeight = 0;
  };

  for (const block of blocks) {
    if (currentIds.length === 0) {
      currentIds.push(block.id);
      currentHeight = block.height;
      continue;
    }

    const candidateHeight = currentHeight + safeGap + block.height;
    if (candidateHeight <= pageContentHeight) {
      currentIds.push(block.id);
      currentHeight = candidateHeight;
    } else {
      flush();
      currentIds.push(block.id);
      currentHeight = block.height;
    }
  }

  flush();
  return pages;
}
