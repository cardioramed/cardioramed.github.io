const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const formStart = source.indexOf('<form id="qbankForm"');
const formEnd = source.indexOf('</form>', formStart);
assert.ok(formStart >= 0 && formEnd > formStart, 'Q-Bank setup form exists');
const form = source.slice(formStart, formEnd);

assert.match(form, /id="qbImageModeOptions"/, 'Image mode selection appears in Q-Bank setup');
assert.match(form, /name="qbImageMode" value="text_only"/, 'Without Images is selectable');
assert.match(form, /name="qbImageMode" value="with_images"/, 'With Images is selectable');
assert.match(form, /name="qbImageMode" value="both"/, 'Both is selectable');
assert.match(form, /verified, reusable medical image/, 'The UI explains the verified-image requirement');

const generationStart = source.indexOf('function executeQbankGeneration(');
const generationEnd = source.indexOf('// PDF Engine Presets', generationStart);
assert.ok(generationStart >= 0 && generationEnd > generationStart, 'Q-Bank generation function exists');
const generation = source.slice(generationStart, generationEnd);
assert.match(generation, /imageMode: selectedImageMode/, 'The selected mode is retained in the active block');
assert.match(generation, /imageMode: selectedImageMode, prompt: prompt/, 'The selected mode is sent with the AI request');
assert.match(generation, /Never generate an image with AI/i, 'Prompts forbid fabricated image evidence');
assert.match(source, /async function searchWikimediaCommonsImage\(variants\)/, 'Inline image mode has a direct Commons fallback');
assert.match(source, /hasReusableMedicalImageLicense\(license, licenseUrl\)/, 'Fallback images require reusable licenses');
assert.match(generation, /Image requirement not met:/, 'Image requests do not load incomplete sessions');

console.log('Q-Bank image mode selection and safe-fallback checks passed.');
