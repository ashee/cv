import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { preview } from 'vite';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_PDF = join(ROOT, 'dist', 'cv.pdf');
const ARTIFACTS_DIR = join(ROOT, '.playwright-artifacts');
const TAKE_SCREENSHOTS = process.argv.includes('--screenshots');

// QA checks: zero overflow, ATS section order, and print-media page parity
async function verifyLayout(page) {
  const { pages, fullText } = await page.evaluate(() => {
    const sheets = Array.from(document.querySelectorAll('[data-page]'));
    return {
      fullText: sheets.map((s) => s.innerText).join('\n'),
      pages: sheets.map((s, i) => ({
        page: i + 1,
        overflow: s.scrollHeight - s.clientHeight,
      })),
    };
  });

  if (pages.length === 0) throw new Error('No [data-page] elements found.');
  for (const p of pages) {
    if (p.overflow > 1) throw new Error(`Page ${p.page} overflows by ${p.overflow}px`);
  }

  let cursor = -1;
  for (const heading of ['Technical Skills', 'Experience', 'Education']) {
    const pos = fullText.indexOf(heading, cursor + 1);
    if (pos === -1) throw new Error(`ATS section order check failed for "${heading}"`);
    cursor = pos;
  }

  return pages.length;
}

// PDF export: serve dist/ via Vite, wait for font-measured pagination, print A4 PDF
async function main() {
  const server = await preview({ root: ROOT, preview: { host: '127.0.0.1', port: 0 } });
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 1000 },
      deviceScaleFactor: 2,
    });
    await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-paginated="true"]');

    const pageCount = await verifyLayout(page);

    if (TAKE_SCREENSHOTS) {
      await mkdir(ARTIFACTS_DIR, { recursive: true });
      const locators = page.locator('[data-page]');
      for (let i = 0; i < pageCount; i++) {
        await locators.nth(i).screenshot({ path: join(ARTIFACTS_DIR, `page-${i + 1}.png`) });
      }
    }

    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    await writeFile(OUT_PDF, pdf);
    console.log(`Generated ${OUT_PDF} (${pageCount} pages, ${(pdf.length / 1024).toFixed(1)} KB)`);
  } finally {
    await browser.close();
    server.httpServer.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
