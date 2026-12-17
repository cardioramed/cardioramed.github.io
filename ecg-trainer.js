(function () {
'use strict';
var caseSelect = document.getElementById('ecgCaseSelect');
if (caseSelect) {
var realCases = [
{ id:'normal-100', name:'Sinus rhythm', record:'100', start:10, summary:'The source labels this interval as normal sinus rhythm.', recognition:'Look for a fairly regular sequence of QRS complexes and P waves preceding the complexes. Compare successive R–R intervals.', reasoning:'In sinus rhythm, impulses ordinarily begin in the sinus node and pass through the atria before reaching the ventricles.', caveat:'A normal rhythm strip cannot exclude disease. This single modified lead is not a full 12-lead ECG.' },
{ id:'pac-100', name:'Premature atrial beat', record:'100', start:3, summary:'The source marks an atrial premature beat at approximately 5.68 seconds in record 100 (2.68 seconds into this excerpt).', recognition:'Compare the early beat with the surrounding beats: its timing is premature and its P wave may differ or be partly hidden.', reasoning:'An early atrial impulse interrupts the expected sinus cycle. The QRS can remain narrow when ventricular conduction follows the usual pathways.', caveat:'A single premature beat has many possible causes. This excerpt alone cannot determine clinical significance.' },
{ id:'af-201', name:'Atrial fibrillation', record:'201', start:10, summary:'The source labels this interval as atrial fibrillation.', recognition:'Compare R–R intervals for irregularity and look for the absence of consistent, organised P waves. A short single-lead strip may not show every feature clearly.', reasoning:'Disorganised atrial activity and variable conduction through the AV node can produce an irregular ventricular rhythm.', caveat:'Use a complete, clinically appropriate ECG and professional assessment to confirm a rhythm diagnosis.' },
{ id:'pvc-200', name:'Ventricular premature beats (bigeminy)', record:'200', start:3, summary:'The source labels this interval as ventricular bigeminy, with alternating normal and ventricular premature beats.', recognition:'Look for an early, differently shaped ventricular complex after each normal beat, followed by a longer interval.', reasoning:'A premature ventricular impulse activates the ventricles outside the usual pathway, often producing a wider, different-looking QRS.', caveat:'Ventricular premature beats can have different appearances and causes. This strip cannot establish their clinical significance.' }
];
function renderRealCase(item) {
var samples = ecgRecordingSamples[item.id];
var lead = document.getElementById('ecgCaseLead');
var trace = document.getElementById('ecgCaseTrace');
var details = document.getElementById('ecgCaseDetails');
if (!lead || !trace || !details) return;
lead.textContent = 'MIT-BIH record ' + item.record + ' • MLII • ' + item.start + '–' + (item.start + 6) + ' seconds';
var path = samples.map(function (sample, i) {
return (i ? 'L' : 'M') + (i * 25 / 360).toFixed(3) + ' ' + (25 - sample / 20).toFixed(3);
}).join(' ');
trace.innerHTML = '<div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10 bg-rose-50/70"><svg viewBox="0 0 150 50" role="img" aria-label="Real MLII ECG excerpt: ' + item.name + '" style="display:block;width:100%;min-width:600px;height:auto"><defs><pattern id="ecgSmallGrid" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#fda4af" stroke-width=".08"/></pattern><pattern id="ecgLargeGrid" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="url(#ecgSmallGrid)"/><path d="M5 0H0V5" fill="none" stroke="#f43f5e" stroke-opacity=".55" stroke-width=".12"/></pattern></defs><rect width="150" height="50" fill="url(#ecgLargeGrid)"/><path d="' + path + '" fill="none" stroke="#991b1b" stroke-width=".22" stroke-linejoin="round"/></svg></div>';
document.getElementById('ecgCaseSummary').textContent = item.summary;
document.getElementById('ecgCaseRecognition').textContent = item.recognition;
document.getElementById('ecgCaseReasoning').textContent = item.reasoning;
document.getElementById('ecgCaseCaveat').textContent = 'Important: ' + item.caveat;
details.classList.remove('hidden');
}
if (typeof ecgRecordingSamples === 'undefined' || !realCases.every(function (item) {
return Array.isArray(ecgRecordingSamples[item.id]) && ecgRecordingSamples[item.id].length === 2160;
})) {
caseSelect.innerHTML = '<option value="">Recordings unavailable — reload to try again</option>';
caseSelect.disabled = true;
} else {
caseSelect.innerHTML = realCases.map(function (item) { return '<option value="' + item.id + '">' + item.name + '</option>'; }).join('');
caseSelect.addEventListener('change', function () {
var selectedCase = realCases.find(function (item) { return item.id === caseSelect.value; });
if (selectedCase) renderRealCase(selectedCase);
});
renderRealCase(realCases[0]);
}
}
var form = document.getElementById('ecgTrainerForm');
if (!form) return;
var fileInput = document.getElementById('ecgTrainerFile');
var interpretation = document.getElementById('ecgTrainerInterpretation');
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
var userText = interpretation.value.trim();
if (userText.length > 1500) { status.textContent = 'Keep your interpretation under 1,500 characters.'; return; }
var sequence = ++requestNumber;
var controller = new AbortController();
activeRequest = controller;
setBusy(true);
result.textContent = '';
resultWrap.classList.add('hidden');
status.textContent = 'Checking whether educational ECG analysis is available…';
var timedOut = false;
var timeout = setTimeout(function () { timedOut = true; controller.abort(); }, 90000);
try {
var capabilityResponse = await fetch(window.CARDIORAMED_API_BASE + '/ecg-capabilities', {
method: 'GET', cache: 'no-store', signal: controller.signal
});
if (capabilityResponse.status === 404) throw new Error('ECG image analysis is not configured on the server yet. Please contact support.');
if (!capabilityResponse.ok) throw new Error('ECG image analysis is temporarily unavailable. Please try again later.');
var capability;
try { capability = await capabilityResponse.json(); }
catch (error) { throw new Error('ECG image analysis is not configured on the server yet. Please contact support.'); }
if (!capability || capability.ecgVision !== 'v1') throw new Error('ECG image analysis is not configured yet. Please try again later.');
var dataUrl = await readImage(file);
if (timedOut) throw new Error('The ECG review timed out. Please try again.');
if (sequence !== requestNumber || window.currentCardioraUser !== user || window.cardioraAccessLocked) return;
var token = await user.getIdToken();
if (timedOut) throw new Error('The ECG review timed out. Please try again.');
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
status.textContent = timedOut
? 'The ECG review timed out. Please try again.'
: error && error.name === 'TypeError'
? 'Could not connect to the ECG service. Check your connection and try again.'
: (error && error.message ? error.message : 'ECG review failed. Please try again.');
} finally {
clearTimeout(timeout);
if (sequence === requestNumber) { activeRequest = null; setBusy(false); }
}
});
})();
