const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const openingScripts = [...source.matchAll(/<script\b/gi)].length;
const closingScripts = [...source.matchAll(/<\/script\s*>/gi)].length;

assert.equal(closingScripts, openingScripts, 'every script element must be closed');
assert.match(source, /<\/body>\s*<\/html>\s*$/i, 'the HTML document must be complete');
const contact = source.match(/contact: \{\s*title: 'Contact Us',\s*body: '([^']*)'/);
assert.ok(contact, 'contact content exists');
assert.match(contact[1], /href="https:\/\/www\.instagram\.com\/cardioramed\?bqrl=aG5nbGt1Y2J3dDVt&amp;utm_source=qr"[^>]*>Instagram<\/a>/);
assert.match(contact[1], /href="https:\/\/www\.facebook\.com\/share\/1cA8F9UMNn\/\?mibextid=wwXIfr"[^>]*>Facebook<\/a>/);
assert.match(source, /ctaQbank: 'ابدأ بنك الأسئلة', ctaCases:/, 'Arabic Q-Bank CTA omits the daily-free-questions phrase');

console.log('HTML document structure checks passed.');
