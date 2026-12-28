const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const storageRules = fs.readFileSync(path.join(root, 'storage.rules'), 'utf8');
const firestoreRules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8'));

assert.match(source, /id="pdfHistoryPanel"/, 'PDF History panel exists');
assert.match(source, /data-pdf-history-open/, 'Saved PDFs can be reopened');
assert.match(source, /data-pdf-history-delete/, 'Saved PDFs can be explicitly deleted');
assert.match(source, /window\.savePdfToHistory\(file\)/, 'PDF upload automatically starts a history save');
assert.match(source, /window\.downloadPdfHistoryFile\(pdfId\)/, 'History opens the stored PDF bytes');
assert.match(source, /SHA-256/, 'PDF history uses a content fingerprint for deduplication');
assert.match(source, /PDF_HISTORY_MAX_BYTES = 25 \* 1024 \* 1024/, 'Uploads and downloads have an explicit size limit');
assert.match(source, /firebase-storage\.js/, 'Firebase Storage SDK is integrated');
assert.match(storageRules, /request\.auth\.uid == userId/, 'Storage access is restricted to the owning account');
assert.match(storageRules, /request\.resource\.size <= 25 \* 1024 \* 1024/, 'Storage rules enforce the upload limit');
assert.match(storageRules, /request\.resource\.contentType == 'application\/pdf'/, 'Storage rules permit PDF content only');
assert.match(firestoreRules, /match \/pdfHistory\/{pdfId}/, 'Firestore metadata has a dedicated user-scoped collection');
assert.equal(firebaseConfig.storage.rules, 'storage.rules', 'Firebase deploy config includes Storage rules');

console.log('PDF History persistence, ownership, deduplication, and deletion checks passed.');
