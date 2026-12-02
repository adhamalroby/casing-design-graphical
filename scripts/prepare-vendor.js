'use strict';
// Copies the PDF reader, the spreadsheet reader and the OCR engine (with its English data)
// from node_modules into app/vendor, so the desktop app works fully offline.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const nm = (...p) => path.join(root, 'node_modules', ...p);
const out = (...p) => path.join(root, 'app', 'vendor', ...p);

function copy(from, to) {
  if (!fs.existsSync(from)) {
    const dir = path.dirname(from);
    console.error('\nMissing file: ' + from);
    if (fs.existsSync(dir)) console.error('Files found in ' + dir + ':\n  ' + fs.readdirSync(dir).join('\n  '));
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  console.log('  ' + path.relative(root, to));
}

console.log('Preparing app/vendor ...');
copy(nm('pdfjs-dist', 'build', 'pdf.min.js'), out('pdf.min.js'));
copy(nm('pdfjs-dist', 'build', 'pdf.worker.min.js'), out('pdf.worker.min.js'));
copy(nm('xlsx', 'dist', 'xlsx.full.min.js'), out('xlsx.full.min.js'));
copy(nm('tesseract.js', 'dist', 'tesseract.min.js'), out('tesseract', 'tesseract.min.js'));
copy(nm('tesseract.js', 'dist', 'worker.min.js'), out('tesseract', 'worker.min.js'));

const core = nm('tesseract.js-core');
const coreFiles = fs.readdirSync(core).filter((f) => /^tesseract-core.*\.(js|wasm)$/.test(f));
if (!coreFiles.length) { console.error('No tesseract-core files found in ' + core); process.exit(1); }
coreFiles.forEach((f) => copy(path.join(core, f), out('tesseract', f)));

// English recognition data (4.0.0_best_int is the folder used by tesseract.js)
const dataDir = nm('@tesseract.js-data', 'eng');
let gz = null;
(function find(d) {
  if (gz || !fs.existsSync(d)) return;
  fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) find(p);
    else if (!gz && e.name === 'eng.traineddata.gz' && /best_int/.test(p)) gz = p;
  });
})(dataDir);
if (!gz) { console.error('eng.traineddata.gz (best_int) not found under ' + dataDir); process.exit(1); }
copy(gz, out('tessdata', 'eng.traineddata.gz'));
console.log('Done.');
