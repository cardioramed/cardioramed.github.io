const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const match = source.match(/function normalizeSubscriptionPlan\(planName\) \{[\s\S]*?\n\}/);
assert.ok(match, 'normalizeSubscriptionPlan must be present in index.html');
const entitlementMatch = source.match(/function getCardioraSubscriptionState\(data\) \{[\s\S]*?\n\}/);
assert.ok(entitlementMatch, 'getCardioraSubscriptionState must be present in index.html');
const context = {};
vm.runInNewContext(`${match[0]}; ${entitlementMatch[0]}; globalThis.normalizeSubscriptionPlan = normalizeSubscriptionPlan; globalThis.getCardioraSubscriptionState = getCardioraSubscriptionState;`, context);
const normalize = context.normalizeSubscriptionPlan;
const getSubscriptionState = context.getCardioraSubscriptionState;

const cases = [
  ['free', 'free'],
  ['trial', 'trial'],
  ['free_trial', 'trial'],
  ['pro', 'pro'],
  ['student_pro', 'pro'],
  ['student-pro', 'pro'],
  ['clinical_master', 'master'],
  ['clinical-master', 'master'],
  ['master', 'master'],
  ['annual', 'master'],
  ['Clinical Master Plan', 'master'],
  ['Student Pro Monthly', 'pro'],
];
for (const [input, expected] of cases) {
  assert.equal(normalize(input), expected, `${input} should normalize to ${expected}`);
}
assert.equal(normalize(undefined), 'pro', 'a paid record with no plan defaults safely to Pro');

const freeGrant = getSubscriptionState({ hasPaid: true, plan: 'Clinical Master' });
assert.equal(freeGrant.paid, true, 'admin-granted Master access should be active');
assert.equal(freeGrant.plan, 'master');

const discountedPurchase = getSubscriptionState({ paid: true, plan: 'Student Pro Monthly' });
assert.equal(discountedPurchase.paid, true, 'a verified discounted purchase should be active');
assert.equal(discountedPurchase.plan, 'pro');

const noPlanGrant = getSubscriptionState({ hasPaid: true });
assert.equal(noPlanGrant.paid, true, 'a trusted paid grant without a plan should default to Pro');
assert.equal(noPlanGrant.plan, 'pro');

const expiredPurchase = getSubscriptionState({ hasPaid: true, plan: 'master', expiresAt: '2000-01-01T00:00:00Z' });
assert.equal(expiredPurchase.paid, false, 'expired access should not remain active');
assert.equal(expiredPurchase.plan, 'free');

const initialUserDoc = source.match(/if \(!docSnap\.exists\(\)\) \{[\s\S]*?await setDoc\(userRef, \{([\s\S]*?)\}, \{ merge: true \}\);/);
assert.ok(initialUserDoc, 'new accounts must create a Firestore user document');
assert.match(initialUserDoc[1], /trialStatus:\s*["']not_started["']/);

const firestoreRules = fs.readFileSync(require('node:path').join(__dirname, '..', 'firestore.rules'), 'utf8');
assert.match(firestoreRules, /request\.resource\.data\.trialStatus == 'not_started'/);

const migrationPayload = source.match(/if \(onCustomDomain && isLegacyDeviceLock\) \{[\s\S]*?await updateDoc\(userRef, \{([\s\S]*?)\}\);/);
assert.ok(migrationPayload, 'legacy device locks should migrate only on the custom domain');
assert.match(migrationPayload[1], /deviceLockVersion:\s*2/);
assert.match(migrationPayload[1], /deviceLockMigrationComplete:\s*true/);
assert.match(firestoreRules, /request\.resource\.data\.deviceLockMigrationComplete == true/);

for (const marker of [
  'pricingFreeStatus', 'pricingProStatus', 'pricingMasterStatus',
  'pricingFreeButton', 'pricingProButton', 'pricingMasterButton',
  'PAID • ACTIVE', 'workerPlanText',
  'workerExplicitPaidPlan', 'vData.paid',
]) {
  assert.ok(source.includes(marker), `Pricing/subscription marker missing: ${marker}`);
}

console.log(`Subscription regression checks passed (${cases.length} plan cases).`);
