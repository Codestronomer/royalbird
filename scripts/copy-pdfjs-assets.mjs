import { cp, mkdir, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

/**
 * Self-hosts the PDF.js worker and its cmaps/standard fonts under /public/pdfjs
 * so the reader does not depend on an external CDN at runtime.
 */
const require = createRequire(import.meta.url);
const pdfjsRoot = path.dirname(require.resolve('pdfjs-dist/package.json'));
const dest = path.join(process.cwd(), 'public', 'pdfjs');

await mkdir(dest, { recursive: true });
await copyFile(
  path.join(pdfjsRoot, 'build', 'pdf.worker.min.mjs'),
  path.join(dest, 'pdf.worker.min.mjs')
);
await cp(path.join(pdfjsRoot, 'cmaps'), path.join(dest, 'cmaps'), { recursive: true });
await cp(
  path.join(pdfjsRoot, 'standard_fonts'),
  path.join(dest, 'standard_fonts'),
  { recursive: true }
);

console.log('Copied PDF.js assets to public/pdfjs');
