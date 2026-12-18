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
  return { state, prompts, messages, elements };
}

(async () => {
  let result = await runSession();
  assert.match(result.prompts[0], /Only 2 Cardiora Bank questions.*requested 5/);
  assert.equal(result.state.questions.length, 2);
  assert.equal(result.state.activeBlock.total, 2);
  assert.equal(result.state.qDailyUsed, 0, 'offline practice does not consume online AI question quota');
  assert.ok(result.state.questions.every((q) => q.diff === 'Medium'));

  result = await runSession({ dailyUsed: 5 });
  assert.equal(result.state.questions.length, 2, 'Cardiora Bank remains usable after the daily online AI quota is reached');
  assert.equal(result.state.qDailyUsed, 5, 'offline practice does not consume online AI question quota');

  result = await runSession({ dailyUsed: 5, bankMode: 'online' });
  assert.equal(result.state.activeBlock, undefined, 'online generation remains capped by the daily quota');
  assert.match(result.messages[0], /free trial for full Q-Bank access/);

  result = await runSession({ confirm: false });
  assert.equal(result.state.activeBlock, null);
  assert.equal(result.state.qDailyUsed, 0);
  assert.match(result.messages.at(-1), /No session started/);

  result = await runSession({ count: 2 });
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.questions.length, 2);

  result = await runSession({ count: 1, difficulty: 'Very Hard', veryHardFixture: true });
  assert.equal(result.state.questions.length, 1);
  assert.equal(result.state.questions[0].diff, 'Very Hard');
  assert.match(source, /data-diff="Very Hard"/);

  result = await runSession({ specialty: 'Cardiology' });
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
  let resolveManifest;
  const uiContext = {
    document: {
      querySelector: () => mode,
      getElementById: (id) => ({ qbExamStyle: style, qbBankAvailability: availability, qbBankModeNote: {} })[id],
    },
    readCardioraManifest: () => new Promise((resolve) => { resolveManifest = resolve; }),
    cardioraBankStyleKey: (value) => value,
    updateQbankSessionControls() {},
  };
  vm.runInNewContext(extract('function refreshQbankModeUI(', '\nfunction loadCardioraBankQuestions('), uiContext);
  uiContext.refreshQbankModeUI();
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.match(availability.textContent, /^5 in this pack/);
  uiContext.refreshQbankModeUI();
  mode.value = 'online';
  uiContext.refreshQbankModeUI();
  resolveManifest({ availableByExamStyle: { 'College/MBBS': 5 } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(availability.textContent, '', 'late pack results must not overwrite online mode');
  console.log('Offline question availability checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
