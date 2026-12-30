const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const accessStart = source.indexOf('function requireHumanXAccess() {');
const accessEnd = source.indexOf('\nfunction switchView', accessStart);
assert.ok(accessStart >= 0 && accessEnd > accessStart, 'HumanX access gate must be present');
assert.match(source, /if \(viewName === 'anatomy' && !requireHumanXAccess\(\)\) return false;/);
assert.match(source, /if \(viewName === 'anatomy'\) \{\s*var frame = document\.querySelector\('#view-anatomy iframe'\)/);
assert.doesNotMatch(source, /document\.addEventListener\('click', function \(event\) \{\s*if \(!event\.target\.closest \|\| !event\.target\.closest\('\[data-nav="anatomy"\]'\)\)/);

let pricingNavigations = 0;
const messages = [];
const authModalClasses = new Set(['hidden']);
const authMessage = { style: {}, textContent: '' };
const context = {
  window: { currentCardioraUser: null, cardioraAccessLocked: true },
  document: {
    getElementById: (id) => id === 'authModal'
      ? { classList: {
        remove: (value) => authModalClasses.delete(value),
        add: (value) => authModalClasses.add(value),
      } }
      : id === 'authMessage' ? authMessage : null,
  },
  switchView: (view) => { if (view === 'pricing') pricingNavigations++; },
  showToast: (message) => messages.push(message),
};
vm.runInNewContext(
  `${source.slice(accessStart, accessEnd)}; globalThis.requireHumanXAccess = requireHumanXAccess;`,
  context
);

assert.equal(context.requireHumanXAccess(), false, 'guests cannot enter HumanX');
assert.equal(authModalClasses.has('flex'), true, 'guests are shown the sign-in modal');
assert.match(authMessage.textContent, /sign in or create an account.*humanx for free/i);
context.window.currentCardioraUser = { uid: 'signed-in-user' };
assert.equal(context.requireHumanXAccess(), true, 'signed-in free users can enter HumanX');
assert.equal(pricingNavigations, 0, 'HumanX does not route signed-in free users to pricing');
assert.equal(messages.length, 0, 'HumanX does not show a paid-plan prompt');
assert.equal(context.window.cardioraAccessLocked, true, 'other site features remain under the existing site-wide lock');

console.log('HumanX sign-in and membership gate checks passed.');
