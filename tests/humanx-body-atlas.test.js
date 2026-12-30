const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '../anatomy-explorer/models/body');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));

function glbMetadata(file) {
  const buffer = fs.readFileSync(file);
  assert.equal(buffer.readUInt32LE(0), 0x46546c67);
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);
  const length = buffer.readUInt32LE(12);
  assert.equal(buffer.readUInt32LE(16), 0x4e4f534a);
  return JSON.parse(buffer.subarray(20, 20 + length).toString('utf8'));
}

test('all systems have valid pickable triangle ranges', () => {
  const expected = ['cardiovascular', 'nervous', 'respiratory', 'digestive', 'muscular',
    'skeletal', 'endocrine', 'urinary', 'reproductive', 'lymphatic', 'integumentary', 'sensory'];
  assert.deepEqual(Object.keys(manifest.systems).sort(), expected.sort());
  const ids = new Set();
  for (const [system, parts] of Object.entries(manifest.systems)) {
    const gltf = glbMetadata(path.join(root, `${system}.glb`));
    const meshes = new Map(gltf.meshes.map(mesh => [mesh.name, mesh]));
    const next = new Map();
    assert.ok(parts.length > 0, system);
    for (const part of parts) {
      assert.ok(!ids.has(part.id), `duplicate ${part.id}`);
      ids.add(part.id);
      assert.ok(part.name && part.bounds.flat().every(Number.isFinite));
      const mesh = meshes.get(part.batch);
      assert.ok(mesh, `${system}: ${part.id} has no batch`);
      assert.equal(part.indexStart, next.get(part.batch) || 0);
      assert.equal(part.indexCount % 3, 0);
      const indexCount = gltf.accessors[mesh.primitives[0].indices].count;
      assert.ok(part.indexStart + part.indexCount <= indexCount);
      next.set(part.batch, part.indexStart + part.indexCount);
    }
    for (const [name, mesh] of meshes) {
      assert.equal(next.get(name), gltf.accessors[mesh.primitives[0].indices].count);
    }
  }
  assert.ok(ids.size > 2000);
});

test('surface and corrected cerebral structures are in the right systems', () => {
  assert.ok(manifest.systems.integumentary.some(part => part.id === 'FJ2810' && part.name === 'Skin'));
  for (const id of ['FJ1730', 'FJ1731', 'FJ1752', 'FJ1767', 'FJ1814']) {
    assert.ok(manifest.systems.nervous.some(part => part.id === id));
    assert.ok(!manifest.systems.cardiovascular.some(part => part.id === id));
  }
});

test('female anatomy batches and selectable source structures are consistent', () => {
  const dir = path.join(__dirname, '../anatomy-explorer/models/female');
  const female = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json')));
  const expected = ['surface', 'integumentary', 'sensory', 'nervous', 'muscular', 'pregnancy',
    'reproductive', 'digestive', 'urinary', 'cardiovascular', 'respiratory', 'lymphatic',
    'skeletal', 'borrowed', 'donor_muscle', 'endocrine'];
  assert.deepEqual(Object.keys(female.systems).sort(), expected.sort());
  const seen = new Set();
  for (const [system, parts] of Object.entries(female.systems)) {
    const gltf = glbMetadata(path.join(dir, `${system}.glb`));
    const meshes = new Map(gltf.meshes.map(mesh => [mesh.name, mesh]));
    const next = new Map();
    assert.ok(parts.length > 0, system);
    for (const part of parts) {
      if (system !== 'surface' && system !== 'endocrine') {
        assert.ok(!seen.has(part.id), `duplicate ${part.id}`);
        seen.add(part.id);
      }
      assert.ok(part.name && part.bounds.flat().every(Number.isFinite));
      const mesh = meshes.get(part.batch);
      assert.ok(mesh, `${system}: ${part.id} has no batch`);
      assert.equal(part.indexStart, next.get(part.batch) || 0);
      assert.equal(part.indexCount % 3, 0);
      const count = gltf.accessors[mesh.primitives[0].indices].count;
      assert.ok(part.indexStart + part.indexCount <= count);
      next.set(part.batch, part.indexStart + part.indexCount);
    }
    for (const [name, mesh] of meshes) {
      assert.equal(next.get(name), gltf.accessors[mesh.primitives[0].indices].count);
    }
  }
  assert.equal(female.systems.surface[0].name, 'Skin');
  assert.ok(female.systems.nervous.some(part => part.name.includes('frontal gyrus')));
  assert.ok(female.systems.nervous.some(part => part.name.includes('spinal cord')));
  assert.ok(female.systems.respiratory.some(part => part.name.includes('bronchopulmonary segment')));
  assert.ok(female.systems.reproductive.some(part => part.name === 'Left ovary'));
  assert.ok(female.systems.endocrine.some(part => part.name === 'Left ovary'));
  assert.ok(female.systems.endocrine.some(part => part.name.includes('Pineal body')));
});

test('female complete-body surface is a standard glTF skin mesh with a skin material', () => {
  const file = path.join(__dirname, '../anatomy-explorer/models/female/overview.glb');
  const gltf = glbMetadata(file);
  assert.deepEqual(gltf.meshes.map(mesh => mesh.name), ['batch_0']);
  const primitive = gltf.meshes[0].primitives[0];
  assert.equal(primitive.mode, 4);
  assert.ok(primitive.attributes.POSITION !== undefined);
  assert.ok(primitive.attributes.NORMAL !== undefined);
  assert.equal(gltf.accessors[primitive.indices].count % 3, 0);
  const color = gltf.materials[primitive.material].pbrMetallicRoughness.baseColorFactor;
  assert.deepEqual(color, [0.84, 0.68, 0.58, 1]);
  const positions = gltf.accessors[primitive.attributes.POSITION];
  assert.ok(positions.count > 30000);
  assert.ok(positions.min[1] >= 0);
  assert.ok(positions.max[1] > 1.6);
  assert.match(gltf.asset.copyright, /MakeHuman \(CC0\).*open-anatomy-3d \(CC BY 4.0\)/);
});

test('picking a batched triangle selects its corresponding structure', () => {
  const elements = new Map();
  const document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  } };
  const window = {};
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/body-atlas.js'), 'utf8');
  vm.runInNewContext(source, { window, document });
  const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) };
  const first = { id: 'a', indexStart: 0, indexCount: 6 };
  const second = { id: 'b', indexStart: 6, indexCount: 3 };
  const hit = { faceIndex: 2, object: { userData: { parts: [first, second] } } };
  const scene = {
    renderer: { domElement: canvas },
    mouse: { set() {} },
    raycaster: { setFromCamera() {}, intersectObjects: () => [hit] },
    camera: {}
  };
  const atlas = new window.BodyAtlas(scene, {});
  atlas.activeBatches = [hit.object];
  atlas.select = part => { atlas.selected = part; };
  atlas.pick({ target: canvas, clientX: 50, clientY: 50 });
  assert.equal(atlas.selected.id, 'b');
});

test('cornea source meshes receive shared detailed anatomy and keep disease links', () => {
  const elements = new Map();
  const document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  } };
  const structures = new Map();
  const window = {
    atlasReading: { HRAF0041: ['atlas_disease_corneal_ulcer'] },
    anatomyData: { structures, getStructure: id => structures.get(id) }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/body-atlas.js'), 'utf8'), { window, document });
  const atlas = new window.BodyAtlas({}, {});
  atlas.registerPart({ id: 'HRAF0041', name: 'Cornea (right)' }, 'sensory');
  const cornea = structures.get('HRAF0041');
  assert.match(cornea.histology, /stroma/i);
  assert.match(cornea.embryology, /neural crest/i);
  assert.ok(cornea.linkedDiseases.includes('atlas_disease_corneal_ulcer'));
});

test('female overview reshapes a copy and system views restore the reference geometry', () => {
  const window = {};
  const document = { getElementById: () => ({}) };
  const THREE = { MathUtils: { smoothstep(value, min, max) {
    const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
    return t * t * (3 - 2 * t);
  } } };
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/body-atlas.js'), 'utf8');
  vm.runInNewContext(source, { window, document, THREE });
  const points = [[0.12, 0.99, 0.07], [0.3, 0.99, 0.07], [0.03, 1.65, 0]];
  const original = {
    clone() {
      const copy = points.map(point => [...point]);
      return {
        attributes: { position: {
          count: copy.length,
          getX: i => copy[i][0], getY: i => copy[i][1], getZ: i => copy[i][2],
          setXYZ: (i, x, y, z) => { copy[i] = [x, y, z]; }
        } },
        points: copy, computeVertexNormals() {}, computeBoundingBox() {}, computeBoundingSphere() {}
      };
    }
  };
  const overview = window.BodyAtlas.makeFemaleOverview(original);
  assert.ok(overview.points[0][0] < points[0][0]);
  assert.ok(overview.points[0][2] < points[0][2]);
  assert.deepEqual(overview.points[1], points[1]);
  assert.ok(Math.abs(overview.points[2][0] - points[2][0]) < 1e-8);
  assert.deepEqual(points[0], [0.12, 0.99, 0.07]);

  const mesh = { isMesh: true, geometry: original,
    userData: { parts: [], referenceGeometry: original, overviewGeometry: overview }, material: {} };
  const group = { traverse: callback => callback(mesh) };
  const atlas = new window.BodyAtlas({ invalidate() {} }, {});
  atlas.groups.set('surface', group);
  atlas.surfaceSystem = 'surface';
  atlas.contextInput = { value: 'transparent' };
  atlas.keys = ['surface'];
  atlas.current = 'body';
  atlas.applyVisibility();
  assert.equal(mesh.geometry, overview);
  atlas.keys = ['reproductive'];
  atlas.current = 'reproductive';
  atlas.applyVisibility();
  assert.equal(mesh.geometry, original);
  atlas.keys = ['surface'];
  atlas.current = 'body';
  atlas.applyVisibility();
  assert.equal(mesh.geometry, overview);
});

test('touch tap selects without a synthetic click, but a drag does not', () => {
  const window = {};
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/scene-manager.js'), 'utf8');
  vm.runInNewContext(source, { window, THREE: {}, Date, Math });
  const listeners = {};
  const canvas = {};
  const manager = Object.create(window.SceneManager.prototype);
  manager.container = { addEventListener(name, callback) { listeners[name] = callback; } };
  manager.renderer = { domElement: canvas };
  const picks = [];
  manager.atlas = { pick(event) { picks.push(event); } };
  manager._setupInteraction();
  const touch = (x, y) => ({ clientX: x, clientY: y });
  listeners.touchstart({ target: canvas, touches: [touch(10, 20)] });
  listeners.touchend({ changedTouches: [touch(10, 20)] });
  assert.equal(picks.length, 1);
  listeners.click({ clientX: 10, clientY: 20 });
  assert.equal(picks.length, 1);
  listeners.touchstart({ target: canvas, touches: [touch(10, 20)] });
  listeners.touchmove({ touches: [touch(50, 20)] });
  listeners.touchend({ changedTouches: [touch(50, 20)] });
  assert.equal(picks.length, 1);
});


test('per-structure visibility isolates or hides triangles inside a shared batch', () => {
  const window = {};
  const document = { getElementById: () => ({}) };
  class BufferAttribute {
    constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; }
  }
  const THREE = { BufferAttribute };
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/body-atlas.js'), 'utf8');
  vm.runInNewContext(source, { window, document, THREE });
  const atlas = Object.create(window.BodyAtlas.prototype);
  const baseIndex = { array: new Uint16Array([0, 1, 2, 3, 4, 5]) };
  const max = { id: 'max', name: 'Gluteus maximus (left)', indexStart: 0, indexCount: 3 };
  const min = { id: 'min', name: 'Gluteus minimus (left)', indexStart: 3, indexCount: 3 };
  const mesh = {
    isMesh: true,
    visible: true,
    geometry: { index: baseIndex, setIndex(index) { this.index = index; } },
    userData: { parts: [max, min], baseIndex },
    material: {}
  };
  const group = { visible: true, traverse: callback => callback(mesh) };
  atlas.groups = new Map([['muscular', group]]);
  atlas.keys = ['muscular'];
  atlas.current = 'musculoskeletal';
  atlas.surfaceSystem = 'surface';
  atlas.contextInput = { value: 'isolated' };
  atlas.isolated = false;
  atlas.hiddenPartIds = new Set(['max']);
  atlas.deepMusclesActive = false;
  atlas.selected = null;
  atlas.showAllButton = {};
  atlas.deepMusclesButton = {};
  atlas.hideSelectedButton = {};
  atlas.scene = { invalidate() {} };

  atlas.applyVisibility();
  assert.deepEqual(Array.from(mesh.geometry.index.array), [3, 4, 5]);
  assert.equal(mesh.visible, true);
  assert.equal(JSON.stringify(mesh.userData.pickRanges.map(range => ({
    start: range.start, end: range.end, id: range.part.id
  }))), JSON.stringify([{ start: 0, end: 3, id: 'min' }]));

  atlas.hiddenPartIds.clear();
  atlas.selected = min;
  atlas.isolated = true;
  atlas.applyVisibility();
  assert.deepEqual(Array.from(mesh.geometry.index.array), [3, 4, 5]);
  assert.equal(mesh.userData.pickRanges[0].part.id, 'min');

  atlas.selected = null;
  atlas.isolated = false;
  atlas.deepMusclesActive = true;
  atlas.applyVisibility();
  assert.deepEqual(Array.from(mesh.geometry.index.array), [3, 4, 5]);
  assert.equal(mesh.userData.pickRanges[0].part.id, 'min');
});


test('picking maps filtered batch triangles back to their original structure', () => {
  const elements = new Map();
  const document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  } };
  const window = {};
  const source = fs.readFileSync(path.join(__dirname, '../anatomy-explorer/js/3d/body-atlas.js'), 'utf8');
  vm.runInNewContext(source, { window, document });
  const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) };
  const hidden = { id: 'hidden', indexStart: 0, indexCount: 6 };
  const visible = { id: 'visible', indexStart: 6, indexCount: 3 };
  const hit = {
    faceIndex: 0,
    object: { userData: {
      parts: [hidden, visible],
      // The first remaining triangle now starts at offset zero in the filtered index.
      pickRanges: [{ start: 0, end: 3, part: visible }]
    } }
  };
  const scene = {
    renderer: { domElement: canvas },
    mouse: { set() {} },
    raycaster: { setFromCamera() {}, intersectObjects: () => [hit] },
    camera: {}
  };
  const atlas = new window.BodyAtlas(scene, {});
  atlas.activeBatches = [hit.object];
  atlas.select = part => { atlas.selected = part; };
  atlas.pick({ target: canvas, clientX: 50, clientY: 50 });
  assert.equal(atlas.selected.id, 'visible');
});
