const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('let cloudSyncTimer = null;');
const end = source.indexOf('\nconst openAuthBtn', start);
assert.ok(start >= 0 && end > start);
let savedDoc = { lockedDeviceId: 'old-browser-id', progress: { xp: 42 }, hasPaid: true, plan: 'pro' };
const writes = [];
const user = { uid: 'user1', email: 'user@example.test' };
let localBackup = null;
let shouldFail = false;
let noticeHidden = true;
const context = {
  auth: { currentUser: user },
  db: {},
  doc: () => ({}),
  getDoc: async () => ({ exists: () => !!savedDoc, data: () => savedDoc }),
  setDoc: async (ref, payload, options) => {
    if (shouldFail) throw new Error('offline');
    writes.push({ payload, options });
    savedDoc = { ...savedDoc, ...payload };
  },
  serverTimestamp: () => 'server-time',
  localStorage: {
    getItem: () => localBackup,
    setItem: (_key, value) => { localBackup = value; },
  },
  document: { getElementById: () => ({ classList: {
    add() { noticeHidden = true; }, remove() { noticeHidden = false; },
  } }) },
  window: { addEventListener() {}, exportCardioraProgressSnapshot: () => ({ xp: 50 }) },
  console, setTimeout, clearTimeout,
};
vm.runInNewContext(`${source.slice(start, end)}
globalThis.loadAccountProgress = loadAccountProgress;
globalThis.enableCloudSync = () => { cloudSyncReady = true; };`, context);

async function main() {
  const existing = await context.loadAccountProgress(user);
  assert.equal(existing.progress.xp, 42, 'an account locked to an old browser can load its saved progress');
  assert.equal(writes.length, 0, 'sign-in must not change the legacy lock or paid fields');
  context.enableCloudSync();
  await context.window.syncCardioraProgressNow();
  assert.equal(savedDoc.lockedDeviceId, 'old-browser-id', 'progress sync preserves legacy fields under existing Firestore rules');
  assert.equal(savedDoc.hasPaid, true, 'progress sync preserves paid status');
  assert.equal(savedDoc.progress.xp, 50, 'progress sync still works in another browser');
  assert.equal(typeof savedDoc.progress.savedAt, 'number', 'cloud progress includes a freshness timestamp');
  assert.equal(JSON.parse(localBackup).savedAt, savedDoc.progress.savedAt, 'the local recovery backup matches the cloud snapshot');
  assert.ok(!('lockedDeviceId' in writes[0].payload), 'progress writes must not change the legacy lock');
  shouldFail = true;
  await context.window.syncCardioraProgressNow();
  assert.equal(noticeHidden, false, 'sync failures are visible');
  shouldFail = false;
  await context.window.syncCardioraProgressNow();
  assert.equal(noticeHidden, true, 'a successful sync clears the warning');

  savedDoc = { progress: { activeBlock: { id: 'ended-block' }, savedAt: 100 } };
  localBackup = JSON.stringify({ activeBlock: null, blockHistory: [{ id: 'ended-block' }], savedAt: 200 });
  const recovered = await context.loadAccountProgress(user);
  assert.equal(recovered.progress.activeBlock, null, 'a newer local snapshot prevents an ended block from reappearing');
  assert.equal(recovered.recoveredLocalProgress, true, 'report when local recovery is newer than Firestore');
  localBackup = JSON.stringify({ activeBlock: null, savedAt: 100 });
  const cloudWins = await context.loadAccountProgress(user);
  assert.equal(cloudWins.progress.activeBlock.id, 'ended-block', 'older local snapshots do not replace newer Firestore data');
  assert.equal(cloudWins.recoveredLocalProgress, false);

  savedDoc = null;
  writes.length = 0;
  await context.loadAccountProgress(user);
  assert.equal(savedDoc.hasPaid, false);
  assert.equal(savedDoc.plan, 'free');
  assert.equal(savedDoc.trialStatus, 'not_started');
  assert.ok(!('lockedDeviceId' in writes[0].payload), 'new accounts do not acquire a device lock');
}
main().then(() => console.log('Account access and progress checks passed.')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
