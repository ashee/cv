import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function serveDevPdf(): Plugin {
  const pdfPath = resolve(import.meta.dirname, 'dist/cv.pdf');
  return {
    name: 'serve-dev-pdf',
    configureServer(server) {
      server.middlewares.use('/cv.pdf', (req, res) => {
        if (!existsSync(pdfPath)) {
          res.statusCode = 404;
          res.end('PDF not built yet');
          return;
        }
        res.setHeader('Content-Type', 'application/pdf');
        if (req.method === 'HEAD') {
          res.statusCode = 200;
          res.end();
          return;
        }
        res.end(readFileSync(pdfPath));
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serveDevPdf()],
});
