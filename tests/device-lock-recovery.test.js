const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const deviceIdStart = source.indexOf('function getCardioraDeviceId() {');
const deviceIdEnd = source.indexOf('\n\nlet cloudSyncTimer', deviceIdStart);
assert.ok(deviceIdStart >= 0 && deviceIdEnd > deviceIdStart, 'device ID helper must be present in index.html');
const deviceIdSource = source.slice(deviceIdStart, deviceIdEnd);

let cookie = 'cardioramed_device_id=shared-device';
const localValues = new Map([['cardioramed_device_id', 'old-origin-device']]);
const context = {
  window: { location: { hostname: 'www.cardioramed.com', protocol: 'https:' }, crypto: {} },
  document: {
    get cookie() { return cookie; },
    set cookie(value) { cookie = value; },
  },
  localStorage: {
    getItem: (key) => localValues.get(key) || null,
    setItem: (key, value) => localValues.set(key, value),
  },
};
vm.runInNewContext(`${deviceIdSource}; globalThis.getCardioraDeviceId = getCardioraDeviceId;`, context);
assert.equal(context.getCardioraDeviceId(), 'shared-device', 'custom-domain device ID should use its shared cookie across subdomains');
assert.equal(localValues.get('cardioramed_device_id'), 'shared-device', 'shared device ID should repair a stale localStorage value');
assert.match(cookie, /Domain=\.cardioramed\.com/, 'custom-domain device cookie should be shared across subdomains');

const rules = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8');
assert.match(rules, /deviceLockRecoveryAt == request\.time/, 'device recovery must use a server timestamp');
assert.match(rules, /request\.auth\.token\.auth_time >= request\.time\.toMillis\(\) \/ 1000 - 600/, 'device recovery must require recent authentication');
assert.match(source, /pendingDeviceRecoveryUid === user\.uid/, 'only an explicitly requested recovery for this account should move the device lock');
assert.match(source, /id="deviceRecoveryBtn"/, 'locked users must be offered the verified device recovery action');

console.log('Device lock recovery checks passed.');
