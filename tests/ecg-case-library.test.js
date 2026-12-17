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
  'svt-209': ['209', 558, '90abbfd0bf7f4430f52f053e5b25ae4319c663ea1ea471b35f0ad494e08c6aee'],
  'paced-217': ['217', 5, 'e0e0985639e825e88c0c3b54e777d977f9f808f07b4710fd452468f3bf863124'],
  'flutter-222': ['222', 725, '17abd05b793beae2fd9a6dae7f6b8c45230c75376441845c11aa5d19bc71304a'],
  'vt-223': ['223', 590, '84a601c68a4c1bf0784f2c7228cb7ee78c90cdc285d9e8901175c5e71f469846'],
  'preexcitation-230': ['230', 6, '07f61489f54b28b889dec95f7bcdcac461535848dfc98e90cf6c1c2e0f503d76'],
  'avblock-231': ['231', 105, 'f83531120d338262ac35c0baf73d0255feddb4cd41c079e45d5f2dca2612b2a9'],
  'trigeminy-201': ['201', 670, '7f57bc7661c6016b91966abaec1f5dcdc1e3ddf36d224b1b95e44f56caa0c662'],
  'lbbb-109': ['109', 216, '6bfe5ab605bd13080a133f8590db47afde12f0b0f9c111c807c532c7578b5159'],
  'rbbb-118': ['118', 10, '2b91b2c22050166f33b92b9ab14f683dae779c696fe3ba895cf1424911f9ae89'],
  'atrial-bigeminy-222': ['222', 677, 'a0a3310f679c543e9e7296ba914f46a46aa2362171cce1e388f8f9024dd9ca37'],
  'junctional-201': ['201', 515, 'e26f0fc0364b9455dd0c85a4a427daf179390d0f43adff2b26166accf4670caf'],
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
