const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `Missing ${startMarker}`);
  return source.slice(start, end);
}

const context = {};
vm.runInNewContext(
  `${extract('function parseOnlineJson(', '\nfunction normalizeOnlineQuestions(')}\n` +
    `${extract('function normalizePdfStudySummary(', '\nfunction buildEnginePack(')}\n` +
    'globalThis.normalizePdfStudySummary = normalizePdfStudySummary;',
  context,
);

const structured = context.normalizePdfStudySummary(JSON.stringify({
  coreConcepts: ['Core fact one'],
  examPearls: ['A useful exam distinction'],
  commonPitfalls: ['A common mix-up'],
  selfCheck: [{ question: 'What distinguishes them?', answer: 'The defining feature.' }],
  confusionPairs: [{
    conceptA: 'Type 1 RTA',
    conceptB: 'Type 4 RTA',
    distinction: 'Type 1 causes hypokalemia; Type 4 causes hyperkalemia.',
    checkQuestion: 'Which type is associated with hyperkalemia?',
    answerWhy: 'Type 4 is associated with hyperkalemia.',
  }],
}));
assert.deepEqual(JSON.parse(JSON.stringify(structured)), {
  coreConcepts: ['Core fact one'],
  examPearls: ['A useful exam distinction'],
  commonPitfalls: ['A common mix-up'],
  selfCheck: [{ question: 'What distinguishes them?', answer: 'The defining feature.' }],
  confusionPairs: [{
    conceptA: 'Type 1 RTA',
    conceptB: 'Type 4 RTA',
    distinction: 'Type 1 causes hypokalemia; Type 4 causes hyperkalemia.',
    checkQuestion: 'Which type is associated with hyperkalemia?',
    answerWhy: 'Type 4 is associated with hyperkalemia.',
  }],
});

const bounded = context.normalizePdfStudySummary(JSON.stringify({
  coreConcepts: Array.from({ length: 9 }, (_, index) => `Core ${index}`),
  confusionPairs: Array.from({ length: 6 }, () => ({
    conceptA: 'A'.repeat(200),
    conceptB: 'Concept B',
    distinction: 'Distinctive detail',
    checkQuestion: 'Question',
    answerWhy: 'Answer',
  })),
}));
assert.equal(bounded.coreConcepts.length, 6, 'cap generated concept lists');
assert.equal(bounded.confusionPairs.length, 4, 'cap generated comparisons');
assert.equal(bounded.confusionPairs[0].conceptA.length, 160, 'bound generated text');

const legacy = context.normalizePdfStudySummary('- First important point\n- Second important point');
assert.deepEqual(Array.from(legacy.coreConcepts), ['First important point', 'Second important point']);
assert.deepEqual(Array.from(legacy.confusionPairs), [], 'omit unsupported comparisons from plain-text summaries');

assert.match(source, /Confusion Finder/, 'render the concept comparison feature');
assert.match(source, /Only include confusion pairs when both concepts and a meaningful distinction are explicitly supported in the notes/);
assert.match(source, /escapeHtml\(pair\.conceptA\)/, 'escape model output before rendering');
assert.match(source, /data:currentPack|currentPack: currentPack \|\| null/, 'persist generated study packs');

console.log('PDF structured summary and Confusion Finder checks passed.');
