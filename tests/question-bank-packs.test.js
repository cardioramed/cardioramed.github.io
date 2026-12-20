const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = require(path.join(root, 'question-bank/manifest.json'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const specialties = new Set([...html.matchAll(/<option value="([^"]+)">[^<]*<\/option>/g)].map((match) => match[1]));
const difficulties = new Set([...html.matchAll(/data-diff="([^"]+)"/g)].map((match) => match[1]));
const stems = new Set();
const normalize = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');

for (const [style, file] of Object.entries(manifest.packFiles)) {
  const pack = require(path.join(root, file));
  assert.equal(pack.examStyle, style);
  assert.equal(pack.status, 'ai-draft-accuracy-under-review');
  assert.equal(pack.clinicalReview.status, 'pending');
  assert.equal(pack.questions.length, manifest.availableByExamStyle[style]);
  const ids = new Set();
  for (const question of pack.questions) {
    const label = `${style}: ${question.id}`;
    assert.ok(question.id && !ids.has(question.id), `${label}: missing or duplicate ID`);
    ids.add(question.id);
    const stem = normalize(question.stem);
    assert.ok(stem && !stems.has(stem), `${label}: missing or duplicate stem`);
    stems.add(stem);
    assert.ok(specialties.has(question.specialty), `${label}: unknown specialty`);
    assert.ok(difficulties.has(question.difficulty), `${label}: unknown difficulty`);
    assert.ok(normalize(question.topic) && normalize(question.pearl) && normalize(question.ref), `${label}: missing topic, pearl or source`);
    assert.match(question.correct, /^[A-E]$/, `${label}: invalid answer`);
    assert.equal(question.options.length, 5, `${label}: expected five options`);
    assert.deepEqual(question.options.map((option) => option.letter), ['A', 'B', 'C', 'D', 'E'], `${label}: invalid option letters`);
    assert.equal(new Set(question.options.map((option) => normalize(option.text))).size, 5, `${label}: duplicate options`);
    assert.ok(question.options.every((option) => normalize(option.text) && normalize(option.why)), `${label}: missing option or explanation`);
    assert.equal(new Set(question.options.map((option) => normalize(option.why))).size, 5, `${label}: duplicate explanations`);
  }
  assert.equal(pack.questionCount, pack.questions.length, `${style}: questionCount metadata is stale`);
  const uploadedBatchSizes = {
    'College/MBBS': 12,
    'USMLE': 13,
    'PLAB': 12,
    'MRCP': 13,
  };
  const uploadedBatch = pack.questions.filter((question) => typeof question.sourceId === 'string').slice(-uploadedBatchSizes[style]);
  assert.equal(uploadedBatch.length, uploadedBatchSizes[style], `${style}: uploaded batch count is incorrect`);
  assert.ok(uploadedBatch.every((question) => question.difficulty === 'Very Hard'), `${style}: uploaded batch must match Very Hard level`);
}
console.log('Question bank pack checks passed; new drafts remain subject to medical accuracy and source review.');
