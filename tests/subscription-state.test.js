const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const match = source.match(/function normalizeSubscriptionPlan\(planName\) \{[\s\S]*?\n\}/);
assert.ok(match, 'normalizeSubscriptionPlan must be present in index.html');
const entitlementMatch = source.match(/function getCardioraSubscriptionState\(data\) \{[\s\S]*?\n\}/);
assert.ok(entitlementMatch, 'getCardioraSubscriptionState must be present in index.html');
const trialStateMatch = source.match(/function getTrialState\(data\) \{[\s\S]*?\n\}/);
assert.ok(trialStateMatch, 'getTrialState must be present in index.html');
const context = {};
vm.runInNewContext(`${match[0]}; ${trialStateMatch[0]}; ${entitlementMatch[0]}; globalThis.normalizeSubscriptionPlan = normalizeSubscriptionPlan; globalThis.getCardioraSubscriptionState = getCardioraSubscriptionState;`, context);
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

const activeTrial = getSubscriptionState({ trialStatus: 'active', trialStartedAt: new Date(Date.now() - 60 * 60 * 1000) });
assert.equal(activeTrial.paid, false);
assert.equal(activeTrial.hasAccess, true, 'active trial should unlock full access without being a paid subscription');
assert.equal(activeTrial.plan, 'trial');

const expiredTrial = getSubscriptionState({ trialStatus: 'active', trialStartedAt: new Date(Date.now() - 73 * 60 * 60 * 1000) });
assert.equal(expiredTrial.hasAccess, false, 'expired trial should not unlock full access');
assert.equal(expiredTrial.plan, 'free');

assert.match(source, /langCodes = \{ en: 'en-GB'/, 'English tutorial speech should request a British English voice');
assert.match(source, /language === 'en' \? 0\.9 : 0\.94/, 'English tutorial speech should use a measured pace');
assert.match(source, /new SpeechSynthesisUtterance\(value\)/, 'spoken tutorial text should use the exact displayed script');
const voiceStart = source.indexOf('function chooseNaturalVoice() {');
const voiceEnd = source.indexOf('\nfunction speak(value) {', voiceStart);
assert.ok(voiceStart >= 0 && voiceEnd > voiceStart, 'a speech voice chooser must be present in index.html');
const voiceFunction = source.slice(voiceStart, voiceEnd);
const voiceContext = {
  language: 'en',
  langCodes: { en: 'en-GB' },
  window: {
    speechSynthesis: {
      getVoices: () => [
        { name: 'Google US English', lang: 'en-US', localService: true },
        { name: 'Google UK English Female', lang: 'en-GB', localService: true },
      ],
    },
  },
};
vm.runInNewContext(`${voiceFunction}; globalThis.chooseNaturalVoice = chooseNaturalVoice;`, voiceContext);
assert.equal(voiceContext.chooseNaturalVoice().lang, 'en-GB', 'English should not select an American voice when British English is available');
assert.match(source, /window\.cardioraAccessLocked = true;/, 'full features should remain locked until paid access or a trial is confirmed');
assert.match(source, /trialStatus: "active",\s*trialStartedAt: serverTimestamp\(\)/, 'trial activation should be explicit and timestamped');
assert.match(source, /if \(state\.plan === 'trial'\) return Number\.POSITIVE_INFINITY;/, 'active trial users should not receive an AI question limit');
assert.match(source, /if \(state\.plan === 'trial'\) return;/, 'active trial usage should not consume a paid or daily AI quota');
assert.match(source, /FREE TRIAL • UNLIMITED AI & Q-BANK/, 'trial quota UI should display unlimited full access');
const checkoutStart = source.indexOf('window.openCheckout = function (p) {');
const checkoutEnd = source.indexOf('\n};', checkoutStart);
assert.ok(checkoutStart >= 0 && checkoutEnd > checkoutStart, 'subscription checkout handler must be present');
assert.match(source.slice(checkoutStart, checkoutEnd), /if \(state\.plan === 'pro' \|\| state\.plan === 'master'\)/, 'active trial users must still be able to open subscription checkout');
assert.match(source, /speak\(pack\.steps\[step\]\.text\)/, 'each spoken tutorial step should use its localized written text');
assert.match(source, /language === 'ar' \? 'اضغط هنا' : 'Tap here'/, 'Arabic tutorial hint should use standard Arabic wording');

const initialUserDoc = source.match(/if \(!docSnap\.exists\(\)\) \{[\s\S]*?await setDoc\(userRef, \{([\s\S]*?)\}, \{ merge: true \}\);/);
assert.ok(initialUserDoc, 'new accounts must create a Firestore user document');
assert.match(initialUserDoc[1], /trialStatus:\s*["']not_started["']/);
assert.match(initialUserDoc[1], /deviceLockVersion:\s*2/);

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
