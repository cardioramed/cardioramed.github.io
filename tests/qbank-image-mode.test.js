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
assert.match(generation, /No questions with verified reusable medical images were found/, 'Image mode never silently substitutes text-only questions');


assert.doesNotMatch(source, /input\.disabled = isCardiora/, 'Cardiora Bank keeps image-mode controls enabled');
assert.match(source, /Cardiora Bank: questions are filtered against real, reusable medical images/, 'Cardiora Bank explains image filtering');
assert.match(source, /loadCardioraBankQuestions\(examStyle, specVal, selectedTopics, topicVal, n, exactTopic, selectedImageMode\)/, 'Selected image mode reaches Cardiora Bank loading');
assert.match(source, /selectQbankQuestionsForImageMode\(offlineQuestions, selectedImageMode, n\)/, 'Cardiora Bank filters the loaded questions by verified image availability');
assert.match(source, /offlineQuestions\.forEach\(function \(q\) \{ q\.imageQuery = String\(q\.imageQuery \|\| q\.image_query \|\| ''\)\.trim\(\) \|\|/, 'Cardiora Bank preserves curated question-specific image searches');
assert.match(source, /q\.imageBased = selectedImageMode === 'with_images' \|\| \(q\.imageBased !== false && q\.image_based !== false\)/, 'Cardiora Bank preserves explicit text-only candidates in Both mode');
assert.match(source, /mode === 'both' && item\.imageBased !== false && item\.image_based !== false/, 'Both mode does not force explicitly text-only questions into image search');
assert.match(source, /q\.imageBased = selectedImageMode === 'with_images' \|\| \(q\.imageBased !== false && q\.image_based !== false\)/, 'Online Bank respects the model imageBased flag in Both mode');
assert.match(source, /var generationLimit = selectedImageMode === 'text_only' \? n : Math\.min\(40, Math\.max\(n \* 3, n \+ 5\)\)/, 'Online image modes request a larger candidate pool within the API limit');
assert.match(source, /function selectQbankQuestionsForImageMode\(questions, mode, count\)/, 'Both banks share the same strict image-mode selector');
assert.match(source, /Only ' \+ withImages\.length \+ ' verified image questions were found/, 'Mixed mode enforces its minimum image count');

assert.match(source, /function qbankImageLibraryKey\(question\)/, 'Question-based image library uses a stable question key');
assert.match(source, /cm_qbank_image_library_v1/, 'Verified image metadata is persisted between sessions');
assert.match(source, /saveQbankImageLibraryEntry\(item, image\)/, 'Only accepted verified images are saved to the library');
assert.match(source, /getQbankImageLibraryEntry\(q\)/, 'Existing question images are reused before external searches');
assert.match(source, /id: String\(q\.id \|\| q\.questionId \|\| q\.question_id \|\| ''\)/, 'Question IDs survive online question normalization');

console.log('Q-Bank image mode selection and safe-fallback checks passed.');
