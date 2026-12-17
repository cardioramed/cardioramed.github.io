const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'ecg-trainer.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = [
  'ecgTrainerForm', 'ecgTrainerFile', 'ecgTrainerInterpretation',
  'ecgTrainerSubmit', 'ecgTrainerClear', 'ecgTrainerStatus', 'ecgTrainerResultWrap',
  'ecgTrainerResult', 'signOutBtn',
];
const elements = Object.fromEntries(ids.map((id) => [id, {
  listeners: {},
  classList: {
    values: new Set(['hidden']),
    add(name) { this.values.add(name); },
    remove(name) { this.values.delete(name); },
    contains(name) { return this.values.has(name); },
  },
  addEventListener(type, fn) { this.listeners[type] = fn; },
}]));
elements.ecgTrainerForm.reset = () => {
  elements.ecgTrainerFile.files = [];
  elements.ecgTrainerInterpretation.value = '';
};
elements.ecgTrainerForm.reset();
const requests = [];
let capabilityEnabled = false;
let capabilityFailure = null;
let capabilityWait = null;
let reviewReply = { mode: 'ecg_vision_v1', reply: '<img onerror=alert(1)> educational feedback' };
const user = { getIdToken: async () => 'test-token' };
const window = { currentCardioraUser: user, cardioraAccessLocked: false, CARDIORAMED_API_BASE: 'https://worker.test' };
class MockFileReader {
  readAsDataURL() { this.result = 'data:image/png;base64,iVBORw0KGgo='; this.onload(); }
}
const context = {
  window,
  document: { getElementById: (id) => elements[id] },
  AbortController,
  FileReader: MockFileReader,
  setTimeout,
  clearTimeout,
  fetch: async (url, options) => {
    requests.push({ url, options });
    if (url.endsWith('/ecg-capabilities')) {
      if (capabilityWait) await capabilityWait;
      if (capabilityFailure) throw capabilityFailure;
      return { ok: capabilityEnabled, status: capabilityEnabled ? 200 : 404, json: async () => ({ ecgVision: 'v1' }) };
    }
    return { ok: true, json: async () => reviewReply };
  },
};
vm.runInNewContext(source, context);

async function submit() {
  await elements.ecgTrainerForm.listeners.submit({ preventDefault() {} });
}
async function main() {
  assert.match(html, /data-nav="ecg-trainer"/);
  assert.match(html, /<section id="view-ecg-trainer"/);
  assert.doesNotMatch(html, /id="ecgTrainerConsent"/);
  assert.match(html, /By selecting Confirm &amp; review, you confirm it contains no personal information and agree to send it through Cloudflare to OpenAI/);
  assert.match(html, />Confirm &amp; review with Cardiora AI<\/button>/);
  assert.match(html, /not validated for clinical use/);
  elements.ecgTrainerFile.files = [{ type: 'application/pdf', size: 20 }];
  await submit();
  assert.equal(requests.length, 0, 'invalid image types must not be uploaded');
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 5 * 1024 * 1024 + 1 }];
  await submit();
  assert.equal(requests.length, 0, 'oversized images must not be uploaded');
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 8 }];
  elements.ecgTrainerInterpretation.value = 'Possible sinus rhythm';
  await submit();
  assert.equal(requests.length, 1, 'an unsupported Worker receives no image');
  assert.match(elements.ecgTrainerStatus.textContent, /not configured/);
  capabilityEnabled = true;
  await submit();
  assert.equal(requests.length, 3);
  const upload = requests[2];
  assert.equal(upload.options.headers.Authorization, 'Bearer test-token');
  assert.deepEqual(JSON.parse(upload.options.body), {
    mode: 'ecg_vision_v1',
    image: 'data:image/png;base64,iVBORw0KGgo=',
    interpretation: 'Possible sinus rhythm',
    deidentified: true,
  });
  assert.equal(elements.ecgTrainerResult.textContent, reviewReply.reply, 'AI content is rendered as text, not HTML');
  assert.equal(elements.ecgTrainerResultWrap.classList.contains('hidden'), false);
  reviewReply = { reply: 'This old Worker ignored the image.' };
  await submit();
  assert.match(elements.ecgTrainerStatus.textContent, /unavailable/);
  assert.equal(elements.ecgTrainerResultWrap.classList.contains('hidden'), true);
  capabilityFailure = new TypeError('Failed to fetch');
  await submit();
  assert.match(elements.ecgTrainerStatus.textContent, /Could not connect to the ECG service/);
  capabilityFailure = null;
  window.cardioraAccessLocked = true;
  const previous = requests.length;
  await submit();
  assert.equal(requests.length, previous, 'locked users cannot invoke AI');
  elements.ecgTrainerClear.listeners.click();
  assert.equal(elements.ecgTrainerResult.textContent, '');
  assert.equal(elements.ecgTrainerFile.files.length, 0);
  window.cardioraAccessLocked = false;
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 8 }];
  let releaseCapability;
  capabilityWait = new Promise((resolve) => { releaseCapability = resolve; });
  const pending = submit();
  assert.equal(elements.ecgTrainerSubmit.disabled, true);
  elements.signOutBtn.listeners.click();
  releaseCapability();
  await pending;
  assert.equal(requests.length, previous + 1, 'sign-out cancels before an image can be sent');
  assert.equal(elements.ecgTrainerSubmit.disabled, false);
  assert.equal(elements.ecgTrainerResultWrap.classList.contains('hidden'), true);
  console.log('ECG trainer checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
