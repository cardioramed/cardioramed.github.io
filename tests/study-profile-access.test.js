const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('function isPreviewAllowedElement(');
const end = source.indexOf('\n// Translations', start);
assert.ok(start >= 0 && end > start);
const listeners = {};
const context = {
  window: { cardioraAccessLocked: true },
  document: { addEventListener: (type, handler) => { listeners[type] = handler; } },
  showToast() {},
};
vm.runInNewContext(source.slice(start, end), context);

function target(modal, isInput = false) {
  return {
    closest(selector) {
      if (selector === 'button, input, select, textarea, label, form, [contenteditable="true"]') return this;
      return selector.includes(`#${modal}`) ? this : null;
    },
    matches() { return isInput; },
    blur() { this.blurred = true; },
  };
}
function event(element) {
  return {
    target: element,
    preventDefault() { this.prevented = true; },
    stopImmediatePropagation() { this.stopped = true; },
  };
}
for (const modal of ['studyProfileModal', 'authModal']) {
  const control = target(modal, true);
  for (const type of ['click', 'submit', 'focusin']) {
    const e = event(control);
    listeners[type](e);
    assert.ok(!e.prevented && !e.stopped && !control.blurred, `${modal} ${type} must remain usable while access is locked`);
  }
}
const locked = target('studyFeature', true);
const blockedClick = event(locked);
listeners.click(blockedClick);
assert.ok(blockedClick.prevented && blockedClick.stopped, 'study features must stay locked');
listeners.focusin(event(locked));
assert.ok(locked.blurred, 'locked study inputs must not receive focus');
console.log('Study profile access checks passed.');
