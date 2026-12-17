const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const labelsStart = source.indexOf('var labels = {');
const labelsEnd = source.indexOf('\nvar tutorialTtsInstructions =', labelsStart);
assert.ok(labelsStart >= 0 && labelsEnd > labelsStart, 'tutorial language packs must be present in index.html');

const context = {};
vm.runInNewContext(`${source.slice(labelsStart, labelsEnd)}; globalThis.tutorialLabels = labels;`, context);
const labels = context.tutorialLabels;
assert.equal(Object.keys(labels).length, 8, 'all eight tutorial languages should remain available');
for (const [language, pack] of Object.entries(labels)) {
  assert.equal(pack.steps.length, 7, `${language} should have seven feature steps after welcome`);
  assert.ok(pack.welcomeTitle, `${language} should have a localized welcome title`);
}

const navs = new Set([...source.matchAll(/data-nav="([^"]+)"/g)].map((match) => match[1]));
assert.ok(navs.has('overview'), 'welcome should spotlight the Overview section');
for (const [language, pack] of Object.entries(labels)) {
  for (const step of pack.steps) {
    const navTarget = step.target.match(/^\[data-nav="([^"]+)"\]$/);
    if (navTarget) {
      assert.ok(navs.has(navTarget[1]), `${language} tutorial target ${step.target} must exist`);
    } else {
      assert.ok(source.includes(`id="${step.target.slice(1)}"`), `${language} tutorial target ${step.target} must exist`);
    }
  }
}
assert.equal(
  labels.en.welcome,
  "Hello, and welcome to CardioraMed. Let's take a quick look around and see how you can make the most of your medical exam preparation.",
);
assert.deepEqual(
  Array.from(labels.en.steps, (step) => step.text),
  [
    "Let's start with the Q-Bank. Practise with questions for USMLE, PLAB, MBBS and MRCP, then review clear explanations to understand the reasoning behind each answer.",
    "If a topic isn't quite clicking, ask the AI Medical Tutor. It can break down difficult ideas, explain the clinical reasoning and help you work through follow-up questions.",
    'Build confidence in your clinical reasoning with interactive cases based on realistic patient scenarios. Work through each one and practise reaching a diagnosis step by step.',
    'Use flashcards to revisit the facts you need to remember. Test yourself, reveal the answer and keep the high-yield details fresh.',
    "The Study Lab brings useful medical calculators and quick-reference lab ranges together in one place. They're handy study aids, so check important values against trusted guidance.",
    'Clinical Keywords helps you recognise the clues that often point to a classic presentation. Use them to sharpen your pattern recognition before exam day.',
    'Got lecture notes in a PDF? Upload them to PDF-to-MCQ and turn your own study material into practice questions for revision.',
  ],
);
assert.equal(
  labels.ar.welcome,
  'أهلاً فيك بـ CardioraMed. خلينا نعمل جولة سريعة على منصتك المتكاملة للتحضير لامتحانات الطب.',
);
assert.deepEqual(
  Array.from(labels.ar.steps, (step) => step.text),
  [
    'أول شي عنا بنك الأسئلة. فيك تتدرب على آلاف الأسئلة المركّزة لامتحانات USMLE وPLAB وMBBS وMRCP، مع شرح مفصّل لكل سؤال.',
    'إذا علقت بأي فكرة صعبة، اسأل المدرّس الطبي الذكي بأي وقت ليعطيك شرح واضح وفوري وتفكير سريري مبسّط.',
    'قوّي مهاراتك بالتشخيص مع الحالات السريرية التفاعلية يلي بتحاكي حالات مرضى حقيقية.',
    'استخدم البطاقات الذكية لتثبّت المعلومات المهمة بذاكرتك طويلة الأمد بسرعة وبأعلى كفاءة.',
    'بمختبر الدراسة، رح تلاقي أهم الحاسبات الطبية والقيم المرجعية للتحاليل جاهزة قدامك بلمسة وحدة.',
    'أتقن الكلمات المفتاحية للامتحانات مع ميزة Clinical Keywords، يلي بتساعدك تلقط التشخيص بثواني.',
    'وأخيراً، ارفع ملفات محاضراتك بميزة PDF-to-MCQ لتحوّلها فوراً لأسئلة تدريبية مخصصة إلك.',
  ],
);
const tutorialStart = source.indexOf('// 1.5. First-visit guided tour');
const tutorialEnd = source.indexOf('// 2. Online AI Worker', tutorialStart);
assert.ok(tutorialStart >= 0 && tutorialEnd > tutorialStart, 'tutorial module should be delimited');
const tutorialSource = source.slice(tutorialStart, tutorialEnd);
assert.ok(tutorialSource.includes('CARDIORAMED_TUTORIAL_TTS_ENDPOINT'), 'tutorial should expose the TTS endpoint hook');
assert.ok(!tutorialSource.includes('speechSynthesis'), 'tutorial should not use browser speech synthesis');

console.log('Tutorial content checks passed for all eight languages.');
