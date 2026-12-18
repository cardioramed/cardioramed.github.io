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

async function runSession({ count = 5, difficulty = 'Medium', specialty = 'All', confirm = true } = {}) {
  const manifest = require(path.join(root, 'question-bank/manifest.json'));
  const prompts = [];
  const messages = [];
  const elements = { qbStem: {}, qbCount: {}, qbTimeLimit: { value: '20' } };
  const state = { qDailyUsed: 0 };
  const context = {
    state,
    document: {
      getElementById: (id) => elements[id] || null,
      querySelector: () => null,
    },
    window: { confirm: (message) => { prompts.push(message); return confirm; } },
    fetch: async (url) => ({
      ok: true,
      json: async () => url.includes('manifest') ? manifest : require(path.join(root, url)),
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
  context.executeQbankGeneration('', count, difficulty, specialty, [], 'College/MBBS', 'cardiora');
  await new Promise((resolve) => setImmediate(resolve));
  return { state, prompts, messages, elements };
}

(async () => {
  let result = await runSession();
  assert.match(result.prompts[0], /Only 2 Cardiora Bank questions.*requested 5/);
  assert.equal(result.state.questions.length, 2);
  assert.equal(result.state.activeBlock.total, 2);
  assert.equal(result.state.qDailyUsed, 2);
  assert.ok(result.state.questions.every((q) => q.diff === 'Medium'));

  result = await runSession({ confirm: false });
  assert.equal(result.state.activeBlock, null);
  assert.equal(result.state.qDailyUsed, 0);
  assert.match(result.messages.at(-1), /No session started/);

  result = await runSession({ count: 2 });
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.questions.length, 2);

  result = await runSession({ specialty: 'Cardiology' });
  assert.equal(result.prompts.length, 0);
  assert.equal(result.state.activeBlock, null);
  assert.equal(result.state.qDailyUsed, 0);
  assert.match(result.elements.qbStem.textContent, /No Cardiora Bank questions match.*another specialty/);
  console.log('Offline question availability checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
