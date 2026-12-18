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

async function runSession({ count = 5, difficulty = 'Medium', specialty = 'All', confirm = true, veryHardFixture = false, dailyUsed = 0, bankMode = 'cardiora', topic = '', exactTopic = false } = {}) {
  const manifest = {
    ...require(path.join(root, 'question-bank/manifest.json')),
    availableByExamStyle: { 'College/MBBS': 5 },
  };
  const prompts = [];
  const messages = [];
  const aiRequests = [];
  const elements = { qbStem: {}, qbCount: {}, qbTimeLimit: { value: '20' } };
  const state = { qDailyUsed: dailyUsed };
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
  assert.equal(result.state.questions.length, 5);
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

  result = await runSession({ count: 5, difficulty: 'Very Hard', veryHardFixture: true });
  assert.equal(result.state.questions.length, 5);
  assert.ok(result.state.questions.some((q) => q.diff === 'Very Hard'));
  assert.ok(result.state.questions.some((q) => q.diff !== 'Very Hard'), 'offline ignores a previously selected online difficulty');
  assert.match(source, /data-diff="Very Hard"/);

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
  let resolveManifest;
  const uiContext = {
    document: {
      querySelector: () => mode,
      getElementById: (id) => ({ qbExamStyle: style, qbBankAvailability: availability, qbBankModeNote: {}, qbDifficultyControls: controls, qbAllDifficulties: allDifficulties })[id],
      querySelectorAll: () => buttons,
    },
    readCardioraManifest: () => new Promise((resolve) => { resolveManifest = resolve; }),
    cardioraBankStyleKey: (value) => value,
    updateQbankSessionControls() {},
  };
  vm.runInNewContext(extract('function refreshQbankModeUI(', '\nfunction loadCardioraBankQuestions('), uiContext);
  uiContext.refreshQbankModeUI();
  assert.equal(controls.hidden, true);
  assert.equal(allDifficulties.hidden, false);
  assert.ok(buttons.every((button) => button.disabled));
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.match(availability.textContent, /^5 in this pack/);
  uiContext.refreshQbankModeUI();
  mode.value = 'online';
  uiContext.refreshQbankModeUI();
  assert.equal(controls.hidden, false);
  assert.equal(allDifficulties.hidden, true);
  assert.ok(buttons.every((button) => !button.disabled));
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(availability.textContent, '', 'late pack results must not overwrite online mode');
  console.log('Offline question availability checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
