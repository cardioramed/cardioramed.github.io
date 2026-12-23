const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('var caseTwinRequestId = 0;');
const end = source.indexOf('\nfunction renderActiveCaseObj(', start);
assert.ok(start >= 0 && end > start);

const elements = {};
function element(id) {
  if (!elements[id]) {
    const classes = new Set();
    elements[id] = {
      classList: {
        add(name) { classes.add(name); },
        remove(name) { classes.delete(name); },
        contains(name) { return classes.has(name); },
      },
      addEventListener(name, fn) { this[name] = fn; },
      reset() {},
      querySelector() { return this.selected; },
      querySelectorAll() { return this.inputs || []; },
      value: '',
    };
  }
  return elements[id];
}
let resolveRequest;
const context = {
  document: { getElementById: element },
  window: { currentCardioraUser: { uid: 'student' } },
  state: { lang: 'en' },
  activeCaseObj: {
    title: 'Patient', hpi: 'Presentation', exam: 'Exam', vitals: [], workup: [],
    diags: ['Diagnosis A', 'Diagnosis B'], okDiag: 0,
    mgmts: ['Management A', 'Management B'], okMgmt: 0,
  },
  pickedDiag: 1,
  pickedMgmt: 0,
  queryOnlineMedicalAI(payload) {
    context.lastPayload = payload;
    return new Promise(resolve => { resolveRequest = resolve; });
  },
  parseOnlineJson: JSON.parse,
  escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },
  console: { error() {} },
};
vm.runInNewContext(source.slice(start, end), context);
const generate = () => element('caseTwinGenerate').click.call(element('caseTwinGenerate'));
const flush = () => new Promise(resolve => setImmediate(resolve));
const valid = {
  changedClue: 'New finding', question: 'What next?',
  options: ['A', '<img src=x>', 'C'], correctIndex: 1, explanation: 'Review the finding.',
};

(async () => {
  assert.equal(context.normalizeCaseTwin({ ...valid, correctIndex: '1' }), null);
  assert.equal(context.normalizeCaseTwin({ ...valid, options: ['A'] }), null);
  generate();
  assert.match(context.lastPayload.prompt, /learnerDiagnosis":"Diagnosis B/);
  resolveRequest(JSON.stringify(valid));
  await flush();
  assert.equal(element('caseTwinForm').classList.contains('hidden'), false);
  assert.match(element('caseTwinOptions').innerHTML, /&lt;img src=x&gt;/);
  element('caseTwinForm').selected = { value: '1' };
  element('caseTwinForm').inputs = [{ disabled: false }];
  element('caseTwinConfidence').value = 'high';
  element('caseTwinForm').submit.call(element('caseTwinForm'), { preventDefault() {} });
  assert.match(element('caseTwinFeedback').innerHTML, /matches the AI suggestion/);
  assert.match(element('caseTwinFeedback').innerHTML, /&lt;img src=x&gt;/);
  assert.equal(element('caseTwinForm').inputs[0].disabled, true);

  generate();
  context.resetCaseTwin();
  resolveRequest(JSON.stringify(valid));
  await flush();
  assert.equal(element('caseTwinForm').classList.contains('hidden'), true, 'stale results cannot appear on another case');
  assert.equal(context.caseTwinQuestion, null);

  generate();
  resolveRequest(JSON.stringify({ ...valid, correctIndex: 5 }));
  await flush();
  assert.match(element('caseTwinStatus').textContent, /Could not generate/);
  assert.equal(element('caseTwinGenerate').disabled, false);
  console.log('Case twin checks passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
