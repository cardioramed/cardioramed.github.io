const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const casesSection = source.slice(source.indexOf('<section id="view-clinical-cases"'), source.indexOf('<!-- 4B. CLINICAL KEYWORDS -->'));
assert.match(casesSection, /NEW • AI CLINICAL JOURNEY/);
assert.match(casesSection, /href="#casePractice"/);
assert.match(casesSection, /id="casePractice"/);
assert.ok(casesSection.indexOf('NEW • AI CLINICAL JOURNEY') < casesSection.indexOf('id="customCaseForm"'), 'journey entry is visible before the case form');
const coachStart = source.indexOf('function buildCaseCoachState(');
const coachEnd = source.indexOf('\nfunction renderCaseCoach()', coachStart);
assert.ok(coachStart >= 0 && coachEnd > coachStart);
const coachContext = {};
vm.runInNewContext(source.slice(coachStart, coachEnd), coachContext);
assert.equal(coachContext.buildCaseCoachState(0, false, false, false).workup, 'No results opened');
assert.equal(coachContext.buildCaseCoachState(1, true, false, false).workup, '1 result opened');
assert.match(coachContext.buildCaseCoachState(0, true, true, false).next, /Submit/, 'workup remains optional');
assert.equal(coachContext.buildCaseCoachState(2, true, true, true).debrief, 'Submitted');
assert.equal(coachContext.buildCaseCoachState(0, false, false, false).debrief, 'Not submitted');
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
        toggle(name, force) { if (force) classes.add(name); else classes.delete(name); },
      },
      addEventListener(name, fn) { this[name] = fn; },
      appendChild(child) { this.child = child; },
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
  scheduleCloudSync() {},
  renderWeakness() {},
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
  context.openClinicalCaseTwin();
  assert.match(element('caseTwinStart').textContent, /Diagnosis B \/ Management A/);
  element('caseTwinChatInput').value = 'When did it start?';
  element('caseTwinChatForm').submit({ preventDefault() {} });
  assert.match(context.lastPayload.prompt, /When did it start/);
  resolveRequest(JSON.stringify({ answer: '<script>not a real patient</script>' }));
  await flush();
  assert.match(element('caseTwinChatLog').innerHTML, /&lt;script&gt;/);
  generate();
  assert.match(context.lastPayload.prompt, /plausible fictional development/);
  assert.match(context.lastPayload.prompt, /learnerDiagnosis":"Diagnosis B/);
  resolveRequest(JSON.stringify(valid));
  await flush();
  assert.equal(element('caseTwinForm').classList.contains('hidden'), false);
  assert.match(element('caseTwinOptions').innerHTML, /&lt;img src=x&gt;/);
  element('caseTwinForm').selected = { value: '1' };
  element('caseTwinForm').inputs = [{ disabled: false }];
  element('caseTwinConfidence').value = 'high';
  element('caseTwinReason').value = '<important clue>';
  element('caseTwinForm').submit.call(element('caseTwinForm'), { preventDefault() {} });
  assert.match(element('caseTwinFeedback').innerHTML, /matches the AI suggestion/);
  assert.match(element('caseTwinFeedback').innerHTML, /&lt;img src=x&gt;/);
  assert.equal(element('caseTwinForm').inputs[0].disabled, true);
  assert.equal(context.state.twinHistory.length, 1);
  assert.equal(context.state.twinHistory[0].source, 'case');
  assert.equal(context.state.twinHistory[0].learnerReason, undefined, 'personal reflection is not stored in history');
  assert.match(element('caseTwinTimeline').innerHTML, /&lt;important clue&gt;/);
  assert.equal(element('caseTwinMode').disabled, true, 'journey mode remains fixed after generation');
  element('caseTwinForm').submit.call(element('caseTwinForm'), { preventDefault() {} });
  assert.equal(context.state.twinHistory.length, 1, 'a round is recorded only once');

  generate();
  assert.match(context.lastPayload.prompt, /Previous rounds: \[{"changedClue":"New finding"/);
  assert.match(context.lastPayload.prompt, /learnerReason":"<important clue>"/);
  context.resetCaseTwin();
  resolveRequest(JSON.stringify(valid));
  await flush();
  assert.equal(element('caseTwinForm').classList.contains('hidden'), true, 'stale results cannot appear on another case');
  assert.equal(context.caseTwinQuestion, null);
  assert.equal(context.caseTwinChatHistory.length, 0, 'patient dialogue does not carry into another case');

  context.openClinicalCaseTwin();
  element('caseTwinMode').value = 'changed';
  generate();
  assert.match(context.lastPayload.prompt, /Change exactly one clinically meaningful finding/);
  resolveRequest(JSON.stringify({ ...valid, correctIndex: 5 }));
  await flush();
  assert.match(element('caseTwinStatus').textContent, /Could not generate/);
  assert.equal(element('caseTwinGenerate').disabled, false);
  assert.equal(element('caseTwinMode').disabled, false, 'mode can be changed after an initial generation failure');

  const q = { stem: 'Q-Bank patient', correct: 'A', options: [{ letter: 'A', text: 'Option A' }] };
  Object.assign(context.state, { questions: [q], qIdx: 0, submitted: { 0: 'A' }, activeBlock: { sessionMode: 'timed', completed: false } });
  element('qbTwinOpen').click();
  assert.equal(context.caseTwinSource, 'case', 'timed blocks cannot open follow-ups before completion');
  context.state.activeBlock.completed = true;
  element('qbTwinOpen').click();
  assert.equal(context.caseTwinSource, 'qbank');
  generate();
  assert.match(context.lastPayload.prompt, /Q-Bank patient/);
  resolveRequest(JSON.stringify(valid));
  await flush();
  element('caseTwinForm').selected = { value: '0' };
  element('caseTwinConfidence').value = 'high';
  element('caseTwinForm').submit.call(element('caseTwinForm'), { preventDefault() {} });
  assert.equal(context.state.twinHistory[1].source, 'qbank');
  assert.equal(context.state.twinHistory[1].matchesSuggestion, false);
  console.log('Case twin checks passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
