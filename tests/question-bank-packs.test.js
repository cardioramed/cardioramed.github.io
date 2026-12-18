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
  const difficultyCounts = new Map([...difficulties].map((difficulty) => [difficulty, 0]));
  for (const question of pack.questions) {
    const label = `${style}: ${question.id}`;
    assert.ok(question.id && !ids.has(question.id), `${label}: missing or duplicate ID`);
    ids.add(question.id);
    const stem = normalize(question.stem);
    assert.ok(stem && !stems.has(stem), `${label}: missing or duplicate stem`);
    stems.add(stem);
    assert.ok(specialties.has(question.specialty), `${label}: unknown specialty`);
    assert.ok(difficulties.has(question.difficulty), `${label}: unknown difficulty`);
    difficultyCounts.set(question.difficulty, difficultyCounts.get(question.difficulty) + 1);
    assert.ok(normalize(question.topic) && normalize(question.pearl) && normalize(question.ref), `${label}: missing topic, pearl or source`);
    assert.match(question.correct, /^[A-E]$/, `${label}: invalid answer`);
    assert.equal(question.options.length, 5, `${label}: expected five options`);
    assert.deepEqual(question.options.map((option) => option.letter), ['A', 'B', 'C', 'D', 'E'], `${label}: invalid option letters`);
    assert.equal(new Set(question.options.map((option) => normalize(option.text))).size, 5, `${label}: duplicate options`);
    assert.ok(question.options.every((option) => normalize(option.text) && normalize(option.why)), `${label}: missing option or explanation`);
    assert.equal(new Set(question.options.map((option) => normalize(option.why))).size, 5, `${label}: duplicate explanations`);
  }
  const counts = [...difficultyCounts.values()];
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `${style}: difficulty counts are unbalanced`);
}
console.log('Question bank pack checks passed; medical accuracy and sources still require review.');
