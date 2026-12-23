const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('var guestHistoryMessages = {');
const end = source.indexOf('\nloadGuestQuota();', start);
assert.ok(start >= 0 && end > start);
const storage = {};
const messages = [];
const state = {
  lang: 'en',
  qHistory: Array.from({ length: 205 }, (_, i) => ({ id: i })),
  caseHistory: [{ isRight: false }],
  twinHistory: [{ source: 'case', confidence: 'high', matchesSuggestion: false }],
  blockHistory: [{ id: 'block' }],
};
const context = {
  state,
  localStorage: {
    getItem: (key) => storage[key] || null,
    setItem: (key, value) => { storage[key] = value; },
  },
  showToast: (message) => messages.push(message),
  console: { error() {} },
};
vm.runInNewContext(source.slice(start, end), context);
context.saveGuestLearningHistory();
assert.equal(JSON.parse(storage.cm_guest_learning_history).qHistory.length, 200);
state.qHistory = [];
state.blockHistory = [];
state.twinHistory = [];
context.loadGuestLearningHistory();
assert.equal(state.qHistory[0].id, 5);
assert.equal(state.blockHistory[0].id, 'block');
assert.equal(state.twinHistory[0].source, 'case');
context.localStorage.setItem = () => { throw new Error('storage full'); };
context.saveGuestLearningHistory();
assert.match(messages[0], /could not be saved/i);
console.log('Guest learning history checks passed.');
