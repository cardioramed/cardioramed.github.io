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
const handlers = {};
const user = { uid: 'user1', emailVerified: true, providerData: [] };
let modalClosed = 0;
let verifyDevice;
let onAuth;
let sendVerification = async () => {};
let signoutCount = 0;
const context = {
  console,
  auth: { currentUser: user },
  window: {
    currentCardioraUser: user,
    loadQbankBlocksFromCloud: async () => {},
    syncAllQbankBlocksToCloud: async () => {},
  },
  googleProvider: {},
  googleSignInBtn: { disabled: false, addEventListener: (type, fn) => { handlers.google = fn; } },
  emailAuthForm: { addEventListener: (type, fn) => { handlers.email = fn; } },
  emailSubmitBtn: { disabled: false },
  authEmail: { value: 'user@example.test' },
  authPassword: { value: 'password' },
  authMessage: { textContent: '', style: {} },
  openAuthBtn: { classList: { add() {}, remove() {} } },
  userBadgeWrap: { classList: { add() {}, remove() {} } },
  signOutBtn: { classList: { add() {}, remove() {} } },
  userBadge: {},
  closeAuthModal: () => { modalClosed++; },
  openAuthModal: () => {},
  setDeviceRecoveryPrompt: () => {},
  signInWithPopup: async () => ({}),
  signInWithEmailAndPassword: async () => ({ user }),
  createUserWithEmailAndPassword: async () => ({ user }),
  sendEmailVerification: (...args) => sendVerification(...args),
  reload: async () => {},
  signOut: async () => { signoutCount++; context.auth.currentUser = null; },
  verifySingleDeviceAndLoadProgress: (...args) => verifyDevice(...args),
  watchSubscriptionDocument: () => {},
  checkPaidAccessInFirestore: async () => {},
  formatFirebaseError: (error) => error.message,
  onAuthStateChanged: (auth, cb) => { onAuth = cb; },
};
vm.runInNewContext(`
let isSignUpMode = false;
let pendingDeviceRecoveryUid = null;
let unsubscribeSubscriptionDoc = null;
let subscriptionCheckSequence = 0;
let authStateSequence = 0;
let cloudSyncReady = false;
${extract('googleSignInBtn.addEventListener("click"', '\nsignOutBtn.addEventListener')}
${extract('async function handleCardioraAuthState(user)', '\n</script>')}
globalThis.setSignUp = (value) => { isSignUpMode = value; };
`, context);

async function main() {
  let release;
  verifyDevice = () => new Promise(resolve => { release = resolve; });
  const verifying = onAuth(user);
  await handlers.google();
  assert.equal(modalClosed, 0, 'Google popup completion must not hide verification errors');
  release({ allowed: false, reason: 'device_locked' });
  await verifying;
  assert.equal(modalClosed, 0);
  assert.match(context.authMessage.textContent, /different browser or device/);

  context.auth.currentUser = user;
  context.window.currentCardioraUser = user;
  verifyDevice = async () => ({ allowed: true });
  user.emailVerified = false;
  context.reload = async () => { user.emailVerified = true; };
  await handlers.email({ preventDefault() {} });
  assert.equal(modalClosed, 1, 'freshly verified email sign-in completes account setup');
  assert.equal(context.emailSubmitBtn.disabled, false);

  context.auth.currentUser = user;
  context.setSignUp(true);
  sendVerification = async () => { throw new Error('mail unavailable'); };
  await handlers.email({ preventDefault() {} });
  assert.equal(signoutCount, 2, 'signup must sign out even when the verification email fails');
  assert.match(context.authMessage.textContent, /account was created.*verification email could not be sent/i);
  assert.equal(context.emailSubmitBtn.disabled, false);

  context.auth.currentUser = user;
  user.emailVerified = true;
  verifyDevice = () => new Promise(resolve => { release = resolve; });
  const stale = onAuth(user);
  context.auth.currentUser = null;
  await onAuth(null);
  release({ allowed: true });
  await stale;
  assert.equal(modalClosed, 1, 'a stale verification cannot sign in after sign-out');
}
main().then(() => console.log('Sign-in flow checks passed.')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
