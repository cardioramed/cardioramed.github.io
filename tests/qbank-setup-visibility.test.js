const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const formStart = source.indexOf('<form id="qbankForm"');
const formEnd = source.indexOf('</form>', formStart);
assert.ok(formStart >= 0 && formEnd > formStart, 'the complete setup should remain one form container');
const setupMarkup = source.slice(formStart, formEnd);
for (const control of [
  'qbSpecialty',
  'qbTopic',
  'qbDifficultyControls',
  'qbCount',
  'qbSessionMode',
  'qbTimeLimit',
  'qbExamStyle',
  'qbGenBtn',
  'qbTopicSearch',
  'qbTopicChoices',
  'data-chip=',
]) {
  assert.ok(setupMarkup.includes(control), `${control} should remain inside the setup container`);
}
assert.match(source, /activeBlock: state\.activeBlock \|\| null/, 'save active block state for refreshes');
assert.match(source, /state\.activeBlock = saved\.activeBlock/, 'restore active block state on hydration');

function extract(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start}`);
  return source.slice(first, last);
}
function element() {
  const classes = new Set();
  return {
    classList: {
      toggle(name, enabled) {
        if (enabled) classes.add(name);
        else classes.delete(name);
      },
      contains: (name) => classes.has(name),
    },
  };
}

const setup = element();
const newBlockButton = element();
const historyPanel = element();
const renameCurrentButton = element();
const elements = {
  qbankForm: setup,
  qbNewBlockBtn: newBlockButton,
  qbBlockHistoryPanel: historyPanel,
  qbRenameCurrentBlockBtn: renameCurrentButton,
};
const context = {
  state: { activeBlock: null },
  window: { syncCardioraProgressNow() {} },
  document: { getElementById: (id) => elements[id] },
  scheduleCloudSync() {},
};
vm.runInNewContext(
  `${extract('function updateQbankSetupVisibility()', '\nfunction startNewQbankBlock')}\n` +
    `${extract('function startNewQbankBlock()', '\nfunction resumeSavedBlock')}`,
  context,
);
context.renderQuestion = () => context.updateQbankSetupVisibility();

context.updateQbankSetupVisibility();
assert.equal(setup.classList.contains('hidden'), false, 'show setup before a block exists');
assert.equal(newBlockButton.classList.contains('hidden'), true);
assert.equal(historyPanel.classList.contains('hidden'), false, 'show block history outside a session');
assert.equal(renameCurrentButton.classList.contains('hidden'), true);

for (const activeBlock of [
  { paused: false, completed: false, ended: false },
  { paused: true, completed: false, ended: false },
]) {
  context.state.activeBlock = activeBlock;
  context.updateQbankSetupVisibility();
  assert.equal(setup.classList.contains('hidden'), true, 'hide setup for active or paused blocks');
  assert.equal(newBlockButton.classList.contains('hidden'), true, 'do not offer a new block mid-session');
  assert.equal(historyPanel.classList.contains('hidden'), true, 'hide block history during a session');
  assert.equal(renameCurrentButton.classList.contains('hidden'), false, 'allow renaming the current block');
}

for (const activeBlock of [
  { completed: true, ended: false },
  { completed: false, ended: true },
]) {
  context.state.activeBlock = activeBlock;
  context.updateQbankSetupVisibility();
  assert.equal(setup.classList.contains('hidden'), true, 'keep setup hidden for closed blocks');
  assert.equal(newBlockButton.classList.contains('hidden'), false, 'offer an explicit new-block action');
  assert.equal(historyPanel.classList.contains('hidden'), true, 'keep history hidden until a new block starts');
}

const settings = { specialty: 'Cardiology', topics: ['Asthma'], examStyle: 'USMLE' };
elements.qbankForm.settings = settings;
context.state = {
  activeBlock: { ended: true },
  questions: [{ stem: 'Saved question' }],
  qIdx: 2,
  pickedOpt: 'B',
  submitted: { 0: 'A' },
  score: 1,
  attempted: 1,
};
context.startNewQbankBlock();
assert.equal(context.state.activeBlock, null);
assert.deepEqual(Array.from(context.state.questions), []);
assert.equal(context.state.qIdx, 0);
assert.equal(context.state.pickedOpt, null);
assert.deepEqual(JSON.parse(JSON.stringify(context.state.submitted)), {});
assert.equal(context.state.score, 0);
assert.equal(context.state.attempted, 0);
assert.equal(elements.qbankForm.settings, settings, 'keep setup settings untouched');
assert.equal(setup.classList.contains('hidden'), false, 'show setup after explicit new-block action');

console.log('Q-Bank setup visibility checks passed.');
