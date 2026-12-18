const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function extract(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start}`);
  return source.slice(first, last);
}
function element(value = '') {
  return {
    value,
    addEventListener(type, handler) { this[type] = handler; },
  };
}
const elements = {
  personalStudyPlan: element(),
  studyProgress: element(),
  studyPlanOverview: element(),
  qbSpecialty: Object.assign(element('Neurology'), { options: [{ value: 'All' }, { value: 'Cardiology' }] }),
  qbTopicSearch: element('old search'),
  qbTopic: element('old topic'),
  qbCount: element('20'),
  qbExamStyle: element('College/MBBS'),
  personalPlanAvailability0: element(),
};
const state = {
  lang: 'en', diff: 'Medium',
  qHistory: [],
  questions: [{ stem: 'Question stem', topic: 'Heart failure', specialty: 'Cardiology', correct: 'B', options: [
    { letter: 'A', text: 'Wrong' },
    { letter: 'B', text: 'Correct treatment', why: 'Clinical explanation.' },
  ] }],
  qIdx: 0,
  submitted: {},
  activeBlock: null,
};
const storage = {};
const messages = [];
let synced = 0;
let rendered = 0;
let topicRenders = 0;
let view = '';
let generated = null;
const context = {
  state, cards: [], selectedTopicChoices: ['old choice'],
  studyProgressPractice: [{ topic: 'Heart failure', practiceStyle: 'College/MBBS', practiceSpecialty: 'Cardiology' }],
  window: { cardioraAccessLocked: false },
  document: { getElementById: (id) => elements[id], querySelector: () => ({}), querySelectorAll: () => [] },
  localStorage: { setItem(key, value) { storage[key] = value; } },
  escapeHtml: (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;'),
  studyProgressLabels: { en: ['', '', '', '', '', '', '', 'Weak topics', '', '', '', 'Practice', 'Checking', 'Unavailable', 'correct'] },
  studyProgressSources: { en: ['Q-Bank', 'Clinical Cases'] },
  inferQbankSpecialty: () => 'Cardiology',
  loadCardioraBankQuestions: (...args) => {
    assert.equal(args[4], 40);
    assert.equal(args[5], true);
    return Promise.resolve([{ diff: 'Easy' }]);
  },
  showToast: (message) => messages.push(message),
  renderCard: () => { rendered++; },
  scheduleCloudSync: () => { synced++; },
  renderTopicChoices: () => { topicRenders++; },
  refreshQbankModeUI: () => {},
  closeStudyProfileModal: () => {},
  executeQbankGeneration: (...args) => { generated = args; },
  switchView: (name) => { view = name; },
};
vm.runInNewContext(`
${extract('function buildPersonalStudyPlan(', '\nfunction rebuildQuestionStats')}
${extract('function saveAnsweredQuestionAsFlashcard(', '\n// Courses')}
${extract("document.getElementById('personalStudyPlan').addEventListener", '\nrenderTopicChoices();\ndocument.querySelectorAll')}
${extract("document.getElementById('studyProgress').addEventListener", "\ndocument.getElementById('studyProfileForm').addEventListener")}
`, context);

async function main() {
const answers = [
  ...Array.from({ length: 3 }, (_, i) => ({ specialty: i ? 'cardiology' : 'Cardiology', topic: 'Heart failure', isRight: i === 0 })),
  ...Array.from({ length: 4 }, () => ({ specialty: 'Neurology', topic: 'Stroke', isRight: true })),
  { specialty: 'Cardiology', topic: 'Too few', isRight: false },
];
let plan = context.buildPersonalStudyPlan(answers);
assert.equal(plan.recommendations.length, 1);
assert.equal(plan.recommendations[0].total, 3);
assert.equal(plan.recommendations[0].correct, 1);
assert.equal(plan.eligibleCount, 2);
assert.equal(context.buildPersonalStudyPlan(Array.from({ length: 4 }, (_, i) => ({
  specialty: 'Cardiology', topic: 'Boundary', isRight: i !== 0,
}))).recommendations.length, 0, 'exactly 75% is not below target');
assert.equal(context.buildPersonalStudyPlan([...answers, ...Array(200).fill(null)]).recommendations.length, 0, 'only recent answers count');

state.qHistory = answers;
context.renderPersonalStudyPlan();
await new Promise((resolve) => setImmediate(resolve));
assert.match(elements.studyPlanOverview.textContent, /Heart failure/);
const click = () => elements.personalStudyPlan.click({ target: { closest: () => ({ getAttribute: () => '0' }) } });
state.activeBlock = { completed: false, ended: false };
click();
assert.equal(elements.qbTopic.value, 'old topic', 'active blocks do not change filters');
assert.match(messages.at(-1), /current block/);
state.activeBlock.completed = true;
click();
assert.equal(view, 'qbank');
assert.equal(elements.qbSpecialty.value, 'Cardiology');
assert.equal(elements.qbTopic.value, 'Heart failure');
assert.equal(elements.qbCount.value, '5');
assert.equal(elements.qbTopicSearch.value, '');
assert.equal(context.selectedTopicChoices.length, 0);
assert.equal(topicRenders, 1);
assert.equal(generated[0], 'Heart failure');
assert.equal(generated[2], null, 'focused offline practice does not select a difficulty');
assert.equal(generated[6], 'cardiora');
assert.equal(state.diff, 'Medium', 'focused offline practice preserves the online difficulty');

state.diff = 'Hard';
elements.studyProgress.click({ target: { closest: () => ({ getAttribute: () => '0' }) } });
assert.equal(generated[0], 'Heart failure');
assert.equal(generated[2], null, 'study profile focused practice does not select a difficulty');
assert.equal(generated[6], 'cardiora');
assert.equal(generated[7], true, 'study profile focused practice requires an exact topic match');
assert.equal(state.diff, 'Hard', 'study profile focused practice preserves the online difficulty');

context.saveAnsweredQuestionAsFlashcard();
assert.equal(context.cards.length, 0, 'unanswered questions cannot be saved');
state.submitted[0] = 'A';
context.saveAnsweredQuestionAsFlashcard();
assert.deepEqual(JSON.parse(storage.cm_flashcards), [{
  deck: 'Heart failure', front: 'Question stem', back: 'Correct treatment\n\nClinical explanation.',
}]);
assert.equal(state.qIdx, 0, 'saving does not interrupt the question');
assert.equal(synced, 1);
assert.equal(rendered, 1);
context.saveAnsweredQuestionAsFlashcard();
assert.equal(context.cards.length, 1, 'repeated saves do not create duplicates');
assert.equal(synced, 1);
state.questions[0].stem = 'Another question';
context.localStorage.setItem = () => { throw new Error('Storage full'); };
context.saveAnsweredQuestionAsFlashcard();
assert.equal(context.cards.length, 1, 'failed storage does not report a saved card');
assert.match(messages.at(-1), /Could not save/);
assert.match(source, /id="qbBreakdown"[^>]*hidden/, 'flashcard button is within the initially hidden answer breakdown');
assert.match(source, /if \(sub\) \{\s*bd\.classList\.remove\('hidden'\)/);
assert.match(source, /id="qbSaveFlashcardBtn"/);
console.log('Study plan and Q-Bank flashcard checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
