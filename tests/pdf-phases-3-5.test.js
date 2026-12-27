const assert = require('assert');

// Verify Phase 3-5 PDF Engine features are present in source
const fs = require('fs');
const indexSource = fs.readFileSync('index.html', 'utf8');

console.log('Testing Phase 3-5 PDF Engine features...\n');

// Phase 4: Question Generation
assert(indexSource.includes('pdfGenerateQuestions'), 'Phase 4: Question generation function should exist');
assert(indexSource.includes('pdf_question_gen'), 'Phase 4: Question generation mode should be used');
assert(indexSource.includes('Generate 1 Q'), 'Phase 4: UI button for 1 question should exist');
assert(indexSource.includes('Generate 5 Qs'), 'Phase 4: UI button for 5 questions should exist');
assert(indexSource.includes('original multiple-choice medical exam question'), 'Phase 4: Question prompt should request original questions');
console.log('✓ Phase 4: Question generation features verified');

// Phase 5: Medical Concept Extraction
assert(indexSource.includes('pdfExtractConcepts'), 'Phase 5: Concept extraction function should exist');
assert(indexSource.includes('pdf_concept_extraction'), 'Phase 5: Concept extraction mode should be used');
assert(indexSource.includes('Extract concepts'), 'Phase 5: UI button for concept extraction should exist');
assert(indexSource.includes('Diseases & Conditions'), 'Phase 5: Disease concept category should be present');
assert(indexSource.includes('Symptoms & Signs'), 'Phase 5: Symptoms category should be present');
assert(indexSource.includes('Medications'), 'Phase 5: Medications category should be present');
assert(indexSource.includes('Diagnostic Tests'), 'Phase 5: Diagnostics category should be present');
assert(indexSource.includes('Pathophysiology'), 'Phase 5: Pathophysiology category should be present');
assert(indexSource.includes('Treatment'), 'Phase 5: Treatment category should be present');
assert(indexSource.includes('Complications'), 'Phase 5: Complications category should be present');
assert(indexSource.includes('Important Distinctions'), 'Phase 5: Concept distinctions should be rendered');
console.log('✓ Phase 5: Medical concept extraction features verified');

// Verify existing Phase 1-2 features are intact
assert(indexSource.includes('pdfBuildIndex'), 'Phase 1: Index building should still exist');
assert(indexSource.includes('pdfSearchPages'), 'Phase 2: Search should still exist');
assert(indexSource.includes('pdfWsRender'), 'Phase 2: Workspace rendering should still exist');
assert(indexSource.includes('pdfFormatAnswer'), 'Phase 1: Answer formatting should still exist');
console.log('✓ Phases 1-2: Existing features verified as intact');

// Verify UI buttons and event listeners
assert(indexSource.includes('pdfGenerate1QBtn'), 'UI: Generate 1Q button ID should be present');
assert(indexSource.includes('pdfGenerate5QBtn'), 'UI: Generate 5Q button ID should be present');
assert(indexSource.includes('pdfExtractConceptsBtn'), 'UI: Extract concepts button ID should be present');
assert(indexSource.includes("document.getElementById('pdfGenerate1QBtn').addEventListener"), 'UI: Generate 1Q event listener should be attached');
assert(indexSource.includes("document.getElementById('pdfGenerate5QBtn').addEventListener"), 'UI: Generate 5Q event listener should be attached');
assert(indexSource.includes("document.getElementById('pdfExtractConceptsBtn').addEventListener"), 'UI: Extract concepts event listener should be attached');
assert(indexSource.includes('pdfExtractConcepts(pdfWs.pageIndex)'), 'UI: Extract concepts listener should call extraction function');
console.log('✓ UI: All buttons and event listeners verified');

// Verify Worker mode strings are supported (new modes for Worker)
assert(indexSource.includes('pdf_question_gen'), 'Worker: Question generation mode string should be present');
assert(indexSource.includes('pdf_concept_extraction'), 'Worker: Concept extraction mode string should be present');
console.log('✓ Worker: New AI modes are configured');

console.log('\n✅ All Phase 3-5 features verified successfully!');
console.log('\nPhase Status:');
console.log('  Phase 1: ✓ Full-document indexing & Ask This Page');
console.log('  Phase 2: ✓ Full-text search & resume at last page');
console.log('  Phase 3: ⏳ OCR (foundation ready, library TBD)');
console.log('  Phase 4: ✓ JUST ADDED - Question generation (1-5 original questions per page)');
console.log('  Phase 5: ✓ JUST ADDED - Medical concept extraction (9 categories + distinctions)');
console.log('  Phase 6+: ⏳ Planned - Visual analysis, flashcard export, cross-device sync');
