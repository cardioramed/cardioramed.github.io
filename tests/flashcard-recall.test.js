const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('function flashcardReviewStorageKey(');
const end = source.indexOf('\nfunction renderCard()', start);
assert.ok(start >= 0 && end > start);
let saved;
let syncs = 0;
const messages = [];
const context = {
  cards: [{ deck: 'Cardiology', front: 'Question', back: 'Answer' }],
  state: { lang: 'en' },
  window: { currentCardioraUser: { uid: 'user1' } },
  localStorage: {
    getItem() { return null; },
    setItem(key, value) { assert.equal(key, 'cm_flashcard_reviews_user1'); saved = value; },
  },
  scheduleCloudSync() { syncs++; },
  showToast(message) { messages.push(message); },
  console: { error() {} },
};
vm.runInNewContext(source.slice(start, end), context);

assert.equal(context.recordFlashcardRecall(0, 'again'), true);
assert.equal(JSON.parse(saved)[0].rating, 'again');
assert.equal(JSON.parse(saved)[0].front, 'Question');
assert.ok(!Number.isNaN(Date.parse(JSON.parse(saved)[0].reviewedAt)));
assert.equal(context.recordFlashcardRecall(0, 'good'), true);
assert.equal(JSON.parse(saved).length, 2);
const original = JSON.parse(saved);
const merged = context.mergeFlashcardReviews([original[0]], original);
assert.equal(merged.length, 2, 'local unsynced reviews are retained without duplicating synced reviews');
assert.equal(context.recordFlashcardRecall(0, 'invalid'), false);
assert.equal(context.recordFlashcardRecall(10, 'mastered'), false);
assert.equal(syncs, 2);
context.localStorage.setItem = () => { throw new Error('Storage full'); };
assert.equal(context.recordFlashcardRecall(0, 'mastered'), false);
assert.equal(context.flashcardReviews.at(-1).rating, 'good');
assert.match(messages[0], /Could not save/);
assert.equal(syncs, 2);
console.log('Flashcard recall checks passed.');
