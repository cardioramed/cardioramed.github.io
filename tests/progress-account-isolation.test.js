const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('window.hydrateCardioraProgressSnapshot = function');
const end = source.indexOf('\nwindow.applyQbankCloudHistory', start);
assert.ok(start >= 0 && end > start);
let stopped = 0;
const context = {
  state: {
    qHistory: [{ stem: 'guest' }], caseHistory: [{ title: 'guest' }],
    blockHistory: [{ id: 'guest' }], questions: [{ stem: 'guest' }],
    activeBlock: { id: 'guest' }, submitted: { 0: 'A' }, score: 1, attempted: 1, twinHistory: [{ source: 'case' }],
  },
  window: { __cardioraBlockHistory: [{ id: 'guest' }] },
  document: { getElementById: () => null },
  localStorage: { setItem() {} },
  I18N: {}, stats: {}, console,
  refreshAiQuestionWindow() {}, stopQbankTimer() { stopped++; },
  resetCaseTwin() {},
  renderBlockHistory() {}, renderQuestion() {}, renderWeakness() {}, renderCard() {}, syncQuotas() {},
  mergeFlashcardReviews: () => [], loadFlashcardReviews: () => [], flashcardReviewStorageKey: () => 'reviews',
};
vm.runInNewContext(source.slice(start, end), context);
context.window.hydrateCardioraProgressSnapshot({});
assert.equal(context.state.qHistory.length, 0);
assert.equal(context.state.caseHistory.length, 0);
assert.equal(context.state.twinHistory.length, 0);
assert.equal(context.state.blockHistory.length, 0);
assert.equal(context.window.__cardioraBlockHistory.length, 0);
assert.equal(context.state.questions.length, 0);
assert.equal(context.state.activeBlock, null);
assert.equal(context.state.score, 0);
assert.equal(stopped, 1);
console.log('Account progress isolation checks passed.');
