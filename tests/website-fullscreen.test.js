const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/website-fullscreen.js'), 'utf8');

function setup(supported = true) {
  const handlers = {};
  const attributes = {};
  const button = {
    setAttribute: (name, value) => { attributes[name] = value; },
    addEventListener: (name, handler) => { handlers[name] = handler; }
  };
  const status = {
    textContent: '',
    classList: { add() {}, remove() {} }
  };
  const document = {
    documentElement: {},
    fullscreenElement: null,
    getElementById: id => id === 'websiteFullscreenBtn' ? button : status,
    addEventListener: (name, handler) => { handlers[name] = handler; }
  };
  if (supported) {
    document.documentElement.requestFullscreen = async function () {
      document.fullscreenElement = this;
    };
    document.exitFullscreen = async function () { this.fullscreenElement = null; };
  }
  vm.runInNewContext(source, { document, console });
  return { document, handlers, attributes, status };
}

test('fullscreen toggles and follows browser-initiated exit', async () => {
  const { document, handlers, attributes } = setup();
  await handlers.click();
  assert.equal(document.fullscreenElement, document.documentElement);
  assert.equal(attributes['aria-pressed'], 'true');
  document.fullscreenElement = null;
  handlers.fullscreenchange();
  assert.equal(attributes['aria-label'], 'Enter fullscreen');
  await handlers.click();
  await handlers.click();
  assert.equal(document.fullscreenElement, null);
});

test('unsupported and rejected fullscreen requests are communicated', async () => {
  const unsupported = setup(false);
  await unsupported.handlers.click();
  assert.match(unsupported.status.textContent, /not supported/);
  const status = { textContent: '', classList: { add() {}, remove() {} } };
  let click;
  const button = { setAttribute() {}, addEventListener: (_, fn) => { click = fn; } };
  const denied = {
    documentElement: { requestFullscreen: async () => { throw new Error('denied'); } },
    exitFullscreen() {},
    getElementById: id => id === 'websiteFullscreenBtn' ? button : status,
    addEventListener() {}
  };
  vm.runInNewContext(source, { document: denied, console: { error() {} } });
  await click();
  assert.match(status.textContent, /Unable to change fullscreen/);
});
