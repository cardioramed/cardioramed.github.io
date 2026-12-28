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
assert.match(form, /Verified medical-image retrieval is not connected yet/, 'The UI truthfully discloses safe text fallback');

const generationStart = source.indexOf('function executeQbankGeneration(');
const generationEnd = source.indexOf('// PDF Engine Presets', generationStart);
assert.ok(generationStart >= 0 && generationEnd > generationStart, 'Q-Bank generation function exists');
const generation = source.slice(generationStart, generationEnd);
assert.match(generation, /imageMode: selectedImageMode/, 'The selected mode is retained in the active block');
assert.match(generation, /imageMode: selectedImageMode, prompt: prompt/, 'The selected mode is sent with the AI request');
assert.match(generation, /never invent or describe an image as if it were actually attached/i, 'Prompts forbid fabricated image evidence');
assert.match(generation, /No verified image assets were available; generated .*safe text-based cases/, 'Image requests have a safe text fallback');

console.log('Q-Bank image mode selection and safe-fallback checks passed.');
