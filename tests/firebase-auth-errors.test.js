const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const formatter = source.match(/function formatFirebaseError\(err\) \{[\s\S]*?\n\}(?=\nforgotPasswordBtn\.addEventListener)/);
assert.ok(formatter, 'Firebase auth error formatter must be present in index.html');

const context = {};
vm.runInNewContext(`${formatter[0]}; globalThis.formatFirebaseError = formatFirebaseError;`, context);
assert.equal(
  context.formatFirebaseError({ code: 'auth/popup-closed-by-user' }),
  'Google sign-in was cancelled. Try again, or sign in with email and password.'
);
assert.equal(
  context.formatFirebaseError({ code: 'auth/cancelled-popup-request' }),
  'Google sign-in was cancelled. Try again, or sign in with email and password.'
);

console.log('Firebase authentication error checks passed.');
