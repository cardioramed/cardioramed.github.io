const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const navigationStart = source.indexOf('function renderPreviewModeNotice(');
const start = source.indexOf('function isPreviewAllowedElement(');
const end = source.indexOf('\n// Translations', start);
assert.ok(navigationStart >= 0 && start > navigationStart && end > start);
const listeners = {};
function panel(id) {
  const classes = new Set();
  return {
    id,
    classList: {
      toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); },
      contains(name) { return classes.has(name); },
    },
  };
}
const notice = panel('previewModeNotice');
const views = [panel('view-overview'), panel('view-qbank'), panel('view-pricing')];
const context = {
  state: { view: 'overview' },
  window: { cardioraAccessLocked: true, scrollTo() {} },
  document: {
    addEventListener: (type, handler) => { listeners[type] = handler; },
    getElementById: (id) => id === 'previewModeNotice' ? notice : views.find((view) => view.id === id),
    querySelectorAll: (selector) => selector === '.view-panel' ? views : [],
  },
  showToast() {},
};
vm.runInNewContext(source.slice(navigationStart, end), context);

context.switchView('qbank');
assert.equal(context.state.view, 'qbank', 'visitors can open a study section for preview');
assert.ok(views[1].classList.contains('active'));
assert.ok(!notice.classList.contains('hidden'), 'locked visitors see the preview notice');
context.window.cardioraAccessLocked = false;
context.renderPreviewModeNotice();
assert.ok(notice.classList.contains('hidden'), 'the notice disappears when access is granted');
context.window.cardioraAccessLocked = true;
context.renderPreviewModeNotice();
assert.ok(!notice.classList.contains('hidden'), 'the notice returns if access expires');
context.switchView('pricing');
assert.ok(notice.classList.contains('hidden'), 'pricing does not show a study preview notice');
context.switchView('missing');
assert.equal(context.state.view, 'overview', 'invalid destinations still return to the overview');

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
for (const modal of ['studyProfileModal', 'authModal', 'previewSignInBtn', 'ecgLearningLibrary', 'ecgTrainerForm']) {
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
