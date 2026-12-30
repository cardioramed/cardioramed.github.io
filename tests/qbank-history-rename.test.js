const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('function renameQbankBlock(');
const end = source.indexOf('\nfunction updateQbankSessionControls()', start);
assert.ok(start >= 0 && end > start, 'block renaming handler must exist');

const history = [
  { id: 'saved-1', name: '', topic: 'Asthma', questions: [{ stem: 'Saved question' }] },
];
const state = { blockHistory: history, activeBlock: null, questions: [] };
const cloudUpdates = [];
const toasts = [];
const prompts = [];
const context = {
  state,
  window: {
    prompt: (_message, currentName) => prompts.shift(),
    saveQbankBlockToCloud: (block) => cloudUpdates.push(block),
  },
  renderBlockHistory() {},
  scheduleCloudSync() {},
  updateQbankSessionControls() {},
  showToast: (message) => toasts.push(message),
};
vm.runInNewContext(source.slice(start, end), context);

prompts.push('Renamed saved block');
context.renameQbankBlock('saved-1');
assert.equal(history[0].name, 'Renamed saved block');
assert.equal(cloudUpdates.length, 1, 'persist renamed history blocks to the cloud');
assert.equal(cloudUpdates[0].name, 'Renamed saved block');

state.activeBlock = { id: 'saved-1', topic: 'Asthma', historySaved: true, status: 'Paused' };
state.questions = [{ stem: 'Saved question' }];
let savedCurrentBlock;
context.saveCurrentBlockToHistory = (status) => {
  savedCurrentBlock = { status, name: state.activeBlock.name };
};
prompts.push('Current block name');
context.renameQbankBlock('saved-1');
assert.equal(state.activeBlock.name, 'Current block name');
assert.equal(history[0].name, 'Current block name', 'keep history and current-block names in sync');
assert.deepEqual(JSON.parse(JSON.stringify(savedCurrentBlock)), {
  status: 'Paused',
  name: 'Current block name',
});
assert.equal(toasts.at(-1), 'Question block renamed');

prompts.push(null);
context.renameQbankBlock('saved-1');
assert.equal(state.activeBlock.name, 'Current block name', 'cancel leaves the name unchanged');
prompts.push('   ');
context.renameQbankBlock('saved-1');
assert.equal(state.activeBlock.name, 'Current block name', 'reject blank names');
assert.equal(toasts.at(-1), 'Enter a name for this question block.');


const removeStart = source.indexOf('function removeSavedBlock(blockId)');
const removeEnd = source.indexOf('\nfunction finishCurrentBlockIfComplete()', removeStart);
assert.ok(removeStart >= 0 && removeEnd > removeStart, 'saved block removal handler must exist');
const removedHistory = [{
  id: 'bank-block-1',
  bankMode: 'Cardiora Bank',
  examStyle: 'College/MBBS',
  total: 2,
  questionIds: ['q-1', 'q-2'],
}];
const removedCloudIds = [];
const removeContext = {
  state: { blockHistory: removedHistory, activeBlock: null, questions: [], submitted: {} },
  window: {
    confirm: () => true,
    deleteQbankBlockFromCloud: (id) => removedCloudIds.push(id),
  },
  renderBlockHistory() {},
  scheduleCloudSync() {},
  refreshCardioraBankAvailabilityIfSelected() {},
  showToast() {},
};
vm.runInNewContext(source.slice(removeStart, removeEnd), removeContext);
removeContext.removeSavedBlock('bank-block-1');
assert.equal(removeContext.state.blockHistory.length, 0, 'removing a saved block releases its reserved questions');
assert.deepEqual(removedCloudIds, ['bank-block-1'], 'removing a saved block also deletes its cloud history record');

console.log('Q-Bank history rename and question-release checks passed.');
