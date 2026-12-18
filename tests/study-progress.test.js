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
const context = {};
vm.runInNewContext(
  extract('function buildPersonalStudyPlan(', '\nvar personalStudyPlanRecommendations') +
  extract('function buildStudyProgressData(', '\nfunction renderStudyProgress()'),
  context,
);
const empty = context.buildStudyProgressData([], []);
assert.equal(empty.answered, 0);
assert.equal(empty.blocks.length, 0);
assert.equal(empty.weak.length, 0);
const history = [
  ...Array(201).fill({ specialty: 'Cardiology', topic: 'Old', isRight: true }),
  ...Array(3).fill({ specialty: 'Cardiology', topic: 'Heart failure', isRight: false }),
  { specialty: 'Cardiology', topic: 'Heart failure', isRight: true },
  { specialty: 'Cardiology', topic: 'Other', isRight: false },
];
const blocks = [
  { status: 'In progress', score: 2, total: 4, completedAt: '2025-01-01' },
  { status: 'Completed', score: null, total: 4, completedAt: '2025-01-01' },
  { status: 'Completed', score: 2, total: 4, completedAt: 'invalid' },
  { status: 'Ended early', score: 1, total: 4, endedAt: '2025-02-01' },
  { status: 'Completed', score: 3, total: 4, completedAt: '2025-01-01' },
];
const result = context.buildStudyProgressData(history, blocks);
assert.equal(result.answered, 200);
assert.equal(result.weak.length, 1);
assert.equal(result.weak[0].topic, 'Heart failure');
assert.equal(result.weak[0].correct, 1);
assert.equal(result.weak[0].total, 4);
assert.equal(result.missed.length, 4);
assert.equal(result.blocks.length, 2);
assert.equal(result.blocks[0].score, 3);
assert.equal(result.blocks[1].score, 1);
const cases = [
  { specialty: 'Cardiology', topic: 'Heart failure', topicVerified: true, attemptId: 'case-1', isRight: false },
  { specialty: 'Cardiology', topic: 'Heart failure', topicVerified: true, attemptId: 'case-1', isRight: true },
  { specialty: 'Cardiology', topic: 'Heart failure', topicVerified: false, attemptId: 'case-2', isRight: false },
];
const combined = context.buildStudyProgressData(history, blocks, cases, [
  { rating: 'again' }, { rating: 'good' }, { rating: 'other' },
]);
assert.equal(combined.weak[0].total, 5, 'one verified case attempt contributes once');
assert.equal(combined.weak[0].qbankTotal, 4);
assert.equal(combined.weak[0].caseTotal, 1);
assert.equal(combined.answered, 200, 'case outcomes do not inflate Q-Bank totals');
assert.equal(combined.recall.again, 1);
assert.equal(combined.recall.good, 1);
assert.equal(combined.recall.mastered, 0);
console.log('Study progress data checks passed.');
