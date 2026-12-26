const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.match(source, /<section id="view-pdfs" class="view-panel"><\/section>/, 'E Book view must be empty');
assert.equal((source.match(/navFreePdfs: 'E Book'/g) || []).length, 8, 'all language navigation labels use E Book');
assert.equal((source.match(/ctaFreePdfs: 'E Book'/g) || []).length, 8, 'all language overview shortcuts use E Book');
assert.match(source, /title="E Book"[\s\S]*?data-i18n="navFreePdfs">E Book<\/span>/);
assert.match(source, /var grid = document\.getElementById\("pdfsGrid"\);\s*if \(!grid\) return;/, 'legacy PDF rendering safely skips the cleared view');

console.log('E Book label and empty section checks passed.');
