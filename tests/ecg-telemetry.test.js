const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const waveformStart = source.indexOf('function createLeadIISimulation(mode) {');
const waveformEnd = source.indexOf('\nfunction setTelemetryRhythm', waveformStart);
const waveformFunction = waveformStart >= 0 && waveformEnd > waveformStart
  ? [source.slice(waveformStart, waveformEnd)]
  : null;
const accessFunction = source.match(/function isPreviewAllowedElement\(el\) \{[\s\S]*?\n\}/);
assert.ok(waveformFunction, 'Lead II simulation generator must be present in index.html');
assert.ok(accessFunction, 'preview access guard must be present in index.html');

const context = { window: { cardioraAccessLocked: true } };
vm.runInNewContext(
  `${waveformFunction[0]}; ${accessFunction[0]}; globalThis.createLeadIISimulation = createLeadIISimulation; globalThis.isPreviewAllowedElement = isPreviewAllowedElement;`,
  context
);

const tachy = context.createLeadIISimulation('tachy');
assert.equal(tachy.lead, 'II');
assert.equal(tachy.pWaveCount, tachy.qrsTimes.length, 'sinus tachycardia has a P wave before each QRS');
assert.ok(tachy.rrIntervalsMs.length >= 8);
assert.ok(tachy.rrIntervalsMs.every((interval) => interval >= 500 && interval <= 520), 'tachycardia R-R intervals are regularly shortened');
assert.ok(tachy.prIntervalsMs.every((interval) => interval >= 120 && interval <= 200), 'tachycardia PR intervals are physiologic');
assert.equal(tachy.qrsDurationMs, 90, 'tachycardia QRS complexes are narrow');
assert.ok(tachy.samples[28] < 28, 'tachycardia trace has a visible upright Lead II P wave');
assert.ok(tachy.samples[42] < 28, 'tachycardia trace has a positive Lead II R wave');

const normal = context.createLeadIISimulation('nsr');
assert.equal(normal.lead, 'II');
assert.ok(normal.rrIntervalsMs.every((interval) => interval >= 820 && interval <= 845), 'normal sinus R-R intervals remain regular at 72 bpm');
assert.equal(normal.pWaveCount, normal.qrsTimes.length);

const afib = context.createLeadIISimulation('afib');
assert.equal(afib.lead, 'II');
assert.equal(afib.pWaveCount, 0, 'atrial fibrillation has no organized P waves');
assert.equal(afib.prIntervalsMs.length, 0, 'atrial fibrillation has no PR intervals');
assert.equal(afib.hasFibrillatoryBaseline, true);
assert.ok(Math.max(...afib.rrIntervalsMs) - Math.min(...afib.rrIntervalsMs) >= 300, 'atrial fibrillation R-R intervals are irregularly irregular');
const baseline = afib.samples.slice(5, 35);
assert.ok(Math.max(...baseline) - Math.min(...baseline) > 1, 'atrial fibrillation baseline has fibrillatory activity');
assert.equal(afib.qrsDurationMs, 90, 'atrial fibrillation QRS complexes are narrow');

function elementInside(matchesCard) {
  return {
    closest(selector) {
      return matchesCard && selector.includes('#cardiacHeroCard') ? {} : null;
    },
  };
}
assert.equal(context.isPreviewAllowedElement(elementInside(true)), true, 'guests can use telemetry controls');
assert.equal(context.isPreviewAllowedElement(elementInside(false)), false, 'other protected controls remain gated for guests');
context.window.cardioraAccessLocked = false;
assert.equal(context.isPreviewAllowedElement(elementInside(false)), true, 'signed-in users retain their existing access');

console.log('Cardiac telemetry ECG morphology and guest access checks passed.');
