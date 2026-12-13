const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const match = source.match(/function normalizeSubscriptionPlan\(planName\) \{[\s\S]*?\n\}/);
assert.ok(match, 'normalizeSubscriptionPlan must be present in index.html');
const context = {};
vm.runInNewContext(`${match[0]}; globalThis.normalizeSubscriptionPlan = normalizeSubscriptionPlan;`, context);
const normalize = context.normalizeSubscriptionPlan;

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

for (const marker of [
  'pricingFreeStatus', 'pricingProStatus', 'pricingMasterStatus',
  'pricingFreeButton', 'pricingProButton', 'pricingMasterButton',
  'PAID • ACTIVE', 'workerPlanText',
  'workerExplicitPaidPlan', 'vData.paid',
]) {
  assert.ok(source.includes(marker), `Pricing/subscription marker missing: ${marker}`);
}

console.log(`Subscription regression checks passed (${cases.length} plan cases).`);
