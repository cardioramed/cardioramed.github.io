const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = require(path.join(root, 'question-bank/manifest.json'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const specialties = new Set([...html.matchAll(/<option value="([^"]+)">[^<]*<\/option>/g)].map((match) => match[1]));
const difficulties = new Set(['Easy', 'Medium', 'Hard', 'Very Hard']);
assert.equal(manifest.targetTotal, 2000, 'Cardiora Bank target remains 2,000 questions');
for (const style of Object.keys(manifest.packFiles)) {
  assert.equal(manifest.targetByExamStyle[style], 500, style + ': target is 500 questions');
  assert.equal(manifest.imageTargetByExamStyle[style], 350, style + ': image target is 70 percent');
  assert.ok(Number.isInteger(manifest.imageAvailableByExamStyle[style]), style + ': actual image availability is tracked');
}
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
  const imageCount = pack.questions.filter((question) => question.medicalImage && question.medicalImage.url).length;
  assert.equal(imageCount, manifest.imageAvailableByExamStyle[style], style + ': image availability metadata is stale');
  for (const question of pack.questions) {
    if (!question.medicalImage) continue;
    const image = question.medicalImage;
    assert.match(image.url, /^https:\/\//, style + ': image URL must use HTTPS');
    assert.match(image.source, /^https:\/\//, style + ': source page must use HTTPS');
    assert.match(image.licenseUrl, /^https:\/\//, style + ': licence URL must use HTTPS');
    assert.ok(image.license && image.title, style + ': image licence and title are required');
    assert.ok(['CC0 1.0', 'CC BY 4.0', 'Public Domain', 'Public Domain Mark'].includes(image.license), style + ': only CC0, public domain or CC BY 4.0 images are accepted');
    assert.ok(image.licenseUrl.includes('/publicdomain/zero/1.0/') || image.licenseUrl.includes('/licenses/by/4.0/') || image.licenseUrl.includes('/publicdomain/mark/'), style + ': licence URL must match an allowed licence');
  }
}
console.log('Question bank pack checks passed; new drafts remain subject to medical accuracy and source review.');
