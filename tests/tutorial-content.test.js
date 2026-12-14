const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const labelsStart = source.indexOf('var labels = {');
const labelsEnd = source.indexOf('\nvar langCodes =', labelsStart);
assert.ok(labelsStart >= 0 && labelsEnd > labelsStart, 'tutorial language packs must be present in index.html');

const context = {};
vm.runInNewContext(`${source.slice(labelsStart, labelsEnd)}; globalThis.tutorialLabels = labels;`, context);
const labels = context.tutorialLabels;
assert.equal(Object.keys(labels).length, 8, 'all eight tutorial languages should remain available');
assert.equal(labels.ar.steps.length, 10, 'Arabic tutorial should remain unchanged');

const navs = new Set([...source.matchAll(/data-nav="([^"]+)"/g)].map((match) => match[1]));
for (const [language, pack] of Object.entries(labels)) {
  if (language === 'ar') continue;
  assert.equal(pack.steps.length, 15, `${language} tutorial should cover all detailed feature steps`);
  for (const step of pack.steps) {
    const navTarget = step.target.match(/^\[data-nav="([^"]+)"\]$/);
    if (navTarget) {
      assert.ok(navs.has(navTarget[1]), `${language} tutorial target ${step.target} must exist`);
    } else {
      assert.ok(source.includes(`id="${step.target.slice(1)}"`), `${language} tutorial target ${step.target} must exist`);
    }
  }
}
assert.ok(labels.en.steps.some((step) => step.text.includes('Cardiora Bank')), 'English tutorial should explain the offline Q-Bank');
assert.ok(labels.en.steps.some((step) => step.text.includes('Pomodoro')), 'English tutorial should explain the Study Lab timer');

console.log('Tutorial content checks passed for all eight languages.');
