const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function sliceFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `Missing ${name}`);
  const end = source.indexOf('\n}', start);
  return source.slice(start, end + 2);
}

const start = source.indexOf('var PDF_INDEX_MAX_PAGES');
const end = source.indexOf('\nvar pdfWs = {', start);
assert.ok(start >= 0 && end > start, 'Missing PDF workspace helpers');

const sandbox = {};
vm.runInNewContext(
  `${sliceFunction('escapeHtml')}\n${source.slice(start, end)}\n` +
    'globalThis.api = { pdfBuildIndex, pdfBuildContext, pdfBuildAskPrompt, pdfFormatAnswer, pdfSearchPages, pdfProgressFingerprint, PDF_ASK_PROMPT_LIMIT };',
  sandbox,
);
const api = sandbox.api;

const pagesText = [
  'Heart failure causes pulmonary edema and orthopnea.',
  'Sepsis resuscitation uses norepinephrine and fluids.',
  'Renal tubular acidosis type 4 causes hyperkalemia.',
];
const index = api.pdfBuildIndex(pagesText, 5);
assert.equal(index.pages.length, 5, 'every page of the document is represented');
assert.equal(index.pages[4].indexed, false, 'pages beyond the extracted text are marked unindexed');

const retrieved = api.pdfBuildContext(index, 'What is the norepinephrine target in sepsis?', 0);
assert.deepEqual(Array.from(retrieved, (item) => item.number), [1, 2], 'the viewed page is included first, followed by related pages only');

const longIndex = api.pdfBuildIndex(['sepsis '.repeat(8000), 'sepsis fluids'], 2);
const longContext = api.pdfBuildContext(longIndex, 'sepsis', 0);
const prompt = api.pdfBuildAskPrompt('Lecture.pdf', 1, 'What is sepsis?', longContext);
assert.ok(prompt.length <= api.PDF_ASK_PROMPT_LIMIT, 'large pages stay within the Worker prompt limit');

const answer = api.pdfFormatAnswer(
  'Sepsis needs fluids [p. 2]. Invented claim [p. 9]. <img src=x onerror=alert(1)>',
  [{ number: 2, text: 'Sepsis resuscitation uses norepinephrine and fluids.' }],
  'What is needed?',
  'Lecture.pdf',
);
assert.match(answer, /data-ws-page="2"/, 'supplied page citations become navigation buttons');
assert.doesNotMatch(answer, /data-ws-page="9"|\[p\. 9\]/, 'citations to pages not supplied are removed');
assert.doesNotMatch(answer, /<img/, 'model output is escaped');
assert.match(api.pdfFormatAnswer('General answer.', [], 'q', 'x'), /No page citations/, 'uncited answers are labelled as unverified');

const matches = api.pdfSearchPages(index, 'HYPERKALEMIA');
assert.deepEqual(Array.from(matches, (item) => item.number), [3], 'search is case-insensitive and returns the matching page');
assert.match(matches[0].snippet, /hyperkalemia/i, 'search results include the matching text');
assert.deepEqual(Array.from(api.pdfSearchPages(index, 'a')), [], 'single-character searches are ignored');

assert.equal(api.pdfProgressFingerprint('Lecture.pdf', 1234, 12), 'Lecture.pdf|1234|12', 'progress is keyed by file name, size and page count');

console.log('PDF Ask This Page retrieval and citation checks passed.');
