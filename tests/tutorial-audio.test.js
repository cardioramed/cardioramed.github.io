const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const tutorialStart = source.indexOf('// 1.5. First-visit guided tour');
const tutorialEnd = source.indexOf('// 2. Online AI Worker', tutorialStart);
assert.ok(tutorialStart >= 0 && tutorialEnd > tutorialStart, 'tutorial module must be present');

class MockClassList {
  constructor(...values) {
    this.values = new Set(values);
  }
  add(value) {
    this.values.add(value);
  }
  remove(value) {
    this.values.delete(value);
  }
  contains(value) {
    return this.values.has(value);
  }
  toggle(value, force) {
    if (force === undefined ? !this.contains(value) : force) this.add(value);
    else this.remove(value);
  }
}

class MockElement {
  constructor(...classes) {
    this.classList = new MockClassList(...classes);
    this.listeners = {};
    this.attributes = {};
    this.children = [];
  }
  addEventListener(type, callback) {
    this.listeners[type] = callback;
  }
  appendChild(child) {
    this.children.push(child);
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  removeAttribute(name) {
    delete this.attributes[name];
  }
  scrollIntoView() {}
}

async function main() {
  const elements = new Map([
    ['tutorialModal', new MockElement('hidden')],
    ['tutorialLanguage', new MockElement()],
    ['tutorialLanguageRow', new MockElement()],
    ['tutorialNextBtn', new MockElement()],
    ['tutorialSkipBtn', new MockElement()],
    ['tutorialCloseBtn', new MockElement()],
    ['tutorialBackBtn', new MockElement()],
    ['tutorialSoundBtn', new MockElement()],
    ['tutorialSoundText', new MockElement()],
    ['openTutorialBtn', new MockElement()],
    ['tutorialTitle', new MockElement()],
    ['tutorialText', new MockElement()],
    ['tutorialProgress', new MockElement()],
    ['tutorialLanguageLabel', new MockElement()],
  ]);
  const targets = new Map();
  for (const name of [
    'overview',
    'qbank',
    'tutor',
    'clinical-cases',
    'flashcards',
    'study-lab',
    'clinical-keywords',
    'pdf-engine',
  ]) {
    targets.set(`[data-nav="${name}"]`, new MockElement());
  }

  const requests = [];
  const audioInstances = [];
  const notices = [];
  const localValues = new Map([
    ['cm_lang', 'en'],
    ['cardioramed_tutorial_seen', 'true'],
  ]);
  const audioBlob = { size: 12, type: 'audio/mpeg' };
  class MockAudio {
    constructor(url) {
      this.url = url;
      this.paused = false;
      audioInstances.push(this);
    }
    play() {
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
    removeAttribute() {}
    load() {}
  }

  const window = {
    CARDIORAMED_TUTORIAL_TTS_ENDPOINT: 'https://tts.example.test/tutorial',
    addEventListener() {},
  };
  const context = {
    window,
    document: {
      documentElement: { dir: 'ltr' },
      getElementById: (id) => elements.get(id),
      createElement: () => ({}),
      querySelector: (selector) => targets.get(selector) || null,
    },
    localStorage: {
      getItem: (key) => localValues.get(key) || null,
      setItem: (key, value) => localValues.set(key, value),
    },
    fetch: async (url, options) => {
      requests.push({ url, options });
      return {
        ok: true,
        headers: { get: () => 'audio/mpeg' },
        blob: async () => audioBlob,
      };
    },
    Audio: MockAudio,
    URL: {
      createObjectURL: () => `blob:audio-${audioInstances.length + 1}`,
      revokeObjectURL() {},
    },
    AbortController,
    showToast: (message) => notices.push(message),
    switchView() {},
    console,
    setTimeout() {},
  };

  vm.runInNewContext(source.slice(tutorialStart, tutorialEnd), context);
  window.cardioraOpenTutorial();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(elements.get('tutorialTitle').textContent, '1. Welcome & Overview');
  assert.equal(elements.get('tutorialProgress').textContent, '1 / 8');
  assert.equal(requests.length, 1, 'welcome should request a neural voiceover');
  assert.equal(
    JSON.parse(requests[0].options.body).input,
    "Hello, and welcome to CardioraMed. Let's take a quick look around and see how you can make the most of your medical exam preparation.",
  );
  assert.match(JSON.parse(requests[0].options.body).instructions, /British English accent \(en-GB\)/);
  assert.equal(audioInstances.length, 1, 'returned MP3 should play');

  elements.get('tutorialNextBtn').listeners.click();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(elements.get('tutorialTitle').textContent, '2. Q-Bank');
  assert.equal(elements.get('tutorialProgress').textContent, '2 / 8');
  assert.equal(audioInstances[0].paused, true, 'changing steps should stop the previous audio');
  assert.equal(JSON.parse(requests[1].options.body).input, "Let's start with the Q-Bank. Practise with questions for USMLE, PLAB, MBBS and MRCP, then review clear explanations to understand the reasoning behind each answer.");

  elements.get('tutorialSoundBtn').listeners.click();
  assert.equal(audioInstances[1].paused, true, 'mute should stop current playback');
  const requestCountWhenMuted = requests.length;
  elements.get('tutorialNextBtn').listeners.click();
  assert.equal(requests.length, requestCountWhenMuted, 'muted navigation should not request audio');

  elements.get('tutorialSoundBtn').listeners.click();
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(audioInstances.length >= 3, 'unmute should resume narration for the current step');
  elements.get('tutorialCloseBtn').listeners.click();
  assert.equal(elements.get('tutorialModal').classList.contains('hidden'), true);
  assert.equal(audioInstances.at(-1).paused, true, 'closing should stop current playback');
  assert.deepEqual(notices, []);
  console.log('Tutorial audio endpoint, transition, mute, and cleanup checks passed.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
