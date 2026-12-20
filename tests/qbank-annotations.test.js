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
const toolbar = source.slice(source.indexOf('<div id="qbAnnotationToolbar"'), source.indexOf('<div id="qbAnnotationSurface"'));
assert.equal((toolbar.match(/<(?:button|select)\b/g) || []).length, 4, 'toolbar should have four controls');
assert.doesNotMatch(toolbar, /qbAnnotationSelect|qbAnnotationUndo/, 'toolbar should not add extra buttons');

const controlsStart = source.indexOf('function setQbankAnnotationMode(mode)');
const controlsEnd = source.indexOf("\nif (typeof ResizeObserver", controlsStart);
assert.ok(controlsStart >= 0 && controlsEnd > controlsStart, 'annotation interaction handlers must exist');
const handlers = {};
const controls = {};
for (const name of ['qbAnnotationHighlight', 'qbAnnotationPencil', 'qbAnnotationClear']) {
  controls[name] = { addEventListener: (type, callback) => { handlers[name + ':' + type] = callback; } };
}
controls.qbAnnotationColor = { value: 'green' };
const strokes = { highlights: {}, strokes: [] };
const scrolling = [];
let selection = { isCollapsed: true };
let scheduled;
let highlightsApplied = 0;
const controlContext = {
  document: {
    getElementById: (name) => controls[name],
    addEventListener: (type, callback) => { handlers['document:' + type] = callback; },
  },
  window: {
    getSelection: () => selection,
    confirm: () => true,
    scrollBy: (x, y) => scrolling.push(y),
  },
  qbAnnotationCanvas: {
    addEventListener: (type, callback) => { handlers['canvas:' + type] = callback; },
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  },
  qbAnnotationSurface: { addEventListener: (type, callback) => { handlers['surface:' + type] = callback; } },
  qbAnnotationMode: 'select',
  qbAnnotationTouches: new Map(),
  qbAnnotationScrolling: false,
  qbAnnotationScrollY: null,
  qbAnnotationDrawing: null,
  qbHighlightTimer: null,
  qbSelectingText: false,
  qbHighlightTouchActive: false,
  qbHighlightPenSelection: false,
  state: { activeBlock: { id: 'test' }, qIdx: 0 },
  qbAnnotationData: () => strokes,
  qbAnnotationFields: () => [],
  qbAnnotationPoint: (event) => ({ x: event.clientX / 100, y: event.clientY / 100 }),
  qbDrawAnnotations() {},
  saveQbankAnnotations() {},
  renderQbankAnnotations() {},
  renderQuestion() {},
  highlightQbankSelection() { highlightsApplied++; },
  clearTimeout() {},
  setTimeout(callback, delay) { scheduled = { callback, delay }; },
  showToast: (message) => { throw new Error(message); },
};
vm.runInNewContext(source.slice(controlsStart, controlsEnd), controlContext);
handlers['qbAnnotationHighlight:click']();
assert.equal(controlContext.qbAnnotationMode, 'highlight');
const selectedNode = {};
selection = { isCollapsed: false, rangeCount: 1, getRangeAt: () => ({ startContainer: selectedNode, endContainer: selectedNode }) };
controlContext.qbAnnotationFields = () => [{ element: { contains: (node) => node === selectedNode } }];
handlers['surface:pointerdown']({ pointerType: 'mouse' });
handlers['document:selectionchange']();
assert.equal(scheduled, undefined, 'highlighting should wait for the user to finish selecting');
handlers['document:pointerup']();
assert.equal(scheduled.delay, 0, 'completed selections should be highlighted without a delay');
scheduled.callback();
assert.equal(highlightsApplied, 1, 'selection should be highlighted without a second click');
scheduled = undefined;
handlers['surface:pointerdown']({ pointerType: 'touch' });
handlers['document:touchstart']();
handlers['document:selectionchange']();
handlers['document:pointercancel']();
handlers['document:selectionchange']();
assert.equal(scheduled, undefined, 'touch selection should not be highlighted while the finger is down');
handlers['document:touchend']({ touches: [] });
assert.equal(scheduled.delay, 0, 'completed touch selection should be highlighted immediately');
let previousTimer = scheduled;
handlers['document:touchstart']();
previousTimer.callback();
assert.equal(highlightsApplied, 1, 'a pending highlight must not fire while adjusting touch selection');
handlers['document:touchend']({ touches: [] });
scheduled.callback();
assert.equal(highlightsApplied, 2, 'the completed touch selection should be highlighted');
scheduled = undefined;
selection = { isCollapsed: true };
handlers['surface:pointerdown']({ pointerType: 'touch' });
handlers['document:touchstart']();
handlers['document:touchend']({ touches: [] });
assert.equal(scheduled, undefined, 'an empty selection does not apply a highlight');
selection = { isCollapsed: false, rangeCount: 1, getRangeAt: () => ({ startContainer: selectedNode, endContainer: selectedNode }) };
handlers['document:selectionchange']();
assert.equal(scheduled.delay, 0, 'a selection reported after touchend is highlighted immediately');
scheduled.callback();
assert.equal(highlightsApplied, 3);
scheduled = undefined;
handlers['surface:pointerdown']({ pointerType: 'pen' });
handlers['document:touchstart']({ changedTouches: [{ touchType: 'stylus' }] });
handlers['document:selectionchange']();
assert.equal(scheduled, undefined, 'Apple Pencil selection should not highlight while the pencil is down');
handlers['document:pointercancel']();
handlers['document:touchend']({ touches: [] });
assert.equal(scheduled.delay, 1500, 'Apple Pencil selection should allow time for adjustment');
handlers['surface:pointerdown']({ pointerType: 'touch' });
handlers['document:touchstart']({ changedTouches: [{ touchType: 'direct' }] });
handlers['document:touchend']({ touches: [] });
assert.equal(scheduled.delay, 1500, 'adjusting selection handles should retain the Apple Pencil delay');
scheduled.callback();
assert.equal(highlightsApplied, 4);
handlers['surface:pointerdown']({ pointerType: 'mouse' });
handlers['document:pointerup']();
assert.equal(scheduled.delay, 0, 'mouse selections should remain immediate after using Apple Pencil');
selection = { isCollapsed: true };
handlers['qbAnnotationPencil:click']();
assert.equal(controlContext.qbAnnotationMode, 'pencil', 'pencil button activates drawing');
function touch(type, id, y) {
  handlers['canvas:' + type]({ pointerType: 'touch', pointerId: id, button: 0, clientX: 10, clientY: y, preventDefault() {} });
}
touch('pointerdown', 1, 80);
touch('pointerdown', 2, 90);
touch('pointermove', 1, 60);
touch('pointermove', 2, 70);
touch('pointerup', 1, 60);
touch('pointerup', 2, 70);
assert.equal(scrolling.reduce((a, b) => a + b, 0), 20, 'two-finger movement should scroll in pencil mode');
assert.equal(strokes.strokes.length, 0, 'scrolling should not leave an accidental pencil mark');
handlers['qbAnnotationPencil:click']();
assert.equal(controlContext.qbAnnotationMode, 'select', 'tapping the active pencil should restore normal scrolling');
console.log('Q-Bank annotation checks passed.');
