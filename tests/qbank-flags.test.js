const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function extract(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start}`);
  return source.slice(first, last);
}
function element() {
  const classes = new Set();
  return {
    classList: {
      toggle(name, enabled) {
        if (enabled) classes.add(name);
        else classes.delete(name);
      },
      contains: (name) => classes.has(name),
    },
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(type, callback) { this[type] = callback; },
  };
}
const elements = { qbFlagBtn: element(), qbFlagList: element() };
const state = {
  activeBlock: { id: 'block-1', status: 'In progress' },
  questions: [{ correct: 'A' }, { correct: 'B' }, { correct: 'C' }],
  qIdx: 0,
  submitted: { 1: 'B' },
  blockHistory: [],
};
const cloudRecords = [];
const context = {
  state,
  document: { getElementById: (id) => elements[id] },
  window: { saveQbankBlockToCloud: (record) => cloudRecords.push(record) },
  renderBlockHistory() {},
  pruneBlockHistoryReviewData() {},
  scheduleCloudSync() {},
  renderQuestion() {},
};
vm.runInNewContext(`
${extract('function qbankFlaggedIndexes(', '\n// Question annotations')}
${extract('function saveCurrentBlockToHistory(', '\nfunction removeSavedBlock')}
${extract("document.getElementById('qbFlagBtn').addEventListener", "\ndocument.getElementById('qbPrevBtn')")}
`, context);

context.renderQbankFlags();
assert.equal(elements.qbFlagBtn.attributes['aria-pressed'], 'false');
assert.equal(elements.qbFlagList.classList.contains('hidden'), true);
elements.qbFlagBtn.click();
assert.deepEqual(Array.from(state.activeBlock.flaggedQuestions), [0], 'flag the current question');
assert.equal(elements.qbFlagBtn.attributes['aria-pressed'], 'true');
assert.match(elements.qbFlagList.innerHTML, /Q1/);
assert.deepEqual(Array.from(state.blockHistory[0].flaggedQuestions), [0], 'save flags in the block history');
assert.deepEqual(Array.from(cloudRecords[0].flaggedQuestions), [0], 'send flags with the saved block');
state.qIdx = 1;
elements.qbFlagBtn.click();
assert.deepEqual(Array.from(state.blockHistory[0].flaggedQuestions), [0, 1]);
elements.qbFlagList.click({ target: { closest: () => ({ getAttribute: () => '0' }) } });
assert.equal(state.qIdx, 0, 'flagged question navigation opens the selected question');
assert.equal(state.pickedOpt, null);
elements.qbFlagBtn.click();
assert.deepEqual(Array.from(state.blockHistory[0].flaggedQuestions), [1], 'unflagging updates saved progress');
state.activeBlock.paused = true;
context.renderQbankFlags();
assert.equal(elements.qbFlagBtn.disabled, true, 'a paused block cannot be modified');
elements.qbFlagBtn.click();
assert.deepEqual(Array.from(state.activeBlock.flaggedQuestions), [1]);
assert.deepEqual(Array.from(context.qbankFlaggedIndexes({ flaggedQuestions: [2, 1, 2, -1, 9, '0'] }, 3)), [1, 2]);
assert.deepEqual(Array.from(context.qbankFlaggedIndexes({}, 3)), [], 'older blocks without flags remain valid');
assert.match(source, /var flaggedQuestions = qbankFlaggedIndexes\(block, block\.questions\.length\)/, 'saved block review should identify flags');
console.log('Q-Bank flag checks passed.');
