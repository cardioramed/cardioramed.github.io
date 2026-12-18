(function () {
'use strict';
var caseSelect = document.getElementById('ecgCaseSelect');
if (caseSelect) {
var realCases = [
{ id:'normal-100', name:'Sinus rhythm', record:'100', start:10, summary:'The source labels this interval as normal sinus rhythm.', recognition:'Look for a fairly regular sequence of QRS complexes and P waves preceding the complexes. Compare successive R–R intervals.', reasoning:'In sinus rhythm, impulses ordinarily begin in the sinus node and pass through the atria before reaching the ventricles.', caveat:'A normal rhythm strip cannot exclude disease. This single modified lead is not a full 12-lead ECG.' },
{ id:'pac-100', name:'Premature atrial beat', record:'100', start:3, summary:'The source marks an atrial premature beat at approximately 5.68 seconds in record 100 (2.68 seconds into this excerpt).', recognition:'Compare the early beat with the surrounding beats: its timing is premature and its P wave may differ or be partly hidden.', reasoning:'An early atrial impulse interrupts the expected sinus cycle. The QRS can remain narrow when ventricular conduction follows the usual pathways.', caveat:'A single premature beat has many possible causes. This excerpt alone cannot determine clinical significance.' },
{ id:'af-201', name:'Atrial fibrillation', record:'201', start:10, summary:'The source labels this interval as atrial fibrillation.', recognition:'Compare R–R intervals for irregularity and look for the absence of consistent, organised P waves. A short single-lead strip may not show every feature clearly.', reasoning:'Disorganised atrial activity and variable conduction through the AV node can produce an irregular ventricular rhythm.', caveat:'Use a complete, clinically appropriate ECG and professional assessment to confirm a rhythm diagnosis.' },
{ id:'pvc-200', name:'Ventricular premature beats (bigeminy)', record:'200', start:3, summary:'The source labels this interval as ventricular bigeminy, with alternating normal and ventricular premature beats.', recognition:'Look for an early, differently shaped ventricular complex after each normal beat, followed by a longer interval.', reasoning:'A premature ventricular impulse activates the ventricles outside the usual pathway, often producing a wider, different-looking QRS.', caveat:'Ventricular premature beats can have different appearances and causes. This strip cannot establish their clinical significance.' },
{ id:'svt-209', name:'Supraventricular tachycardia', record:'209', start:558, summary:'The source labels this interval as supraventricular tachyarrhythmia.', recognition:'Look for a rapid, fairly regular sequence of QRS complexes. Atrial activity may be difficult to separate from the preceding T wave.', reasoning:'A rapid rhythm arising above the ventricles can conduct through the usual ventricular pathways; the exact mechanism requires further assessment.', caveat:'This single lead does not establish the mechanism of tachycardia or replace clinical evaluation.' },
{ id:'paced-217', name:'Ventricular paced rhythm', record:'217', start:5, summary:'The source labels this interval as paced rhythm and marks the displayed beats as paced.', recognition:'Compare the wide, similar-looking complexes; pacing spikes can be subtle or absent on an ambulatory recording.', reasoning:'Electrical stimulation from an implanted pacemaker activates the ventricles, altering the sequence and shape of depolarisation.', caveat:'A single recording cannot establish device function or programming. Pacing spikes may not be reliably captured.' },
{ id:'flutter-222', name:'Atrial flutter', record:'222', start:725, summary:'The source labels this interval as atrial flutter.', recognition:'Look for organised repetitive atrial activity and assess the ventricular response. Flutter waves can be obscured or hard to see in a single lead.', reasoning:'A rapid atrial circuit may produce organised atrial activity, with only some impulses conducted to the ventricles.', caveat:'A short modified-lead excerpt may not show the classic saw-tooth pattern; a full ECG and clinical context are needed.' },
{ id:'vt-223', name:'Bidirectional ventricular tachycardia', record:'223', start:590, summary:'The source identifies this as a slow episode of bidirectional ventricular tachycardia.', recognition:'Look for a rapid sequence of ventricular complexes with alternating morphology. This example is slower than many ventricular tachycardias.', reasoning:'Ventricular activation can alternate in direction, changing the appearance of successive QRS complexes.', caveat:'The source describes this episode as slow; other wide-complex rhythms can mimic VT. Suspected VT requires urgent professional assessment.' },
{ id:'preexcitation-230', name:'Ventricular pre-excitation (WPW pattern)', record:'230', start:6, summary:'The source labels this interval as ventricular pre-excitation.', recognition:'Look for early ventricular activation, potentially visible as a slurred QRS onset; PR and QRS measurements require a complete ECG.', reasoning:'An accessory atrioventricular pathway can activate part of the ventricle earlier than the normal conduction system.', caveat:'A pre-excitation pattern does not by itself establish WPW syndrome. A single modified lead is insufficient for diagnosis.' },
{ id:'avblock-231', name:'Second-degree AV block', record:'231', start:105, summary:'The source labels this interval as second-degree heart block. The record includes periods of 2:1 block, but its rhythm label does not specify a ratio for this excerpt.', recognition:'Look for atrial activity occurring more often than ventricular complexes, with some P waves not followed by QRS complexes.', reasoning:'Some atrial impulses do not conduct to the ventricles, producing fewer ventricular than atrial activations.', caveat:'P waves can be difficult to identify in a short strip. A 2:1 pattern alone cannot reliably distinguish Mobitz I from Mobitz II.' },
{ id:'trigeminy-201', name:'Ventricular trigeminy', record:'201', start:670, summary:'The source labels this interval as ventricular trigeminy.', recognition:'Look for a repeating pattern in which a ventricular premature beat follows two other beats; timing and QRS shape can help distinguish the premature beat.', reasoning:'An ectopic ventricular beat recurring approximately every third beat produces the trigeminy pattern.', caveat:'Ectopic beats have varied causes and appearances. Their significance requires clinical assessment.' },
{ id:'lbbb-109', name:'Left bundle branch block', record:'109', start:216, summary:'The source marks the beats in this interval as left bundle branch block.', recognition:'The QRS complexes are broad. Classification also relies on their appearance in other leads, particularly V1 and lateral leads.', reasoning:'Delayed activation through the left-sided conduction system alters the sequence and duration of ventricular depolarisation.', caveat:'This modified lead alone cannot establish left bundle branch block; review the full 12-lead ECG.' },
{ id:'rbbb-118', name:'Right bundle branch block', record:'118', start:10, summary:'The source marks the beats in this interval as right bundle branch block.', recognition:'Assess QRS duration and look for characteristic morphology across V1 and lateral leads; the defining pattern may not appear in this single lead.', reasoning:'Delayed right ventricular activation alters the terminal portion of the QRS complex.', caveat:'This modified lead alone cannot establish right bundle branch block; review the full 12-lead ECG.' },
{ id:'atrial-bigeminy-222', name:'Atrial bigeminy', record:'222', start:677, summary:'The source labels this interval as atrial bigeminy, with alternating normal and premature atrial beats.', recognition:'Look for an early atrial beat after each usual beat; the early P wave can change shape or overlap a preceding wave.', reasoning:'An early atrial impulse recurring after each sinus beat produces atrial bigeminy.', caveat:'The appearance and significance of premature atrial beats vary; a short strip is not a clinical assessment.' },
{ id:'junctional-201', name:'Junctional rhythm', record:'201', start:515, summary:'The source labels this interval as nodal (junctional) rhythm and marks junctional escape beats.', recognition:'Inspect the relationship of atrial activity to QRS complexes; P waves may be absent, inverted or occur near the QRS.', reasoning:'An impulse arising near the AV junction can activate the ventricles when sinus activity does not lead the rhythm.', caveat:'This short excerpt contains other beat types. A complete rhythm assessment requires a longer tracing and clinical context.' }
];
function secondLeadName(item) {
return item.record === '200' ? '' : item.record === '100' ? 'V5' : 'V1';
}
function renderRealCase(item) {
var lead = document.getElementById('ecgCaseLead');
var trace = document.getElementById('ecgCaseTrace');
var details = document.getElementById('ecgCaseDetails');
if (!lead || !trace || !details) return;
var secondLead = secondLeadName(item);
lead.textContent = 'MIT-BIH record ' + item.record + ' • MLII' + (secondLead ? ' + ' + secondLead : '') + ' • ' + item.start + '–' + (item.start + 6) + ' seconds';
var sourceLink = document.getElementById('ecgCaseSource');
if (sourceLink) sourceLink.href = 'https://physionet.org/physiobank/database/html/mitdbdir/records.htm#' + item.record;
var strips = [{ name: 'MLII', samples: ecgRecordingSamples[item.id] }];
if (secondLead) strips.push({ name: secondLead, samples: ecgRecordingSamples[item.id + ':second'] });
trace.innerHTML = '<div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10 bg-rose-50/70" style="overflow-x:auto">' + strips.map(function (strip, index) {
var grid = 'ecgGrid' + index;
var smallGrid = 'ecgSmallGrid' + index;
var samples = strip.samples;
var path = samples.map(function (sample, i) {
return (i ? 'L' : 'M') + (i * 25 / 360).toFixed(3) + ' ' + (30 - sample / 20).toFixed(3);
}).join(' ');
return '<div style="min-width:600px"><div class="px-2 pt-1 font-mono text-[10px] font-bold text-slate-600">' + strip.name + ' (modified)</div><svg viewBox="0 0 150 60" role="img" aria-label="Real ' + strip.name + ' ECG excerpt: ' + item.name + '" style="display:block;width:100%;height:auto"><defs><pattern id="' + smallGrid + '" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#fda4af" stroke-width=".08"/></pattern><pattern id="' + grid + '" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="url(#' + smallGrid + ')"/><path d="M5 0H0V5" fill="none" stroke="#f43f5e" stroke-opacity=".55" stroke-width=".12"/></pattern></defs><rect width="150" height="60" fill="url(#' + grid + ')"/><path d="' + path + '" fill="none" stroke="#991b1b" stroke-width=".22" stroke-linejoin="round"/></svg></div>';
}).join('') + '</div>';
document.getElementById('ecgCaseSummary').textContent = item.summary;
document.getElementById('ecgCaseRecognition').textContent = item.recognition;
document.getElementById('ecgCaseReasoning').textContent = item.reasoning;
document.getElementById('ecgCaseCaveat').textContent = 'Important: ' + item.caveat;
details.classList.remove('hidden');
}
if (typeof ecgRecordingSamples === 'undefined' || !realCases.every(function (item) {
var primary = ecgRecordingSamples[item.id];
var secondary = ecgRecordingSamples[item.id + ':second'];
return Array.isArray(primary) && primary.length === 2160 &&
(!secondLeadName(item) || (Array.isArray(secondary) && secondary.length === 2160));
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
var compressedMaxBytes = 4 * 1024 * 1024;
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
function loadImage(file) {
return new Promise(function (resolve, reject) {
var image = new Image();
var url = URL.createObjectURL(file);
image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('This device could not open this image. Convert it to PNG or JPEG and try again.')); };
image.src = url;
});
}
async function compressImage(file) {
var image = await loadImage(file);
var width = image.naturalWidth;
var height = image.naturalHeight;
if (!width || !height) throw new Error('Could not read the image dimensions.');
var scale = Math.min(1, 6000 / Math.max(width, height), Math.sqrt(24000000 / (width * height)));
var canvas = document.createElement('canvas');
var context = canvas.getContext('2d', { alpha: false });
if (!context) throw new Error('This device could not prepare the image. Try a smaller image.');
while (true) {
canvas.width = Math.max(1, Math.floor(width * scale));
canvas.height = Math.max(1, Math.floor(height * scale));
context.fillStyle = '#ffffff';
context.fillRect(0, 0, canvas.width, canvas.height);
context.drawImage(image, 0, 0, canvas.width, canvas.height);
for (var quality of [0.92, 0.8, 0.68]) {
var blob = await new Promise(function (resolve, reject) {
canvas.toBlob(function (value) {
if (!value || value.type !== 'image/jpeg') { reject(new Error('This device could not compress the image. Try a smaller image.')); return; }
resolve(value);
}, 'image/jpeg', quality);
});
if (blob.size > 0 && blob.size <= compressedMaxBytes) return blob;
}
if (Math.max(canvas.width, canvas.height) <= 1600) throw new Error('Could not compress this image enough. Try a smaller image.');
scale *= 0.8;
}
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
if (!file || (file.type && file.type.indexOf('image/') !== 0) || file.size < 1) {
status.textContent = 'Choose a non-empty image file.';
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
var wasCompressed = file.size > maxBytes;
var needsConversion = allowedTypes.indexOf(file.type) === -1;
var needsProcessing = wasCompressed || needsConversion;
if (needsProcessing) status.textContent = 'Preparing the image on your device; small ECG details may be reduced…';
var imageToUpload = needsProcessing ? await compressImage(file) : file;
if (timedOut) throw new Error('The ECG review timed out. Please try again.');
if (sequence !== requestNumber || window.currentCardioraUser !== user || window.cardioraAccessLocked) return;
var dataUrl = await readImage(imageToUpload);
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
status.textContent = (needsProcessing ? 'Image converted or compressed; some detail may be reduced. ' : '') + 'Educational feedback ready. Verify it with an appropriate clinician.';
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
