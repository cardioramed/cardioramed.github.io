const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function extract(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start}`);
  return source.slice(first, last);
}

const user = { uid: 'user1', email: 'member@example.test', getIdToken: async () => 'token' };
let snapshotCallback;
let workerResponse = { hasPaid: true, plan: 'master' };
const updates = [];
const context = {
  console, AbortController, setTimeout, clearTimeout,
  auth: { currentUser: user },
  db: {},
  doc: () => ({}),
  getDoc: async () => ({ exists: () => true, data: () => ({}) }),
  onSnapshot: (ref, callback) => { snapshotCallback = callback; return () => {}; },
  fetch: async () => ({ ok: true, json: async () => workerResponse }),
  window: {
    currentCardioraUser: user,
    CARDIORAMED_API_BASE: 'https://worker.test',
    syncCardioraPaidState: (hasAccess, plan, account, data) => {
      context.window.cardioraUserPaid = hasAccess;
      updates.push({ hasAccess, plan, expiry: data && data.expiresAt });
    },
  },
};
vm.runInNewContext(`
${extract('function normalizeSubscriptionPlan(', '\nwindow.normalizeCardioraSubscriptionPlan')}
${extract('function getTrialState(', '\nwindow.getCardioraTrialState')}
${extract('function getCardioraSubscriptionState(', '\nwindow.getCardioraSubscriptionState')}
window.getCardioraSubscriptionState = getCardioraSubscriptionState;
window.normalizeCardioraSubscriptionPlan = normalizeSubscriptionPlan;
let unsubscribeSubscriptionDoc = null;
let subscriptionCheckSequence = 0;
${extract('function watchSubscriptionDocument(', '\nwindow.recheckCardioraSubscriptionNow')}
globalThis.watchSubscriptionDocument = watchSubscriptionDocument;
globalThis.checkPaidAccessInFirestore = checkPaidAccessInFirestore;
`, context);

async function main() {
  context.watchSubscriptionDocument(user);
  snapshotCallback({ exists: () => true, data: () => ({ trialStatus: 'not_started' }) });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(updates.pop(), { hasAccess: true, plan: 'master', expiry: null },
    'a Firestore update must not overwrite a Worker-confirmed subscription');

  workerResponse = { hasPaid: true, plan: 'pro', expiresAt: '2000-01-01T00:00:00Z' };
  await context.checkPaidAccessInFirestore(user, false, { trialStatus: 'active', trialStartedAt: new Date() });
  assert.deepEqual(updates.pop(), { hasAccess: true, plan: 'trial', expiry: undefined },
    'an expired Worker subscription must not cancel an active trial');

  workerResponse = { hasPaid: true, plan: 'pro', paidThrough: '2000-01-01T00:00:00Z' };
  await context.checkPaidAccessInFirestore(user, false, {});
  assert.deepEqual(updates.pop(), { hasAccess: false, plan: 'free', expiry: undefined },
    'an expired paidThrough value must not grant access');

  let release;
  context.fetch = () => new Promise((resolve) => { release = resolve; });
  const trial = context.checkPaidAccessInFirestore(user, false, { trialStatus: 'active', trialStartedAt: new Date() });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(updates.pop(), { hasAccess: true, plan: 'trial', expiry: undefined },
    'a confirmed trial unlocks without waiting for the payment Worker');
  release({ ok: true, json: async () => ({ hasPaid: false }) });
  await trial;
  updates.pop();

  context.fetch = () => new Promise((resolve) => { release = resolve; });
  const older = context.checkPaidAccessInFirestore(user, false, {});
  await new Promise((resolve) => setImmediate(resolve));
  workerResponse = { hasPaid: false };
  context.fetch = async () => ({ ok: true, json: async () => workerResponse });
  await context.checkPaidAccessInFirestore(user, false, {});
  release({ ok: true, json: async () => ({ hasPaid: true, plan: 'pro' }) });
  await older;
  assert.deepEqual(updates.pop(), { hasAccess: false, plan: 'free', expiry: undefined },
    'an older verification must not override a newer entitlement');
  assert.equal(updates.length, 0);

  context.fetch = () => new Promise((resolve) => { release = resolve; });
  const pending = context.checkPaidAccessInFirestore(user, false, {});
  await new Promise((resolve) => setImmediate(resolve));
  context.auth.currentUser = null;
  context.window.currentCardioraUser = null;
  release({ ok: true, json: async () => ({ hasPaid: true, plan: 'pro' }) });
  await pending;
  assert.equal(updates.length, 0, 'a completed check must not unlock an account after sign-out');
}

main().then(() => console.log('Subscription sync checks passed.')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
