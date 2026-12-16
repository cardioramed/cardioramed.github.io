const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('function qbValidHighlights(');
const end = source.indexOf('\nfunction qbDrawAnnotations()', start);
assert.ok(start >= 0 && end > start, 'question annotation rendering must exist');

class Element {
  constructor(text = '') {
    this.textContent = text;
    this.style = {};
    this.children = [];
  }
  replaceChildren(fragment) {
    this.children = fragment.children;
  }
}
const context = {
  qbAnnotationColors: {
    yellow: { highlight: '#fef08a' },
    green: { highlight: '#bbf7d0' },
  },
  document: {
    createDocumentFragment: () => ({
      children: [],
      appendChild(child) { this.children.push(child); },
    }),
    createTextNode: (text) => ({ textContent: text }),
    createElement: (tag) => Object.assign(new Element(), { tag }),
  },
};
vm.runInNewContext(source.slice(start, end), context);

const stem = new Element('Chest pain and fever');
context.qbPaintHighlights(stem, [
  { start: 6, end: 10, color: 'green' },
  { start: 0, end: 5, color: 'yellow' },
  { start: -1, end: 50, color: 'yellow' },
  { start: 11, end: 14, color: 'invalid' },
]);
assert.deepEqual(
  stem.children.filter((child) => child.tag === 'mark').map((child) => child.textContent),
  ['Chest', 'pain'],
  'valid highlights should be rendered in text order',
);
assert.equal(stem.children.map((child) => child.textContent).join(''), 'Chest pain and fever');
assert.equal(stem.children.find((child) => child.textContent === 'pain').style.backgroundColor, '#bbf7d0');

const highlightStart = source.indexOf('function highlightQbankSelection()');
const highlightEnd = source.indexOf('\nfunction qbAnnotationPoint(', highlightStart);
assert.ok(highlightStart >= 0 && highlightEnd > highlightStart, 'selection highlighting must exist');
const selectionText = 'Chest pain and fever';
const field = { textContent: selectionText, contains: () => true };
const annotations = {
  highlights: { stem: [{ start: 0, end: 10, color: 'yellow' }] },
};
Object.assign(context, {
  qbAnnotationData: () => annotations,
  qbAnnotationFields: () => [{ name: 'stem', element: field }],
  window: {
    getSelection: () => ({
      rangeCount: 1,
      isCollapsed: false,
      getRangeAt: () => ({ startContainer: {}, endContainer: {}, startOffset: 6, toString: () => 'pain' }),
      removeAllRanges() {},
    }),
  },
  saveQbankAnnotations() {},
  renderQuestion() {},
  showToast: (message) => { throw new Error(message); },
});
context.document.createRange = () => ({
  selectNodeContents() {},
  setEnd() {},
  toString: () => 'Chest ',
});
context.document.getElementById = () => ({ value: 'green' });
vm.runInNewContext(source.slice(highlightStart, highlightEnd), context);
context.highlightQbankSelection();
assert.deepEqual(
  JSON.parse(JSON.stringify(annotations.highlights.stem)),
  [{ start: 0, end: 6, color: 'yellow' }, { start: 6, end: 10, color: 'green' }],
  'recolouring a selection should preserve the unselected part of an existing highlight',
);
assert.match(source, /cardioramed_qb_annotations_v1:/, 'annotations should use a separate tab-scoped storage key');
assert.match(source, /qbAnnotationCanvas\.addEventListener\('pointerdown'/, 'pencil should support pointer input');
assert.match(source, /qbAnnotationCanvas\.addEventListener\('pointercancel'/, 'interrupted strokes should be saved');
console.log('Q-Bank annotation checks passed.');
