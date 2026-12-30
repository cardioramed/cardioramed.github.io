const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'question-bank/image-curation-manifest.json'), 'utf8'));
const packPaths = {
  'College/MBBS': 'college-mbbs.json',
  'USMLE': 'usmle.json',
  'PLAB': 'plab.json',
  'MRCP': 'mrcp.json'
};
assert.equal(manifest.totalTargets, 20, 'The first curated batch contains 20 image targets');
assert.equal(manifest.targets.length, 20, 'Manifest target count matches its entries');
assert.equal(manifest.status, 'curated-search-targets-awaiting-verified-assets', 'Targets are not misrepresented as verified image files');

for (const target of manifest.targets) {
  const packPath = path.join(root, 'question-bank', 'packs', packPaths[target.examStyle]);
  assert.ok(fs.existsSync(packPath), 'Question pack exists for ' + target.examStyle);
  const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  const question = pack.questions.find(q => q.id === target.questionId);
  assert.ok(question, 'Curated question exists: ' + target.questionId);
  assert.equal(question.imageBased, true, 'Question is marked image-based: ' + target.questionId);
  assert.equal(question.imageQuery, target.imageQuery, 'Question search query matches manifest: ' + target.questionId);
  assert.equal(question.imageModality, target.modality, 'Question modality matches manifest: ' + target.questionId);
  assert.equal(target.status, 'query-curated-image-not-yet-verified', 'Unverified image target remains clearly labelled');
}

console.log('Question-based image curation manifest checks passed (20 targets; image assets still require verification).');
