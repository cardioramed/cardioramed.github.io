const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'ecg-trainer.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ids = [
  'ecgCaseSelect', 'ecgCaseLead', 'ecgCaseTrace', 'ecgCaseDetails',
  'ecgCaseSummary', 'ecgCaseRecognition', 'ecgCaseReasoning', 'ecgCaseCaveat',
];
const elements = Object.fromEntries(ids.map((id) => [id, {
  listeners: {},
  classList: {
    hidden: true,
    add(name) { if (name === 'hidden') this.hidden = true; },
    remove(name) { if (name === 'hidden') this.hidden = false; },
  },
  addEventListener(type, handler) { this.listeners[type] = handler; },
  textContent: '',
  innerHTML: '',
}]));
elements.ecgTrainerForm = null;
const context = { document: { getElementById: (id) => elements[id] || null } };
vm.runInNewContext(source, context);

const optionIds = [...elements.ecgCaseSelect.innerHTML.matchAll(/value="([^"]+)"/g)].map((match) => match[1]);
assert.ok(optionIds.length >= 18, 'include a broad set of common rhythm, conduction, ischaemic, and electrolyte patterns');
for (const id of [
  'atrial-fibrillation', 'atrial-flutter', 'monomorphic-vt', 'anterior-stemi-pattern',
  'inferior-stemi-pattern', 'first-degree-av-block', 'mobitz-i', 'complete-av-block',
  'rbbb', 'lbbb', 'wpw-pattern', 'long-qt', 'hyperkalaemia', 'hypokalaemia',
  'brugada-pattern', 'pericarditis-pattern',
]) assert.ok(optionIds.includes(id), `missing built-in ${id}`);
assert.equal(elements.ecgCaseLead.textContent, 'II • schematic');
assert.match(elements.ecgCaseTrace.innerHTML, /<svg/);
assert.match(elements.ecgCaseTrace.innerHTML, /Synthetic schematic ECG trace/);
assert.match(elements.ecgCaseTrace.innerHTML, /M 0 82 L \d+ \d+ L \d+ \d+ L \d+ \d+/);
assert.equal(elements.ecgCaseDetails.classList.hidden, false);
assert.match(elements.ecgCaseCaveat.textContent, /Important:/);
assert.match(elements.ecgCaseRecognition.textContent, /P wave/);
assert.match(html, /simplified drawings are not real ECGs or diagnostic interpretations/);
assert.match(html, /Real ECG interpretation requires the complete tracing and clinical context/);
assert.match(html, /id="ecgLearningLibrary"/);

elements.ecgCaseSelect.value = 'rbbb';
elements.ecgCaseSelect.listeners.change();
assert.equal(elements.ecgCaseLead.textContent, 'V1 + V6 • schematic');
assert.match(elements.ecgCaseTrace.innerHTML, />V1</);
assert.match(elements.ecgCaseTrace.innerHTML, />V6</);
assert.match(elements.ecgCaseRecognition.textContent, /rsR/);
assert.match(elements.ecgCaseReasoning.textContent, /Delayed right-sided activation/);
console.log('ECG teaching library checks passed.');
