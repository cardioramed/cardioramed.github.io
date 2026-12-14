const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const openingScripts = [...source.matchAll(/<script\b/gi)].length;
const closingScripts = [...source.matchAll(/<\/script\s*>/gi)].length;

assert.equal(closingScripts, openingScripts, 'every script element must be closed');
assert.match(source, /<\/body>\s*<\/html>\s*$/i, 'the HTML document must be complete');

console.log('HTML document structure checks passed.');
