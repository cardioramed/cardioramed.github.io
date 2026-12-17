const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const overview = source.match(/<section id="view-overview"[\s\S]*?<\/section>\s*<!-- 2\. AI MEDICAL Q-BANK -->/);
assert.ok(overview, 'overview section should exist');
for (const [view, label] of [
  ['tutor', 'navTutor'],
  ['study-lab', 'navStudyLab'],
  ['references', 'navRefs'],
]) {
  assert.match(
    overview[0],
    new RegExp(`<button[^>]*data-nav="${view}"[^>]*data-i18n="${label}"`),
    `${view} should have a visible overview shortcut`,
  );
}
console.log('Overview feature shortcuts checks passed.');
