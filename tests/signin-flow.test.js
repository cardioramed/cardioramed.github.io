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
let loadAccount;
let onAuth;
let recoveredProgressSyncs = 0;
let sendVerification = async () => {};
let signoutCount = 0;
const context = {
  console,
  auth: { currentUser: user },
  document: { getElementById: () => null },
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
  previewSignInBtn: { classList: {
    hidden: false,
    add() { this.hidden = true; },
    remove() { this.hidden = false; },
  } },
  userBadgeWrap: { classList: { add() {}, remove() {} } },
  signOutBtn: { classList: { add() {}, remove() {} } },
  userBadge: {},
  closeAuthModal: () => { modalClosed++; },
  openAuthModal: () => {},
  signInWithPopup: async () => ({}),
  signInWithEmailAndPassword: async () => ({ user }),
  createUserWithEmailAndPassword: async () => ({ user }),
  sendEmailVerification: (...args) => sendVerification(...args),
  reload: async () => {},
  signOut: async () => { signoutCount++; context.auth.currentUser = null; },
  loadAccountProgress: (...args) => loadAccount(...args),
  syncProgressToFirestoreNow: async () => { recoveredProgressSyncs++; },
  watchSubscriptionDocument: () => {},
  checkPaidAccessInFirestore: async () => {},
  formatFirebaseError: (error) => error.message,
  onAuthStateChanged: (auth, cb) => { onAuth = cb; },
};
vm.runInNewContext(`
let isSignUpMode = false;
let unsubscribeSubscriptionDoc = null;
let subscriptionCheckSequence = 0;
let authStateSequence = 0;
let cloudSyncReady = false;
let cloudSyncSequence = 0;
${extract('googleSignInBtn.addEventListener("click"', '\nsignOutBtn.addEventListener')}
${extract('async function handleCardioraAuthState(user)', '\n</script>')}
globalThis.setSignUp = (value) => { isSignUpMode = value; };
`, context);

async function main() {
  let release;
  loadAccount = () => new Promise((resolve, reject) => { release = reject; });
  const verifying = onAuth(user);
  await handlers.google();
  assert.equal(modalClosed, 0, 'Google popup completion must not hide verification errors');
  release(new Error('database unavailable'));
  await verifying;
  assert.equal(modalClosed, 0);
  assert.match(context.authMessage.textContent, /could not load your account/i);

  context.auth.currentUser = user;
  context.window.currentCardioraUser = user;
  loadAccount = async () => ({ progress: null, recoveredLocalProgress: true });
  user.emailVerified = false;
  context.reload = async () => { user.emailVerified = true; };
  await handlers.email({ preventDefault() {} });
  assert.equal(modalClosed, 1, 'freshly verified email sign-in completes account setup');
  assert.equal(context.previewSignInBtn.classList.hidden, true, 'the overview sign-in prompt hides after sign-in');
  assert.equal(context.emailSubmitBtn.disabled, false);
  assert.equal(recoveredProgressSyncs, 1, 'a recovered local snapshot is synced back to the account');

  context.auth.currentUser = user;
  context.setSignUp(true);
  sendVerification = async () => { throw new Error('mail unavailable'); };
  await handlers.email({ preventDefault() {} });
  assert.equal(signoutCount, 2, 'signup must sign out even when the verification email fails');
  assert.match(context.authMessage.textContent, /account was created.*verification email could not be sent/i);
  assert.equal(context.emailSubmitBtn.disabled, false);

  context.auth.currentUser = user;
  user.emailVerified = true;
  loadAccount = () => new Promise(resolve => { release = resolve; });
  const stale = onAuth(user);
  context.auth.currentUser = null;
  await onAuth(null);
  assert.equal(context.previewSignInBtn.classList.hidden, false, 'the overview sign-in prompt returns after sign-out');
  release({ allowed: true });
  await stale;
  assert.equal(modalClosed, 1, 'a stale verification cannot sign in after sign-out');
}
main().then(() => console.log('Sign-in flow checks passed.')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
