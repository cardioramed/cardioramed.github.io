const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dataPath = path.join(__dirname, '../anatomy-explorer/data/organ-encyclopedia.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

test('organ encyclopedia has a valid versioned profile catalogue', () => {
  assert.equal(data.schemaVersion, 1);
  assert.ok(data.profiles && typeof data.profiles === 'object');
  assert.ok(data.disclaimer && /educational/i.test(data.disclaimer));
  for (const [key, profile] of Object.entries(data.profiles)) {
    assert.equal(profile.id, key);
    assert.ok(profile.name);
    assert.ok(profile.overview);
    assert.ok(Array.isArray(profile.linkedStructureIds) && profile.linkedStructureIds.length > 0);
    for (const field of ['anatomy', 'histology', 'physiology', 'pathophysiology']) {
      assert.ok(Array.isArray(profile[field]) && profile[field].length > 0, key + ': ' + field);
    }
    assert.ok(Array.isArray(profile.conditions));
    const conditionIds = new Set();
    for (const condition of profile.conditions) {
      assert.ok(condition.id && condition.name && condition.summary);
      assert.ok(!conditionIds.has(condition.id), 'duplicate condition ' + condition.id);
      conditionIds.add(condition.id);
      assert.ok(Array.isArray(condition.pathogenesis) && condition.pathogenesis.length > 0);
      assert.ok(Array.isArray(condition.references) && condition.references.length > 0);
      for (const reference of condition.references) {
        assert.match(reference, /^https:\/\//);
      }
    }
  }
});

test('left ventricular aliases resolve to the same organ profile', () => {
  const window = {};
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/core/anatomy-data.js'), 'utf8');
  vm.runInNewContext(source, { window });
  const anatomy = window.anatomyData;
  anatomy.organEncyclopedia = data;
  for (const name of ['Left Ventricle', 'LV', 'Cavity of left ventricle', 'left ventricular cavity']) {
    assert.equal(anatomy.getOrganProfile({ name }).id, 'left_ventricle', name);
  }
  assert.equal(anatomy.getOrganProfile({ name: 'Unmapped structure' }), null);
});
