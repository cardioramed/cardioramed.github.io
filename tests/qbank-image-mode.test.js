const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const formStart = source.indexOf('<form id="qbankForm"');
const formEnd = source.indexOf('</form>', formStart);
assert.ok(formStart >= 0 && formEnd > formStart, 'Q-Bank setup form exists');
const form = source.slice(formStart, formEnd);

for (const mode of ['text_only', 'with_images', 'both']) {
  assert.ok(form.includes('name="qbImageMode" value="' + mode + '"'), mode + ' is selectable');
}
assert.ok(form.includes('pre-verified image records with reusable licence'), 'Cardiora Bank explains its licensed image requirements');

const generationStart = source.indexOf('function executeQbankGeneration(');
const generationEnd = source.indexOf('// PDF Engine Presets', generationStart);
assert.ok(generationStart >= 0 && generationEnd > generationStart, 'Q-Bank generation function exists');
const generation = source.slice(generationStart, generationEnd);
assert.ok(generation.includes('imageMode: selectedImageMode'), 'The selected mode is retained in the active block');
assert.ok(generation.includes('loadCardioraBankQuestions(examStyle, specVal, selectedTopics, topicVal, n, exactTopic, selectedImageMode)'), 'The selected mode is passed to the Cardiora Bank loader');
assert.ok(generation.includes('Never generate an image with AI'), 'Online prompts forbid fabricated image evidence');

const cardioraUiStart = source.indexOf('function refreshQbankModeUI()');
const cardioraUiEnd = source.indexOf('function loadCardioraBankQuestions(', cardioraUiStart);
assert.ok(cardioraUiStart >= 0 && cardioraUiEnd > cardioraUiStart);
const cardioraUi = source.slice(cardioraUiStart, cardioraUiEnd);
assert.ok(cardioraUi.includes("input.disabled = false"), 'Cardiora Bank image mode remains selectable');
assert.ok(cardioraUi.includes('imageAvailableByExamStyle'), 'The UI reports actual licensed image counts');

const loaderStart = source.indexOf('function loadCardioraBankQuestions(');
const loaderEnd = source.indexOf('function executeQbankGeneration(', loaderStart);
assert.ok(loaderStart >= 0 && loaderEnd > loaderStart);
const loader = source.slice(loaderStart, loaderEnd);
assert.ok(loader.includes("imageMode === 'with_images'"), 'With Images filters to questions with verified images');
assert.ok(loader.includes("imageMode === 'both'"), 'Both mode enforces an image/text mix');
assert.ok(loader.includes('Math.ceil(count / 2)'), 'Both mode requires at least half the requested questions to have images');
assert.ok(loader.includes('q.medicalImage && q.medicalImage.url'), 'Image mode uses stored image metadata');

assert.ok(source.includes('medicalImage: medicalImage, imageBased: Boolean(medicalImage)'), 'Normalization retains only validated licensed image records');
assert.ok(source.includes("hasCardioraBankImageLicense(imageLicense, imageLicenseUrl)"), 'Stored images must pass the stricter CC0, public-domain or CC BY 4.0 allowlist');
assert.ok(source.includes("renderMedicalImageCredit(q.medicalImage)"), 'Displayed images include source and licence attribution');

console.log('Cardiora Bank image-mode support and reusable-license checks passed.');

// Bank images must not accept NC, ND, or ShareAlike-only licenses for this commercial study product.
assert.ok(source.includes('function hasCardioraBankImageLicense('), 'Cardiora Bank has a dedicated restrictive image-license allowlist');
