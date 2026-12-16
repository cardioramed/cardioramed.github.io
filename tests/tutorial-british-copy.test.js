const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('var labels = {');
const end = [
  source.indexOf('\nvar localizedTutorialContent =', start),
  source.indexOf('\nvar langCodes =', start),
  source.indexOf('\nvar tutorialTtsInstructions =', start),
].filter((index) => index > start).sort((a, b) => a - b)[0];
assert.ok(start >= 0 && end > start, 'English tutorial content must be present');

const context = {};
vm.runInNewContext(`${source.slice(start, end)}; globalThis.tutorialLabels = labels;`, context);
const english = context.tutorialLabels.en;
assert.equal(english.steps.length, 15, 'the complete English walkthrough remains intact');
assert.equal(
  english.welcome,
  "Hello, and welcome to CardioraMed. Let's take a quick tour of the tools that can help you study, practise and prepare for your medical exams.",
);
assert.ok(english.steps[4].text.includes('between 1 and 40 questions'));
assert.ok(english.steps[7].text.includes('questions you\'ve missed'));
assert.ok(english.steps.some((step) => step.text.includes('Clinical Master, billed yearly')));
assert.ok(english.steps.some((step) => step.text.includes('clinical formulae')));
assert.ok(!english.steps.some((step) => step.text.includes('First is the Q-Bank')));

console.log('British English tutorial copy checks passed.');
