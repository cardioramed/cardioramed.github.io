const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.match(source, /<button id="previewSignInBtn"[^>]*data-i18n="trialSignInCta"/);
assert.equal((source.match(/trialSignInCta:/g) || []).length, 8);

const start = source.indexOf('const previewSignInBtn = document.getElementById("previewSignInBtn");');
const end = source.indexOf('\n', source.indexOf('previewSignInBtn.addEventListener', start));
assert.ok(start >= 0 && end > start);
let click;
let modalArgument;
const context = {
  document: { getElementById: () => ({ addEventListener: (type, handler) => { click = handler; } }) },
  openAuthModal: (argument) => { modalArgument = argument; },
};
vm.runInNewContext(source.slice(start, end), context);
click();
assert.equal(modalArgument, false, 'the overview prompt opens the existing sign-in modal');
console.log('Overview trial sign-in prompt checks passed.');
