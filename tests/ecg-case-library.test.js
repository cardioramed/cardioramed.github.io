const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'ecg-trainer.js'), 'utf8');
const recordings = fs.readFileSync(path.join(root, 'ecg-recording-samples.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = [
  'ecgCaseSelect', 'ecgCaseLead', 'ecgCaseTrace', 'ecgCaseDetails',
  'ecgCaseSummary', 'ecgCaseRecognition', 'ecgCaseReasoning', 'ecgCaseCaveat',
];
function setup(loadRecordings) {
  const elements = Object.fromEntries(ids.map((id) => [id, {
    listeners: {},
    classList: {
      hidden: true,
      remove(name) { if (name === 'hidden') this.hidden = false; },
    },
    addEventListener(type, handler) { this.listeners[type] = handler; },
    textContent: '',
    innerHTML: '',
  }]));
  const context = { document: { getElementById: (id) => elements[id] || null } };
  vm.createContext(context);
  if (loadRecordings) vm.runInContext(recordings, context);
  vm.runInContext(source, context);
  return { elements, context };
}

const { elements, context } = setup(true);
const expected = {
  'normal-100': ['100', 10, 'f65fb8c85a15978dd5b53271e388f1ed9eacaec9f1ce38e3db0665601a79f9dc'],
  'pac-100': ['100', 3, '2584ba5050d7c61c725d76015f937f4a336fd1ea9545b47de28512da314ca435'],
  'af-201': ['201', 10, '524f6f0f0cb568c1cb5dd5e0be8df5ff82d8b9bd1a3811096badf43d6f7ddcbd'],
  'pvc-200': ['200', 3, '820faad2ada5d92dac9354a231255db6479689a2bf3d0a64f1fa5628fe86f5a8'],
};
const optionIds = [...elements.ecgCaseSelect.innerHTML.matchAll(/value="([^"]+)"/g)].map((match) => match[1]);
assert.deepEqual(optionIds, Object.keys(expected));
for (const [id, [record, start, hash]] of Object.entries(expected)) {
  const samples = context.ecgRecordingSamples[id];
  assert.equal(samples.length, 2160);
  assert.equal(crypto.createHash('sha256').update(samples.join(',')).digest('hex'), hash);
  elements.ecgCaseSelect.value = id;
  elements.ecgCaseSelect.listeners.change();
  assert.equal(elements.ecgCaseLead.textContent, `MIT-BIH record ${record} • MLII • ${start}–${start + 6} seconds`);
  assert.match(elements.ecgCaseTrace.innerHTML, /Real MLII ECG excerpt/);
  const coordinates = [...elements.ecgCaseTrace.innerHTML.matchAll(/(?:M|L)(\d+\.\d{3}) (\d+\.\d{3})/g)];
  assert.equal(coordinates.length, samples.length);
  coordinates.forEach((point, i) => {
    assert.equal(point[1], (i * 25 / 360).toFixed(3));
    assert.equal(point[2], (25 - samples[i] / 20).toFixed(3));
    assert.ok(Number(point[2]) > 0 && Number(point[2]) < 50, 'signal is not clipped');
  });
  assert.match(elements.ecgCaseCaveat.textContent, /^Important:/);
}
assert.equal(elements.ecgCaseDetails.classList.hidden, false);
elements.ecgCaseSelect.value = 'pac-100';
elements.ecgCaseSelect.listeners.change();
assert.match(elements.ecgCaseSummary.textContent, /2\.68 seconds into this excerpt/);
assert.match(html, /doi\.org\/10\.13026\/C2F305/);
assert.match(html, /opendatacommons\.org\/licenses\/by\/1-0/);
assert.match(html, /0\.2 seconds horizontally and 0\.5 mV vertically/);
assert.match(html, /not a collection of 12-lead ECGs for every disease/);
assert.match(html, /not been independently clinically validated/);
assert.ok(html.indexOf('ecg-recording-samples.js') < html.indexOf('ecg-trainer.js'));

const unavailable = setup(false).elements;
assert.equal(unavailable.ecgCaseSelect.disabled, true);
assert.match(unavailable.ecgCaseSelect.innerHTML, /Recordings unavailable/);
assert.equal(unavailable.ecgCaseDetails.classList.hidden, true);
console.log('Real ECG library checks passed.');
