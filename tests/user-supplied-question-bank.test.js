const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const start = source.indexOf('function normalizeOnlineQuestions(');
const end = source.indexOf('\nfunction balanceQbankAnswerPositions(', start);
assert.ok(start >= 0 && end > start);
const context = {};
vm.runInNewContext(source.slice(start, end), context);

for (const [prefix, file] of Object.entries({
  mrcp: 'mrcp.json', plab: 'plab.json', usmle: 'usmle.json', mbbs: 'college-mbbs.json',
})) {
  const pack = require(path.join(root, 'question-bank/packs', file));
  const imported = pack.questions.filter(q => q.contentOrigin === 'User-supplied educational draft');
  assert.equal(imported.length, 19, `${prefix}: all supplied questions are present`);
  for (let i = 3; i <= 21; i++) {
    const id = `${prefix}-${String(i).padStart(4, '0')}`;
    const q = imported.find(item => item.id === id);
    assert.ok(q, `${id}: question present in its exam pack`);
    assert.equal(q.verified_status, 'original_draft_needs_SME_review');
    assert.equal(q.reviewStatus, 'Cardiora Bank • accuracy under review');
    assert.match(q.ref, /No specific source supplied/);
    const normalized = context.normalizeOnlineQuestions([q], undefined, q.reviewStatus);
    assert.equal(normalized.length, 1, `${id}: accepted by the application`);
    assert.equal(normalized[0].stem, q.stem);
    assert.equal(normalized[0].correct, q.correct);
    assert.equal(normalized[0].options.length, 5);
    for (let option = 0; option < 5; option++) {
      assert.equal(normalized[0].options[option].text, q.options[option].text);
      assert.equal(normalized[0].options[option].why, q.options[option].why);
    }
  }
}
console.log('All 76 user-supplied questions are available as unreviewed drafts.');
