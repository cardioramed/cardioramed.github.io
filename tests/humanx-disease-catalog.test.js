const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '../anatomy-explorer');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function catalog() {
  const window = {};
  vm.runInNewContext(read('js/core/atlas-reading.js'), { window });
  return window;
}

test('catalog mappings resolve to source meshes and unique documented conditions', () => {
  const window = catalog();
  const ids = new Set();
  for (const reference of ['body', 'female']) {
    const manifest = JSON.parse(read(`models/${reference}/manifest.json`));
    Object.values(manifest.systems).flat().forEach(part => ids.add(part.id));
  }
  const topics = new Map(window.atlasDiseaseCatalog.map(topic => [topic.id, topic]));
  assert.equal(topics.size, window.atlasDiseaseCatalog.length);
  for (const [part, conditions] of Object.entries(window.atlasReading)) {
    assert.ok(ids.has(part), `unknown mesh ${part}`);
    assert.equal(new Set(conditions).size, conditions.length);
    conditions.forEach(id => assert.ok(topics.has(id), `unknown condition ${id}`));
  }
  for (const topic of topics.values()) {
    assert.ok(topic.system && topic.organ && topic.specialty);
    assert.match(topic.sourceUrl, /^https:\/\/medlineplus\.gov\//);
  }
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  assert.deepEqual(Object.keys(profiles).sort(),
    [...topics.values()].filter(topic => topic.hasAtlasProfile).map(topic => topic.id).sort());
  Object.values(profiles).forEach(profile => assert.ok(profile.overview && profile.references.length));
  assert.ok(window.atlasReading.HRAF0066.includes('atlas_disease_meningitis'));
  assert.ok(window.atlasReading.FJ1289.includes('atlas_disease_corneal_ulcer'));
});

test('disease search filters by system, organ and specialty without returning anatomy', () => {
  const window = catalog();
  window.anatomyData = {
    structures: new Map([['structure_heart', { id: 'structure_heart', name: 'Heart', system: 'Cardiovascular' }]]),
    diseases: new Map(window.atlasDiseaseCatalog.map(topic => [topic.id, topic]))
  };
  vm.runInNewContext(read('js/core/search-engine.js'), { window });
  const search = new window.AnatomySearch();
  search.searchIndex = search._buildSearchIndex();
  const results = search.search('', { system: 'Nervous', organ: 'Meninges', specialty: 'Neurology' });
  assert.equal(results.structures.length, 0);
  assert.equal(results.diseases.length, 5);
  assert.ok(results.diseases.some(disease => disease.name === 'Meningitis'));
  assert.equal(search.search('corneal').diseases[0].name, 'Corneal ulcer');
});

test('a late profile response does not replace a newly selected structure', async () => {
  const window = catalog();
  const disease = window.atlasDiseaseCatalog.find(item => item.name === 'Meningitis');
  const structure = { id: 'HRAF0066', name: 'Dura mater', atlasOnly: true, linkedDiseases: [disease.id] };
  window.anatomyData = {
    getDisease: id => id === disease.id ? disease : undefined,
    getStructure: id => id === structure.id ? structure : undefined
  };
  const element = { innerHTML: '', style: {}, classList: { add() {}, remove() {} } };
  const document = {
    querySelector: () => element,
    createElement: () => ({ set textContent(value) { this.innerHTML = value; }, innerHTML: '' })
  };
  let resolve;
  const fetch = () => new Promise(done => { resolve = done; });
  vm.runInNewContext(read('js/ui/info-panel.js'), { window, document, fetch, console });
  const panel = new window.InfoPanel('#infoPanel');
  const pending = panel.displayDisease(disease.id);
  panel.displayStructure(structure.id);
  resolve({ ok: true, json: async () => ({ [disease.id]: { overview: 'Meningitis' } }) });
  await pending;
  assert.equal(panel.currentStructure.id, structure.id);
  assert.match(element.innerHTML, /Dura mater/);
});

test('a selected structure opens a detailed disease profile and can be restored', async () => {
  const window = catalog();
  const disease = window.atlasDiseaseCatalog.find(item => item.name === 'Chronic kidney disease');
  const structure = { id: 'HRAF0553', name: 'Kidney cortex', atlasOnly: true, linkedDiseases: [disease.id] };
  window.anatomyData = {
    getDisease: id => id === disease.id ? disease : undefined,
    getStructure: id => id === structure.id ? structure : undefined
  };
  const element = { innerHTML: '', style: {}, classList: { add() {}, remove() {} } };
  const document = {
    querySelector: () => element,
    createElement: () => ({ set textContent(value) { this.innerHTML = value; }, innerHTML: '' })
  };
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  const fetch = async () => ({ ok: true, json: async () => profiles });
  vm.runInNewContext(read('js/ui/info-panel.js'), { window, document, fetch, console });
  const panel = new window.InfoPanel('#infoPanel');
  panel.displayStructure(structure.id);
  await panel.displayDisease(disease.id);
  assert.match(element.innerHTML, /Classification &amp; Types|Classification & Types/);
  assert.match(element.innerHTML, /albumin-to-creatinine/);
  assert.match(element.innerHTML, /Back to Kidney cortex/);
  panel.displayStructure(structure.id);
  assert.equal(panel.currentDisease, null);
  assert.match(element.innerHTML, /Kidney cortex/);
});

test('female pelvic anatomy and newly detailed conditions remain connected to their source meshes', async () => {
  const window = catalog();
  const structures = new Map();
  const diseases = new Map(window.atlasDiseaseCatalog.map(topic => [topic.id, topic]));
  window.anatomyData = {
    structures,
    getStructure: id => structures.get(id),
    getDisease: id => diseases.get(id)
  };
  const elements = new Map();
  const panelElement = { innerHTML: '', style: {}, classList: { add() {}, remove() {} } };
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, {});
      return elements.get(id);
    },
    querySelector: () => panelElement,
    createElement: () => ({ set textContent(value) { this.innerHTML = value; }, innerHTML: '' })
  };
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  vm.runInNewContext(read('js/3d/body-atlas.js'), { window, document });
  vm.runInNewContext(read('js/ui/info-panel.js'), {
    window, document, fetch: async () => ({ ok: true, json: async () => profiles }), console
  });
  const atlas = new window.BodyAtlas({}, {});
  const panel = new window.InfoPanel('#infoPanel');
  for (const [id, name, system, disease, expected] of [
    ['HRAF0432', 'Left ovary', 'reproductive', 'atlas_disease_endometriosis', /normal examination or ultrasound does not rule out/i],
    ['HRAF0494', 'Body of pancreas', 'endocrine', 'atlas_disease_diabetes', /insulin/i],
    ['HRAF0911', 'Femur (right)', 'skeletal', 'atlas_disease_osteoporosis', /DXA/]
  ]) {
    atlas.registerPart({ id, name }, system);
    assert.ok(structures.get(id).linkedDiseases.includes(disease));
    panel.displayStructure(id);
    await panel.displayDisease(disease);
    assert.match(panelElement.innerHTML, expected);
    assert.ok(panelElement.innerHTML.includes(`Back to ${name}`));
    panel.displayStructure(id);
    assert.equal(panel.currentDisease, null);
  }
  assert.match(structures.get('HRAF0432').histology, /follicles/i);
  atlas.registerPart({ id: 'HRAF0435', name: 'Body of uterus' }, 'reproductive');
  assert.match(structures.get('HRAF0435').embryology, /paramesonephric/i);
});


test('expanded clinical profiles are complete, linked and contain references', () => {
  const window = catalog();
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  const expected = ['Stroke', 'Peptic ulcer', 'Bladder cancer', 'Eczema', 'Cataracts', 'Lymphoma'];
  for (const name of expected) {
    const topic = window.atlasDiseaseCatalog.find(item => item.name === name);
    assert.ok(topic, name + ' catalog entry');
    assert.equal(topic.hasAtlasProfile, true, name + ' profile flag');
    const profile = profiles[topic.id];
    assert.ok(profile && profile.overview && profile.pathophysiology && profile.diagnosis && profile.management, name + ' core content');
    assert.ok(Array.isArray(profile.references) && profile.references.length >= 2, name + ' references');
    assert.ok(profile.references.every(ref => ref.startsWith('https://')), name + ' reference URLs');
  }
});


test('second expansion adds ten linked, referenced clinical profiles', () => {
  const window = catalog();
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  const expected = ['Aortic aneurysm', 'Aortic dissection', 'Pancreatitis', 'Cirrhosis', 'COPD', 'Colorectal cancer', 'Appendicitis', 'Retinal detachment', 'Benign prostatic hyperplasia', 'Spinal cord injury'];
  for (const name of expected) {
    const topic = window.atlasDiseaseCatalog.find(item => item.name === name);
    assert.ok(topic, name + ' catalog entry');
    assert.equal(topic.hasAtlasProfile, true, name + ' profile flag');
    assert.ok(window.atlasReading && Object.values(window.atlasReading).some(ids => ids.includes(topic.id)), name + ' linked to a structure');
    const profile = profiles[topic.id];
    assert.ok(profile && profile.overview && profile.relevantAnatomy && profile.pathophysiology && profile.diagnosis && profile.management, name + ' clinical sections');
    assert.ok(Array.isArray(profile.references) && profile.references.length >= 2, name + ' references');
    assert.ok(profile.references.every(ref => ref.startsWith('https://')), name + ' secure reference URLs');
  }
});


test('third expansion adds ten anatomy-linked, referenced HumanX disease profiles', () => {
  const window = catalog();
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  const expected = ['Cholecystitis', 'GERD', 'Kidney stones', 'Hepatitis B', 'Prostate cancer', 'Testicular cancer', 'Uterine fibroids', 'Ovarian cancer', 'Adrenal insufficiency', 'Rectal cancer'];
  for (const name of expected) {
    const topic = window.atlasDiseaseCatalog.find(item => item.name === name);
    assert.ok(topic, name + ' catalog entry');
    assert.equal(topic.hasAtlasProfile, true, name + ' profile flag');
    assert.ok(Object.values(window.atlasReading).some(ids => ids.includes(topic.id)), name + ' linked to anatomy');
    const profile = profiles[topic.id];
    assert.ok(profile && profile.overview && profile.relevantAnatomy && profile.pathophysiology && profile.diagnosis && profile.management, name + ' core sections');
    assert.ok(Array.isArray(profile.references) && profile.references.length >= 2, name + ' references');
    assert.ok(profile.references.every(ref => ref.startsWith('https://')), name + ' HTTPS references');
  }
});


test('fourth expansion adds ten linked organ-specific clinical profiles', () => {
  const window = catalog();
  const profiles = JSON.parse(read('data/atlas-disease-profiles.json'));
  const expected = ["Renal cell carcinoma","Pyelonephritis","Nephrotic syndrome","Autosomal dominant polycystic kidney disease","Pancreatic adenocarcinoma","Pancreatic neuroendocrine tumour","Splenic rupture","Splenomegaly","Bronchiectasis","Tracheal stenosis"];
  for (const name of expected) {
    const topic = window.atlasDiseaseCatalog.find(item => item.name === name);
    assert.ok(topic, name + ' catalog entry');
    assert.equal(topic.hasAtlasProfile, true, name + ' profile flag');
    assert.ok(Object.values(window.atlasReading).some(ids => ids.includes(topic.id)), name + ' linked to anatomy');
    const profile = profiles[topic.id];
    assert.ok(profile && profile.overview && profile.relevantAnatomy && profile.pathophysiology && profile.diagnosis && profile.management, name + ' core sections');
    assert.ok(Array.isArray(profile.references) && profile.references.length >= 2, name + ' references');
    assert.ok(profile.references.every(ref => ref.startsWith('https://')), name + ' HTTPS references');
  }
});
