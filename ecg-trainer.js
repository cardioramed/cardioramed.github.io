(function () {
'use strict';
var form = document.getElementById('ecgTrainerForm');
if (!form) return;
var fileInput = document.getElementById('ecgTrainerFile');
var interpretation = document.getElementById('ecgTrainerInterpretation');
var consent = document.getElementById('ecgTrainerConsent');
var submit = document.getElementById('ecgTrainerSubmit');
var clear = document.getElementById('ecgTrainerClear');
var status = document.getElementById('ecgTrainerStatus');
var resultWrap = document.getElementById('ecgTrainerResultWrap');
var result = document.getElementById('ecgTrainerResult');
var activeRequest = null;
var requestNumber = 0;
var maxBytes = 5 * 1024 * 1024;
var allowedTypes = ['image/jpeg', 'image/png'];
var statusDefault = 'Images and feedback are not saved to your CardioraMed study progress.';

function setBusy(busy) {
submit.disabled = busy;
fileInput.disabled = busy;
interpretation.disabled = busy;
consent.disabled = busy;
}
function reset() {
requestNumber += 1;
if (activeRequest) activeRequest.abort();
activeRequest = null;
form.reset();
result.textContent = '';
resultWrap.classList.add('hidden');
status.textContent = statusDefault;
setBusy(false);
}
function readImage(file) {
return new Promise(function (resolve, reject) {
var reader = new FileReader();
reader.onload = function () {
if (typeof reader.result !== 'string') { reject(new Error('Could not read the selected image.')); return; }
resolve(reader.result);
};
reader.onerror = function () { reject(new Error('Could not read the selected image.')); };
reader.onabort = function () { reject(new Error('Image reading was cancelled.')); };
reader.readAsDataURL(file);
});
}
clear.addEventListener('click', reset);
document.getElementById('signOutBtn').addEventListener('click', reset);
form.addEventListener('submit', async function (event) {
event.preventDefault();
if (activeRequest) return;
if (window.cardioraAccessLocked) { status.textContent = 'Start your free trial or choose a plan to use ECG Trainer.'; return; }
var user = window.currentCardioraUser;
if (!user) { status.textContent = 'Please sign in before using Cardiora AI.'; return; }
var file = fileInput.files && fileInput.files[0];
if (!file || allowedTypes.indexOf(file.type) === -1 || file.size < 1 || file.size > maxBytes) {
status.textContent = 'Choose a PNG or JPEG image between 1 byte and 5 MB.';
return;
}
if (!consent.checked) { status.textContent = 'Please confirm the image is de-identified and accept the processing notice.'; return; }
var userText = interpretation.value.trim();
if (userText.length > 1500) { status.textContent = 'Keep your interpretation under 1,500 characters.'; return; }
var sequence = ++requestNumber;
var controller = new AbortController();
activeRequest = controller;
setBusy(true);
result.textContent = '';
resultWrap.classList.add('hidden');
status.textContent = 'Checking whether educational ECG analysis is available…';
var timeout = setTimeout(function () { controller.abort(); }, 90000);
try {
var capabilityResponse = await fetch(window.CARDIORAMED_API_BASE + '/ecg-capabilities', {
method: 'GET', cache: 'no-store', signal: controller.signal
});
if (!capabilityResponse.ok) throw new Error('ECG image analysis is not configured yet. Please try again later.');
var capability = await capabilityResponse.json();
if (!capability || capability.ecgVision !== 'v1') throw new Error('ECG image analysis is not configured yet. Please try again later.');
var dataUrl = await readImage(file);
if (sequence !== requestNumber || window.currentCardioraUser !== user || window.cardioraAccessLocked) return;
var token = await user.getIdToken();
if (sequence !== requestNumber || window.currentCardioraUser !== user || window.cardioraAccessLocked) return;
status.textContent = 'Sending the educational image for review…';
var response = await fetch(window.CARDIORAMED_API_BASE, {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
body: JSON.stringify({ mode: 'ecg_vision_v1', image: dataUrl, interpretation: userText, deidentified: true }),
signal: controller.signal
});
var payload;
try { payload = await response.json(); }
catch (error) { throw new Error('ECG review returned an invalid response. Please try again.'); }
if (!response.ok) throw new Error(payload && typeof payload.error === 'string' ? payload.error : 'ECG review failed. Please try again.');
if (!payload || payload.mode !== 'ecg_vision_v1' || typeof payload.reply !== 'string' || !payload.reply.trim()) {
throw new Error('ECG image analysis is unavailable. No interpretation was generated.');
}
if (sequence !== requestNumber || window.currentCardioraUser !== user || window.cardioraAccessLocked) return;
result.textContent = payload.reply;
resultWrap.classList.remove('hidden');
status.textContent = 'Educational feedback ready. Verify it with an appropriate clinician.';
} catch (error) {
if (sequence !== requestNumber) return;
status.textContent = error && error.name === 'AbortError'
? 'The ECG review timed out. Please try again.'
: (error && error.message ? error.message : 'ECG review failed. Please try again.');
} finally {
clearTimeout(timeout);
if (sequence === requestNumber) { activeRequest = null; setBusy(false); }
}
});
})();
