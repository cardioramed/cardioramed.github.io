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
let decodeFailure = false;
let blobSize = 1024;
let canvasEncodings = 0;
let pendingEncoding = null;
let holdEncoding = false;
const releasedUrls = [];
const user = { getIdToken: async () => 'test-token' };
const window = { currentCardioraUser: user, cardioraAccessLocked: false, CARDIORAMED_API_BASE: 'https://worker.test' };
class MockFileReader {
  readAsDataURL(file) {
    this.result = file.type === 'image/jpeg' ? 'data:image/jpeg;base64,/9j/' : 'data:image/png;base64,iVBORw0KGgo=';
    this.onload();
  }
}
class MockImage {
  constructor() { this.naturalWidth = 5000; this.naturalHeight = 3000; }
  set src(value) { if (decodeFailure) this.onerror(); else this.onload(); }
}
const canvas = {
  getContext: () => ({ fillRect() {}, drawImage() {} }),
  toBlob: (callback, type) => {
    canvasEncodings += 1;
    if (holdEncoding) pendingEncoding = () => callback({ type, size: blobSize });
    else callback({ type, size: blobSize });
  },
};
const context = {
  window,
  document: { getElementById: (id) => elements[id], createElement: (tag) => tag === 'canvas' ? canvas : null },
  AbortController,
  FileReader: MockFileReader,
  Image: MockImage,
  URL: { createObjectURL: () => 'blob:test', revokeObjectURL: (url) => releasedUrls.push(url) },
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
  assert.doesNotMatch(html, /By selecting Confirm &amp; review/);
  assert.match(html, />Review with Cardiora AI<\/button>/);
  assert.match(html, /not validated for clinical use/);
  elements.ecgTrainerFile.files = [{ type: 'application/pdf', size: 20 }];
  await submit();
  assert.equal(requests.length, 0, 'invalid image types must not be uploaded');
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 0 }];
  await submit();
  assert.equal(requests.length, 0, 'empty images must not be uploaded');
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
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 25 * 1024 * 1024 }];
  await submit();
  assert.equal(requests.length, 5);
  assert.equal(JSON.parse(requests[4].options.body).image, 'data:image/jpeg;base64,/9j/');
  assert.equal(canvasEncodings, 1);
  assert.deepEqual(releasedUrls, ['blob:test']);
  assert.match(elements.ecgTrainerStatus.textContent, /converted or compressed.*detail may be reduced/i);
  decodeFailure = true;
  await submit();
  assert.equal(requests.length, 6, 'a decoding failure must not upload an image');
  assert.match(elements.ecgTrainerStatus.textContent, /could not open.*PNG or JPEG/i);
  decodeFailure = false;
  blobSize = 5 * 1024 * 1024;
  await submit();
  assert.equal(requests.length, 7, 'images that cannot be compressed must not be sent');
  assert.match(elements.ecgTrainerStatus.textContent, /Could not compress/);
  blobSize = 1024;
  holdEncoding = true;
  const cancelledCompression = submit();
  while (!pendingEncoding) await new Promise((resolve) => setTimeout(resolve, 0));
  elements.signOutBtn.listeners.click();
  pendingEncoding();
  await cancelledCompression;
  assert.equal(requests.length, 8, 'sign-out during compression must not send the image');
  holdEncoding = false;
  elements.ecgTrainerFile.files = [{ type: 'image/png', size: 8 }];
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
  capabilityWait = null;
  reviewReply = { mode: 'ecg_vision_v1', reply: 'Educational feedback' };
  for (const type of ['image/webp', 'image/heic', '']) {
    elements.ecgTrainerFile.files = [{ type, size: 100 }];
    const before = requests.length;
    await submit();
    assert.equal(requests.length, before + 2, `${type || 'unknown'} must be converted and sent`);
    assert.equal(JSON.parse(requests[before + 1].options.body).image, 'data:image/jpeg;base64,/9j/');
    assert.match(elements.ecgTrainerStatus.textContent, /converted or compressed/);
  }
  decodeFailure = true;
  elements.ecgTrainerFile.files = [{ type: 'image/heic', size: 100 }];
  const before = requests.length;
  await submit();
  assert.equal(requests.length, before + 1, 'unsupported format must not be sent');
  assert.match(elements.ecgTrainerStatus.textContent, /could not open.*PNG or JPEG/i);
  assert.match(html, /accept="image\/\*"/);
  assert.match(html, /animated images use one frame/);
  console.log('ECG trainer checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
