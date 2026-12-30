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
assert.match(form, /pre-verified image records with reusable licence/i, 'Cardiora Bank explains that stored images require reusable licence metadata');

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

const cardioraUiStart = source.indexOf('function refreshQbankModeUI()');
const cardioraUiEnd = source.indexOf('function loadCardioraBankQuestions(', cardioraUiStart);
assert.ok(cardioraUiStart >= 0 && cardioraUiEnd > cardioraUiStart);
const cardioraUi = source.slice(cardioraUiStart, cardioraUiEnd);
assert.match(cardioraUi, /input\\.disabled = false/, 'Cardiora Bank image mode remains selectable');
assert.match(cardioraUi, /imageAvailableByExamStyle/, 'The UI reports how many licensed images are actually available');

const loaderStart = source.indexOf('function loadCardioraBankQuestions(');
const loaderEnd = source.indexOf('function executeQbankGeneration(', loaderStart);
assert.ok(loaderStart >= 0 && loaderEnd > loaderStart);
const loader = source.slice(loaderStart, loaderEnd);
assert.match(loader, /imageMode === 'with_images'/, 'With Images filters to questions with verified images');
assert.match(loader, /imageMode === 'both'/, 'Both mode enforces an image/text mix');
assert.match(loader, /requiredImages = Math\\.ceil\\(count \\/ 2\\)/, 'Both mode requires at least half the requested questions to have images');
assert.match(loader, /q\\.medicalImage && q\\.medicalImage\\.url/, 'Image mode uses pre-verified image metadata');

assert.match(source, /medicalImage: medicalImage, imageBased: Boolean\\(medicalImage\\)/, 'Question normalization retains only validated licensed image records');
assert.match(source, /loadCardioraBankQuestions\\(examStyle, specVal, selectedTopics, topicVal, n, exactTopic, selectedImageMode\\)/, 'Cardiora Bank receives the selected image mode');

console.log('Cardiora Bank image-mode support and reusable-license checks passed.');
