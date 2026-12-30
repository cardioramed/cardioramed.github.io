const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function extract(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start}`);
  return source.slice(first, last);
}

async function runSession({ count = 5, difficulty = 'Medium', specialty = 'All', confirm = true, veryHardFixture = false, dailyUsed = 0, bankMode = 'cardiora', topic = '', exactTopic = false, usedQuestionIds = [] } = {}) {
  const manifest = {
    ...require(path.join(root, 'question-bank/manifest.json')),
    availableByExamStyle: { 'College/MBBS': 5 },
  };
  const prompts = [];
  const messages = [];
  const aiRequests = [];
  const elements = { qbStem: {}, qbCount: {}, qbTimeLimit: { value: '20' } };
  const state = { qDailyUsed: dailyUsed, blockHistory: usedQuestionIds.length ? [{ id: 'previous-block', bankMode: 'Cardiora Bank', examStyle: 'College/MBBS', questionIds: usedQuestionIds }] : [] };
  const context = {
    state,
    document: {
      getElementById: (id) => elements[id] || null,
      querySelector: () => null,
    },
    window: { confirm: (message) => { prompts.push(message); return confirm; } },
    fetch: async (url) => ({
      ok: true,
      json: async () => {
        if (url.includes('manifest')) return manifest;
        const pack = require(path.join(root, url));
        const questions = pack.questions.slice(0, 5);
        if (veryHardFixture) questions[0] = { ...questions[0], difficulty: 'Very Hard' };
        return { ...pack, questions };
      },
    }),
    isPro: () => false,
    refreshAiQuestionWindow: () => 50,
    studentLearningContext: () => '',
    EXAM_STYLE_GUIDANCE: { 'College/MBBS': 'Medical exams' },
    queryOnlineMedicalAI: (request) => {
      aiRequests.push(request);
      return Promise.resolve(require(path.join(root, 'question-bank/packs/college-mbbs.json')));
    },
    parseOnlineJson: (reply) => reply,
    recordAiQuestionUsage() {},
    inferQbankSpecialty: () => null,
    balanceQbankAnswerPositions: (questions) => questions,
    renderQuestion() {},
    saveCurrentBlockToHistory() {},
    startQbankTimer() {},
    persistGuestQuota() {},
    syncQuotas() {},
    scheduleCloudSync() {},
    showToast: (message) => messages.push(message),
  };
  vm.runInNewContext(`
    ${extract('function normalizeOnlineQuestions(', '\nfunction balanceQbankAnswerPositions(')}
    ${extract('function hasCardioraBankImageLicense(', '\nasync function extractOpenILicenseFromDetail(')}
    ${extract('var CARDIORA_BANK_FILES =', '\nfunction inferQbankSpecialty(')}
    ${extract('function qbankQuestionMatchesTopics(', '\nfunction refreshQbankModeUI(')}
    ${extract('function loadCardioraBankQuestions(', '\n// PDF Engine Presets')}
  `, context);
  context.executeQbankGeneration(topic, count, difficulty, specialty, [], 'College/MBBS', bankMode, exactTopic);
  await new Promise((resolve) => setImmediate(resolve));
  return { state, prompts, messages, elements, aiRequests };
}

(async () => {
  let result = await runSession();
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.questions.length, 5, result.messages.join(' | '));
  assert.equal(result.state.activeBlock.total, 5);
  assert.equal(result.state.activeBlock.diff, null);
  assert.equal(result.state.qDailyUsed, 0, 'offline practice does not consume online AI question quota');
  assert.deepEqual([...new Set(result.state.questions.map((q) => q.diff))].sort(), ['Easy', 'Hard', 'Medium'], 'offline selection includes all matching difficulty levels');

  result = await runSession({ dailyUsed: 5 });
  assert.equal(result.state.questions.length, 5, 'Cardiora Bank remains usable after the daily online AI quota is reached');
  assert.equal(result.state.qDailyUsed, 5, 'offline practice does not consume online AI question quota');

  result = await runSession({ dailyUsed: 5, bankMode: 'online' });
  assert.equal(result.state.activeBlock, undefined, 'online generation remains capped by the daily quota');
  assert.match(result.messages[0], /free trial for full Q-Bank access/);

  result = await runSession({ count: 6, confirm: false });
  assert.match(result.prompts[0], /Only 5 Cardiora Bank questions.*requested 6/);
  assert.equal(result.state.activeBlock, null);
  assert.equal(result.state.qDailyUsed, 0);
  assert.match(result.messages.at(-1), /No session started/);

  result = await runSession({ count: 2 });
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.questions.length, 2);

  const alreadyUsed = require(path.join(root, 'question-bank/packs/college-mbbs.json')).questions[0].id;
  result = await runSession({ count: 4, usedQuestionIds: [alreadyUsed] });
  assert.equal(result.state.questions.length, 4, 'a new block fills from questions not reserved by saved history');
  assert.ok(result.state.questions.every((question) => question.id !== alreadyUsed), 'questions saved in Cardiora Bank history are not offered again');
  assert.equal(result.state.qDailyUsed, 0, 'Cardiora Bank reservations do not consume the online AI quota');

  result = await runSession({ count: 5, difficulty: 'Very Hard', veryHardFixture: true });
  assert.equal(result.state.questions.length, 5);
  assert.ok(result.state.questions.some((q) => q.diff === 'Very Hard'));
  assert.ok(result.state.questions.some((q) => q.diff !== 'Very Hard'), 'offline ignores a previously selected online difficulty');

  result = await runSession({ count: 2, difficulty: 'Hard', bankMode: 'online' });
  assert.match(result.aiRequests[0].prompt, /Difficulty: Hard\./);
  assert.equal(result.state.activeBlock.diff, 'Hard');
  assert.ok(result.state.questions.every((q) => q.diff === 'Hard'));

  result = await runSession({ specialty: 'Surgery' });
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.activeBlock, null);
  assert.equal(result.state.qDailyUsed, 0);
  assert.match(result.elements.qbStem.textContent, /No Cardiora Bank questions match.*another specialty/);

  result = await runSession({ topic: 'coronary', difficulty: 'Easy', exactTopic: true });
  assert.equal(result.state.activeBlock, null, 'focused practice does not match partial topic names');
  result = await runSession({ topic: 'Acute coronary syndromes (STEMI/NSTEMI)', difficulty: 'Easy', exactTopic: true });
  assert.equal(result.state.questions.length, 1, 'focused practice accepts exact topic names');

  const availability = {};
  const style = { value: 'College/MBBS' };
  const mode = { value: 'cardiora' };
  const controls = { classList: { toggle: (name, value) => { controls.hidden = value; } } };
  const allDifficulties = { classList: { toggle: (name, value) => { allDifficulties.hidden = value; } } };
  const buttons = [{ disabled: false }, { disabled: false }];
  const imageModeInputs = [{ disabled: false }, { disabled: false }];
  let resolveManifest;
  const uiContext = {
    document: {
      querySelector: () => mode,
      getElementById: (id) => ({ qbExamStyle: style, qbBankAvailability: availability, qbBankModeNote: {}, qbDifficultyControls: controls, qbAllDifficulties: allDifficulties })[id],
      querySelectorAll: (selector) => selector === '.diff-btn' ? buttons : imageModeInputs,
    },
    readCardioraManifest: () => new Promise((resolve) => { resolveManifest = resolve; }),
    cardioraBankStyleKey: (value) => value,
    getCardioraBankRemainingCount: (style, total) => total,
    updateQbankSessionControls() {},
  };
  vm.runInNewContext(extract('function refreshQbankModeUI(', '\nfunction loadCardioraBankQuestions('), uiContext);
  uiContext.refreshQbankModeUI();
  assert.equal(controls.hidden, true);
  assert.equal(allDifficulties.hidden, false);
  assert.ok(buttons.every((button) => button.disabled));
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.match(availability.textContent, /^5 remaining \/ 5 questions/);
  assert.ok(imageModeInputs.every((input) => !input.disabled), 'Cardiora Bank image modes remain enabled');
  uiContext.refreshQbankModeUI();
  mode.value = 'online';
  uiContext.refreshQbankModeUI();
  assert.equal(controls.hidden, false);
  assert.equal(allDifficulties.hidden, true);
  assert.ok(buttons.every((button) => !button.disabled));
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(availability.textContent, '', 'late pack results must not overwrite online mode');

  const renderElements = {};
  function renderElement(id) {
    if (!renderElements[id]) {
      const classes = new Set();
      renderElements[id] = {
        classList: {
          add: (name) => classes.add(name),
          remove: (name) => classes.delete(name),
          toggle: (name, value) => value ? classes.add(name) : classes.delete(name),
          contains: (name) => classes.has(name),
        },
      };
    }
    return renderElements[id];
  }
  const renderState = {
    questions: [{ diff: 'Easy', specialty: 'Cardiology', topic: 'Heart failure', stem: 'Question', options: [] }],
    qIdx: 0, submitted: {}, activeBlock: { bankMode: 'Cardiora Bank' },
  };
  const renderContext = {
    state: renderState,
    caseTwinSource: null,
    document: { getElementById: renderElement },
    renderQbankFlags() {},
    renderQbankAnnotations() {},
    updateQbankSessionControls() {},
    escapeHtml: String,
  };
  vm.runInNewContext(extract('function renderQuestion()', '\nfunction qbankFlaggedIndexes('), renderContext);
  renderContext.renderQuestion();
  assert.ok(renderElement('qbDiffTag').classList.contains('hidden'), 'Cardiora Bank hides question difficulty');
  assert.equal(renderElement('qbDiffTag').textContent, '');
  renderState.questions[0].diff = 'Hard';
  renderState.activeBlock.paused = true;
  renderContext.renderQuestion();
  assert.ok(renderElement('qbDiffTag').classList.contains('hidden'), 'paused or resumed Cardiora Bank blocks stay unlabeled');
  renderState.activeBlock = { bankMode: 'Online Bank' };
  renderContext.renderQuestion();
  assert.equal(renderElement('qbDiffTag').classList.contains('hidden'), false, 'Online Bank still shows question difficulty');
  assert.equal(renderElement('qbDiffTag').textContent, 'HARD');
  renderState.questions = [];
  renderContext.renderQuestion();
  assert.ok(renderElement('qbDiffTag').classList.contains('hidden'), 'empty sessions do not show a stale difficulty');
  assert.equal(renderElement('qbDiffTag').textContent, '');

  let confirmed = false;
  let cloudRecord;
  Object.assign(renderContext, {
    window: {
      confirm: () => confirmed,
      saveQbankBlockToCloud: (record) => { cloudRecord = record; },
    },
    stopQbankTimer() {},
    pruneBlockHistoryReviewData() {},
    renderBlockHistory() {},
    scheduleCloudSync() {},
    showToast() {},
    qbankFlaggedIndexes: (block) => block.flaggedQuestions || [],
  });
  vm.runInNewContext(`
    ${extract('function saveCurrentBlockToHistory(', '\nfunction removeSavedBlock')}
    ${extract('function startNewQbankBlock()', '\nfunction resumeSavedBlock')}
    ${extract('function finishCurrentBlockIfComplete()', '\nfunction toggleQbankPause')}
    ${extract('function endQbankBlock(', '\nvar selectedTopicChoices')}
    ${extract('function reviewSavedBlock(', '\nfunction formatQbankTime')}
  `, renderContext);
  const savedQuestion = { diff: 'Easy', specialty: 'Cardiology', topic: 'Heart failure', stem: 'Saved question', options: [{ letter: 'A', text: 'Answer', why: 'Explanation' }], correct: 'A' };
  Object.assign(renderState, {
    activeBlock: { id: 'block-1', bankMode: 'Cardiora Bank', flaggedQuestions: [0] },
    questions: [savedQuestion, { ...savedQuestion, stem: 'Unanswered question' }],
    qIdx: 0, submitted: { 0: 'A' }, pickedOpt: 'A', score: 1, attempted: 1, blockHistory: [],
  });
  renderContext.renderQuestion();
  renderContext.endQbankBlock(false);
  assert.equal(renderState.activeBlock.ended, undefined, 'cancelling leaves the block active');
  assert.equal(renderElement('qbQuestionPanel').classList.contains('hidden'), false);
  confirmed = true;
  renderContext.endQbankBlock(false);
  assert.equal(renderState.activeBlock, null, 'ending returns to the setup state');
  assert.deepEqual([...renderState.questions], [], 'ending clears only the in-memory question block');
  assert.equal(renderElement('qbQuestionPanel').classList.contains('hidden'), false, 'ending restores the question bank landing panel');
  assert.equal(renderState.blockHistory[0].status, 'Ended early');
  assert.equal(renderState.blockHistory[0].questions.length, 2, 'answered and unanswered questions remain saved');
  assert.equal(renderState.blockHistory[0].submitted[0], 'A');
  assert.equal(renderState.blockHistory[0].score, 1);
  assert.equal(cloudRecord.id, 'block-1');
  renderContext.reviewSavedBlock('block-1');
  assert.match(renderElement('qbHistoryReview').innerHTML, /Saved question/);
  assert.match(renderElement('qbHistoryReview').innerHTML, /Unanswered question/);
  renderState.activeBlock = { id: 'block-2', bankMode: 'Online Bank', sessionMode: 'timed', remainingSeconds: 0 };
  renderState.questions = [{ ...savedQuestion }];
  renderState.submitted = {};
  renderContext.renderQuestion();
  assert.equal(renderElement('qbQuestionPanel').classList.contains('hidden'), false, 'a new block displays the question panel');
  renderContext.endQbankBlock(true);
  assert.equal(renderState.activeBlock, null, 'timer expiry also returns to setup');
  assert.equal(renderState.blockHistory[1].status, 'Time expired');

  renderState.activeBlock = { id: 'block-3', bankMode: 'Online Bank' };
  renderState.questions = [{ ...savedQuestion }];
  renderState.submitted = { 0: 'A' };
  renderState.score = 1;
  renderContext.finishCurrentBlockIfComplete();
  assert.equal(renderState.activeBlock, null, 'completing all questions returns to setup');
  assert.equal(renderState.blockHistory[2].status, 'Completed', 'completed block is retained in history');
  console.log('Offline question availability checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
