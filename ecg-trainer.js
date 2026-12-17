(function () {
'use strict';
var ecgCases = [
{ id:'normal-sinus', name:'Normal sinus rhythm', lead:'II • schematic', summary:'An organised rhythm starting from the sinus node.', recognition:'Regular R–R intervals, an upright P wave before each QRS, a consistent PR interval and narrow QRS complexes.', reasoning:'Each atrial impulse is followed by ventricular depolarisation in a consistent sequence. Check rate and intervals rather than relying on one feature.', caveat:'A normal-looking single lead cannot exclude disease. Confirm against a complete ECG and the clinical context.', beats:[115,285,455,625,795], p:true, pr:32, qrs:'narrow', t:'normal' },
{ id:'atrial-fibrillation', name:'Atrial fibrillation', lead:'II • schematic', summary:'Disorganised atrial activity with an irregular ventricular response.', recognition:'No consistent P waves and an irregularly irregular sequence of QRS complexes; the baseline may show fine fibrillatory activity.', reasoning:'Without coordinated atrial depolarisations, there are no repeatable P waves; variable AV-node conduction produces irregular R–R intervals.', caveat:'A short strip can miss intermittent AF. Confirm rhythm on an appropriate ECG; a regular ventricular rhythm does not absolutely exclude AF in special circumstances.', beats:[90,225,310,485,690,765], p:false, qrs:'narrow', t:'normal', fibrillatory:true },
{ id:'atrial-flutter', name:'Atrial flutter', lead:'II • schematic', summary:'Rapid, organised atrial activity, often with fixed AV conduction.', recognition:'Repeating saw-tooth flutter waves between QRS complexes, often easiest to see in inferior leads; ventricular rhythm may be regular with 2:1 conduction.', reasoning:'The atria activate in a repetitive circuit. The AV node conducts only some impulses, creating a regular ventricular response when the conduction ratio is fixed.', caveat:'Flutter waves can be hidden in QRS or T waves. Do not infer the conduction ratio from a short or noisy strip alone.', beats:[110,285,460,635,790], p:false, qrs:'narrow', t:'normal', flutter:true },
{ id:'svt', name:'Regular narrow-complex tachycardia (SVT pattern)', lead:'II • schematic', summary:'A fast, regular rhythm with narrow ventricular complexes.', recognition:'Rapid regular R–R intervals and narrow QRS complexes; P waves may be difficult to identify or may occur just before or after QRS.', reasoning:'A regular narrow tachycardia usually reflects activation through the normal His–Purkinje system, but the exact mechanism needs the full tracing and context.', caveat:'This schematic does not distinguish AVNRT, AVRT, atrial tachycardia or sinus tachycardia. A wide-complex tachycardia requires urgent expert assessment in real life.', beats:[70,175,280,385,490,595,700,795], p:false, qrs:'narrow', t:'normal' },
{ id:'monomorphic-vt', name:'Monomorphic ventricular tachycardia', lead:'II • schematic', summary:'A regular wide-complex tachycardia with a consistent QRS shape.', recognition:'Fast regular rhythm with broad, similar-looking QRS complexes; AV dissociation, capture beats or fusion beats may support VT when present.', reasoning:'The ventricles are activated outside the usual rapid conduction pathway, producing wide complexes. In clinical practice, a wide-complex tachycardia should be treated as VT until assessed otherwise.', caveat:'This is a simplified teaching pattern, not a rhythm-diagnosis tool. Suspected VT in a person is an emergency.', beats:[80,220,360,500,640,780], p:false, qrs:'wide', t:'inverted' },
{ id:'torsades', name:'Torsades de pointes pattern', lead:'II • schematic', summary:'Polymorphic ventricular tachycardia with complexes that appear to twist around the baseline.', recognition:'A changing QRS axis and amplitude across successive wide complexes, often in the setting of a prolonged QT interval.', reasoning:'The polymorphic pattern is associated with delayed repolarisation; the underlying QT and clinical setting are essential to interpretation.', caveat:'This is an emergency rhythm. The drawing is deliberately schematic and does not model a real rhythm strip or provide treatment advice.', beats:[75,205,335,465,595,725], p:false, qrs:'twisting', t:'inverted' },
{ id:'anterior-stemi-pattern', name:'Anterior ST-elevation pattern', lead:'V2 • schematic', summary:'Localised ST-segment elevation shown in an anterior chest lead.', recognition:'ST elevation in contiguous anterior leads (commonly V1–V4) may occur with acute coronary occlusion; assess morphology, reciprocal changes and serial ECGs.', reasoning:'Regional ST changes can reflect injury current in the affected myocardial territory. A single lead or one tracing is not enough to determine cause.', caveat:'ST elevation has important mimics and thresholds depend on lead, age and sex. Suspected acute coronary syndrome needs immediate emergency assessment; do not use this illustration to diagnose it.', beats:[120,300,480,660], p:true, pr:30, qrs:'narrow', st:'elevation', t:'hyperacute' },
{ id:'inferior-stemi-pattern', name:'Inferior ST-elevation pattern', lead:'II • schematic', summary:'Localised ST-segment elevation shown in an inferior lead.', recognition:'Look for changes in II, III and aVF together and assess reciprocal changes in I/aVL; consider right-sided leads when clinically indicated.', reasoning:'Contiguous lead changes can suggest a regional pattern. The lead distribution, reciprocal findings and symptoms must be interpreted together.', caveat:'This is not a diagnosis of myocardial infarction. Any possible acute coronary syndrome requires urgent professional assessment.', beats:[120,300,480,660], p:true, pr:30, qrs:'narrow', st:'elevation', t:'hyperacute' },
{ id:'posterior-mi-pattern', name:'Posterior-infarct mirror pattern', lead:'V1 • schematic', summary:'A possible mirror-image pattern in an anterior-facing lead.', recognition:'Horizontal ST depression with relatively tall R waves in V1–V3 can be a reciprocal clue; posterior leads V7–V9 may help assess suspected posterior involvement.', reasoning:'The posterior wall is not directly viewed by standard anterior leads, so injury patterns can appear as reciprocal changes.', caveat:'ST depression has many causes. This pattern alone cannot confirm posterior infarction; urgent clinical assessment and a full ECG are required when suspected.', beats:[120,300,480,660], p:true, pr:30, qrs:'tallR', st:'depression', t:'inverted' },
{ id:'first-degree-av-block', name:'First-degree AV block', lead:'II • schematic', summary:'Every visible P wave conducts, with a prolonged PR interval.', recognition:'A consistent PR interval longer than 200 ms, with a P wave before every QRS.', reasoning:'Atrial-to-ventricular conduction is delayed, but no beats are dropped in this pattern.', caveat:'Assess medications, symptoms and the whole ECG. A prolonged PR interval alone does not establish cause or clinical importance.', beats:[145,335,525,715], p:true, pr:66, qrs:'narrow', t:'normal' },
{ id:'mobitz-i', name:'Second-degree AV block, Mobitz I (Wenckebach)', lead:'II • schematic', summary:'Progressive PR lengthening before a non-conducted P wave, then a reset.', recognition:'Across a sequence, PR intervals lengthen until a P wave is not followed by QRS; the cycle then repeats.', reasoning:'The pattern reflects decremental AV conduction. Compare several consecutive beats; one isolated dropped beat is not enough to classify it.', caveat:'This schematic simplifies the pattern. Distinguish from other AV blocks using a complete tracing and clinical context.', beats:[115,270,425,665], prByBeat:[24,36,49,24], p:true, qrs:'narrow', t:'normal', extraP:[530] },
{ id:'complete-av-block', name:'Complete (third-degree) AV block', lead:'II • schematic', summary:'Atrial activity and ventricular complexes march independently.', recognition:'P waves occur regularly but have no fixed relationship to QRS complexes; the ventricular escape rhythm is often slower.', reasoning:'Atrial impulses are not conducting to the ventricles, so atrial and ventricular pacemakers run independently.', caveat:'Possible complete heart block requires urgent professional assessment. This synthetic strip is not for self-triage.', beats:[150,370,590,790], p:false, qrs:'wide', t:'normal', extraP:[75,185,295,405,515,625,735] },
{ id:'rbbb', name:'Right bundle branch block pattern', lead:'V1 + V6 • schematic', primaryLead:'V1', summary:'A delayed right-ventricular activation pattern with characteristic morphology.', recognition:'With a wide QRS (at least 120 ms), an rsR′-type terminal pattern may appear in V1; a broad terminal S wave may appear in I or V6.', reasoning:'Delayed right-sided activation produces a terminal rightward component. Confirm QRS duration and morphology across the tracing.', caveat:'Incomplete patterns and mimics exist. Bundle-branch morphology should be assessed across all relevant leads and in context.', beats:[130,320,510,700], p:true, pr:30, qrs:'rbbbV1', secondQrs:'rbbbV6', secondLead:'V6', t:'inverted' },
{ id:'lbbb', name:'Left bundle branch block pattern', lead:'V1 + V6 • schematic', primaryLead:'V1', summary:'A delayed left-ventricular activation pattern with characteristic morphology.', recognition:'With a wide QRS (at least 120 ms), broad or notched R waves may appear in I/V6, with a predominantly negative complex in V1; assess ST–T discordance.', reasoning:'Delayed left-sided activation changes ventricular depolarisation and secondary repolarisation. Morphology criteria require the full 12-lead ECG.', caveat:'Do not use this pattern alone to diagnose acute infarction. New symptoms or concerning ECG changes need urgent clinical assessment.', beats:[130,320,510,700], p:true, pr:30, qrs:'lbbbV1', secondQrs:'lbbbV6', secondLead:'V6', t:'inverted' },
{ id:'wpw-pattern', name:'Wolff–Parkinson–White pre-excitation pattern', lead:'II • schematic', summary:'A short PR interval and slurred initial QRS upstroke can suggest ventricular pre-excitation.', recognition:'Look for a short PR interval, delta wave (slurred start of QRS) and widened QRS in sinus rhythm.', reasoning:'An accessory pathway can activate part of the ventricle early, producing a delta wave and changing QRS shape.', caveat:'An ECG pattern alone does not mean a person has WPW syndrome; symptoms and specialist evaluation matter. Do not self-select treatment from this example.', beats:[120,310,500,690], p:true, pr:18, qrs:'wpw', t:'inverted' },
{ id:'long-qt', name:'Prolonged QT pattern', lead:'II • schematic', summary:'A longer-than-expected interval from QRS onset to the end of the T wave.', recognition:'Measure QT from QRS onset to T-wave end and correct for heart rate; assess the actual tracing and use an appropriate correction method.', reasoning:'Delayed ventricular repolarisation lengthens QT and can be associated with risk of serious arrhythmia. Medication, electrolytes and inherited factors may be relevant.', caveat:'QT correction formulas can mislead at extreme heart rates; automated values need verification. This diagram is not to scale and cannot establish a prolonged QT.', beats:[120,330,540,750], p:true, pr:30, qrs:'narrow', t:'delayed' },
{ id:'hyperkalaemia', name:'Hyperkalaemia-associated changes', lead:'II • schematic', summary:'Possible repolarisation and conduction changes associated with elevated potassium.', recognition:'Tall, narrow-based peaked T waves may occur; more severe changes can include P-wave flattening or loss, PR prolongation and QRS widening.', reasoning:'Potassium affects myocardial membrane excitability. ECG appearance varies and does not reliably grade the potassium level.', caveat:'A normal ECG does not exclude dangerous hyperkalaemia. Suspected electrolyte emergencies require urgent laboratory testing and professional care.', beats:[120,310,500,690], p:true, pr:40, qrs:'wide', t:'peaked' },
{ id:'hypokalaemia', name:'Hypokalaemia-associated changes', lead:'II • schematic', summary:'Repolarisation changes that may occur with low potassium.', recognition:'Possible ST depression, flatter T waves and prominent U waves; the apparent QU interval may be prolonged.', reasoning:'Reduced potassium can alter ventricular repolarisation, but these features are neither always present nor specific.', caveat:'Confirm with laboratory testing and interpret alongside medications and clinical context; do not estimate potassium from an ECG drawing.', beats:[120,310,500,690], p:true, pr:30, qrs:'narrow', st:'depression', t:'flat', u:true },
{ id:'brugada-pattern', name:'Brugada type 1 pattern (schematic)', lead:'V1 • schematic', summary:'A coved ST-segment elevation pattern in a right precordial lead.', recognition:'A coved ST elevation followed by a negative T wave in V1–V2 is the classic type 1 morphology; lead placement and clinical context matter.', reasoning:'The pattern can be intermittent and may be influenced by fever or medicines. A careful clinical and ECG assessment is needed.', caveat:'A Brugada-like tracing has mimics and is not something to self-diagnose. Seek professional review, especially with syncope or a concerning family history.', beats:[130,320,510,700], p:true, pr:30, qrs:'narrow', st:'coved', t:'inverted' },
{ id:'pericarditis-pattern', name:'Acute pericarditis-associated pattern', lead:'II • schematic', summary:'A possible diffuse inflammatory repolarisation pattern.', recognition:'Widespread, often concave ST elevation and PR depression may be seen; reciprocal changes can occur in aVR (and sometimes V1).', reasoning:'Inflammation involving the pericardium can produce changes across multiple territories rather than a single coronary distribution.', caveat:'There are important mimics, including acute coronary syndromes. Symptoms and a full ECG must be assessed by a clinician.', beats:[120,310,500,690], p:true, pr:30, qrs:'narrow', st:'elevation', t:'normal', prDepression:true }
];
function tracePath(item, lead) {
var beats = item.beats;
var qrsKind = lead === 'second' ? item.secondQrs : item.qrs;
var points = [];
var add = function (x, y) { points.push([Math.max(4, Math.min(796, x)), Math.max(12, Math.min(148, y))]); };
var base = 82;
if (item.flutter) {
for (var fx = 14; fx < 790; fx += 16) add(fx, base + ((fx / 16) % 2 ? 10 : -10));
}
if (item.fibrillatory) {
for (var ax = 8; ax < 790; ax += 9) add(ax, base + ((ax * 7) % 13) - 6);
}
var qrsShapes = {
narrow:[[-10,0],[-5,4],[-2,-8],[1,-42],[5,11],[10,0]],
wide:[[-20,0],[-13,6],[-8,-5],[-3,-18],[4,32],[11,-34],[18,10],[25,0]],
tallR:[[-14,0],[-8,4],[-3,-10],[0,-58],[5,-48],[10,0]],
rbbbV1:[[-17,0],[-8,10],[-3,-30],[2,34],[10,-38],[17,14],[23,-16],[29,0]],
rbbbV6:[[-18,0],[-10,7],[-4,-27],[1,40],[10,-42],[18,-22],[27,14],[34,0]],
lbbbV1:[[-18,0],[-9,10],[-3,-25],[2,44],[12,15],[22,0]],
lbbbV6:[[-20,0],[-11,8],[-4,-28],[3,40],[13,-45],[22,-39],[31,0]],
wpw:[[-16,0],[-10,-5],[-5,-13],[0,-25],[4,43],[9,-52],[15,0]],
twisting:[[-18,0],[-10,-20],[0,-43],[10,10],[18,44],[27,0]]
};
var shape = qrsShapes[qrsKind] || qrsShapes.narrow;
for (var i = 0; i < beats.length; i++) {
var x = beats[i];
var prLen = item.prByBeat && item.prByBeat[i] ? item.prByBeat[i] : (item.pr || 30);
var stOffset = item.st === 'elevation' || item.st === 'coved' ? -16 : item.st === 'depression' ? 13 : 0;
var wave = item.t === 'peaked' ? -34 : item.t === 'hyperacute' ? -31 : item.t === 'inverted' ? 18 : item.t === 'flat' ? -2 : -17;
if (item.t === 'hyperacute' && item.st === 'elevation') wave = -35;
var local = [];
if (item.p) {
local.push([x-prLen-15,base],[x-prLen-9,base-3],[x-prLen-4,base-10],[x-prLen,base-12],[x-prLen+5,base-8],[x-prLen+10,base]);
}
if (item.flutter || item.fibrillatory) local.push([x-24,base+3],[x-18,base-4],[x-12,base+3]);
for (var q = 0; q < shape.length; q++) local.push([x+shape[q][0],base+shape[q][1]]);
var qrsEnd = x + shape[shape.length-1][0];
local.push([qrsEnd+8,base+stOffset],[x+24,base+stOffset]);
if (item.st === 'coved') local.push([x+30,base-24],[x+39,base-18],[x+47,base-8]);
if (item.t === 'delayed') {
local.push([x+51,base-2],[x+62,base+wave],[x+80,base+wave+4],[x+105,base]);
} else {
local.push([x+32,base+stOffset],[x+42,base+wave],[x+53,base+wave+5],[x+66,base]);
}
if (item.u) local.push([x+73,base],[x+80,base-12],[x+87,base]);
if (item.prDepression && item.p) local.push([x-prLen-15,base+6],[x-prLen-9,base+3]);
if (item.t === 'inverted' && qrsKind === 'twisting' && i % 2) {
local = local.map(function (point) { return [point[0], base - (point[1]-base)]; });
}
for (var j = 0; j < local.length; j++) add(local[j][0], local[j][1]);
}
if (item.extraP) {
for (var ep = 0; ep < item.extraP.length; ep++) {
var px = item.extraP[ep];
points.push([px-12,base],[px-6,base-8],[px,base-11],[px+6,base-7],[px+12,base]);
}
}
points.sort(function (a,b) { return a[0]-b[0]; });
var compact = [];
for (var k = 0; k < points.length; k++) {
if (compact.length && compact[compact.length-1][0] === points[k][0]) compact[compact.length-1] = points[k];
else compact.push(points[k]);
}
return 'M 0 82 ' + compact.map(function (point) { return 'L ' + point[0] + ' ' + point[1]; }).join(' ') + ' L 800 82';
}
function renderEcgCase(item) {
var lead = document.getElementById('ecgCaseLead');
var trace = document.getElementById('ecgCaseTrace');
var details = document.getElementById('ecgCaseDetails');
if (!lead || !trace || !details) return;
lead.textContent = item.lead;
var strips = [{ label: item.primaryLead || item.lead.split(' •')[0], type: 'primary' }];
if (item.secondLead) strips.push({ label: item.secondLead, type: 'second' });
trace.innerHTML = strips.map(function (strip, index) {
var id = 'ecgGrid' + item.id + index;
return '<div class="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10 bg-rose-50/70 dark:bg-[#101827]"><div class="px-2 pt-1 font-mono text-[9px] font-bold text-slate-500">' + strip.label + '</div><svg viewBox="0 0 800 164" role="img" aria-label="Synthetic schematic ECG trace for ' + item.name + ', lead ' + strip.label + '" class="block w-full h-24 sm:h-28"><defs><pattern id="' + id + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fda4af" stroke-opacity=".5" stroke-width="1"/></pattern></defs><rect width="800" height="164" fill="url(#' + id + ')"/><path d="' + tracePath(item, strip.type) + '" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
}).join('');
document.getElementById('ecgCaseSummary').textContent = item.summary;
document.getElementById('ecgCaseRecognition').textContent = item.recognition;
document.getElementById('ecgCaseReasoning').textContent = item.reasoning;
document.getElementById('ecgCaseCaveat').textContent = 'Important: ' + item.caveat;
details.classList.remove('hidden');
}
var caseSelect = document.getElementById('ecgCaseSelect');
if (caseSelect) {
caseSelect.innerHTML = ecgCases.map(function (item) { return '<option value="' + item.id + '">' + item.name + '</option>'; }).join('');
caseSelect.addEventListener('change', function () {
var selectedCase = ecgCases.find(function (item) { return item.id === caseSelect.value; });
if (selectedCase) renderEcgCase(selectedCase);
});
if (ecgCases.length) renderEcgCase(ecgCases[0]);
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
