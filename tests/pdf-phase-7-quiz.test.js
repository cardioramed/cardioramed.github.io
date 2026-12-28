/**
 * Phase 7: Customizable PDF-to-Quiz Generator
 * Tests for quiz configuration, generation, and results display
 */

const assert = require('assert');
const fs = require('fs');
const indexSource = fs.readFileSync('index.html', 'utf8');

console.log('Testing Phase 7: Customizable PDF-to-Quiz Generator...\n');

// Phase 7: Quiz Generator Core
assert(indexSource.includes('pdfOpenQuizConfig'), 'Phase 7: Quiz config open function');
assert(indexSource.includes('pdfCloseQuizConfig'), 'Phase 7: Quiz config close function');
assert(indexSource.includes('pdfGenerateQuiz'), 'Phase 7: Quiz generation function');
console.log('✓ Phase 7: Quiz generator functions verified');

// Quiz Configuration Modal
assert(indexSource.includes('pdfQuizConfigModal'), 'Phase 7: Quiz config modal ID');
assert(indexSource.includes('QUIZ GENERATOR'), 'Phase 7: Quiz generator label');
assert(indexSource.includes('Customize Your Quiz'), 'Phase 7: Quiz customization title');
console.log('✓ Phase 7: Quiz configuration modal verified');

// Number of Questions Configuration
assert(indexSource.includes('pdfQuizCount'), 'Phase 7: Question count input');
assert(indexSource.includes('data-quiz-count'), 'Phase 7: Question count buttons');
assert(indexSource.includes('pdfQuizCustomCount'), 'Phase 7: Custom question count input');
assert(indexSource.includes('pdfQuizCustomBtn'), 'Phase 7: Custom count button');
console.log('✓ Phase 7: Question count configuration verified');

// Difficulty Level Configuration
assert(indexSource.includes('pdfQuizDifficulty'), 'Phase 7: Difficulty radio group');
assert(indexSource.includes('Mixed Difficulty'), 'Phase 7: Mixed difficulty option');
assert(indexSource.includes('value="easy"'), 'Phase 7: Easy difficulty option');
assert(indexSource.includes('value="medium"'), 'Phase 7: Medium difficulty option');
assert(indexSource.includes('value="hard"'), 'Phase 7: Hard difficulty option');
console.log('✓ Phase 7: Difficulty level options verified');

// Question Types Configuration
assert(indexSource.includes('pdfQuizType'), 'Phase 7: Question type radio group');
assert(indexSource.includes('Mixed Types'), 'Phase 7: Mixed types option');
assert(indexSource.includes('Multiple Choice'), 'Phase 7: MCQ option');
assert(indexSource.includes('True/False'), 'Phase 7: True/False option');
assert(indexSource.includes('Case-Based'), 'Phase 7: Case-based option');
console.log('✓ Phase 7: Question type options verified');

// Content Scope Configuration
assert(indexSource.includes('pdfQuizScope'), 'Phase 7: Content scope radio group');
assert(indexSource.includes('Entire Document'), 'Phase 7: Full document scope');
assert(indexSource.includes('Current Page Only'), 'Phase 7: Current page scope');
assert(indexSource.includes('Related Pages (Context)'), 'Phase 7: Context scope');
console.log('✓ Phase 7: Content scope options verified');

// Image Mode Configuration (NEW)
assert(indexSource.includes('pdfQuizImageMode'), 'Phase 7: Image mode radio group');
assert(indexSource.includes('Mixed (Recommended)'), 'Phase 7: Mixed image mode option');
assert(indexSource.includes('value="both"'), 'Phase 7: Both image mode value');
assert(indexSource.includes('Text Only'), 'Phase 7: Text-only mode option');
assert(indexSource.includes('value="text_only"'), 'Phase 7: Text-only mode value');
assert(indexSource.includes('Images Only'), 'Phase 7: Images-only mode option');
assert(indexSource.includes('value="images_only"'), 'Phase 7: Images-only mode value');
assert(indexSource.includes('Pure clinical reasoning'), 'Phase 7: Text-only description');
assert(indexSource.includes('Visual diagnosis'), 'Phase 7: Images-only description');
console.log('✓ Phase 7: Image mode options verified');

// Image Mode Prompt Integration (NEW)
assert(indexSource.includes('Image Mode: '), 'Phase 7: Image mode in prompt');
assert(indexSource.includes("config.imageMode === 'text_only'"), 'Phase 7: Text-only prompt logic');
assert(indexSource.includes("config.imageMode === 'images_only'"), 'Phase 7: Images-only prompt logic');
assert(indexSource.includes('Mix text-based and image-based'), 'Phase 7: Mixed mode prompt logic');
console.log('✓ Phase 7: Image mode prompt integration verified');

// Quiz Settings
assert(indexSource.includes('pdfQuizExplanations'), 'Phase 7: Explanations toggle');
assert(indexSource.includes('pdfQuizShuffleQuestions'), 'Phase 7: Question shuffle toggle');
assert(indexSource.includes('pdfQuizShuffleOptions'), 'Phase 7: Answer shuffle toggle');
assert(indexSource.includes('pdfQuizExamMode'), 'Phase 7: Exam mode toggle');
assert(indexSource.includes('Show explanations after each question'), 'Phase 7: Explanation text');
assert(indexSource.includes('Shuffle questions'), 'Phase 7: Shuffle questions text');
assert(indexSource.includes('Shuffle answer options'), 'Phase 7: Shuffle options text');
assert(indexSource.includes('Exam mode (hide answers)'), 'Phase 7: Exam mode text');
console.log('✓ Phase 7: Quiz settings verified');

// Generate Button
assert(indexSource.includes('pdfQuizGenerateBtn'), 'Phase 7: Generate quiz button');
assert(indexSource.includes('Generate Quiz'), 'Phase 7: Generate quiz button text');
assert(indexSource.includes('uses AI quota'), 'Phase 7: Quota notice');
console.log('✓ Phase 7: Generate button verified');

// Quiz Config State
assert(indexSource.includes('pdfQuizConfig = {'), 'Phase 7: Quiz config object');
assert(indexSource.includes('count:'), 'Phase 7: Config count property');
assert(indexSource.includes('difficulty:'), 'Phase 7: Config difficulty property');
assert(indexSource.includes('type:'), 'Phase 7: Config type property');
assert(indexSource.includes('scope:'), 'Phase 7: Config scope property');
assert(indexSource.includes('imageMode:'), 'Phase 7: Config image mode property (NEW)');
assert(indexSource.includes('explanations:'), 'Phase 7: Config explanations property');
assert(indexSource.includes('shuffleQ:'), 'Phase 7: Config shuffle Q property');
assert(indexSource.includes('shuffleOpt:'), 'Phase 7: Config shuffle options property');
assert(indexSource.includes('examMode:'), 'Phase 7: Config exam mode property');
console.log('✓ Phase 7: Quiz configuration state verified');

// Quiz Generation Logic
assert(indexSource.includes('pdf_quiz_gen'), 'Phase 7: Quiz generation mode');
assert(indexSource.includes('pdf_quiz_gen', indexSource.indexOf('queryOnlineMedicalAI')), 'Phase 7: AI call with quiz mode');
assert(indexSource.includes('Generate exactly'), 'Phase 7: Exact question count instruction');
assert(indexSource.includes('Mix the difficulty'), 'Phase 7: Difficulty distribution logic');
console.log('✓ Phase 7: Quiz generation logic verified');

// Event Listeners
assert(indexSource.includes("pdfQuizConfigClose').addEventListener"), 'Phase 7: Close button listener');
assert(indexSource.includes("quiz-count-btn').forEach(function (btn)"), 'Phase 7: Count button listeners');
assert(indexSource.includes("pdfQuizCustomBtn').addEventListener"), 'Phase 7: Custom count listener');
assert(indexSource.includes("pdfQuizGenerateBtn').addEventListener"), 'Phase 7: Generate button listener');
console.log('✓ Phase 7: Event listeners verified');

// Quiz Results Display
assert(indexSource.includes('Quiz Question'), 'Phase 7: Quiz results header');
assert(indexSource.includes('Select your answer'), 'Phase 7: Question options prompt');
assert(indexSource.includes('View Answer & Explanation'), 'Phase 7: Answer reveal');
assert(indexSource.includes('Correct:'), 'Phase 7: Correct answer display');
assert(indexSource.includes('Source:'), 'Phase 7: Source citation');
console.log('✓ Phase 7: Quiz results display verified');

// Generate Quiz Button in Workspace
assert(indexSource.includes('id="pdfGenerateQuizBtn"'), 'Phase 7: Quiz button in workspace');
assert(indexSource.includes('from-[#8B5CF6] to-[#06B6D4]'), 'Phase 7: Purple-to-cyan gradient');
console.log('✓ Phase 7: Workspace button verified');

// Verify all previous phases intact
assert(indexSource.includes('pdfBuildIndex'), 'Phase 1 intact');
assert(indexSource.includes('pdfSearchPages'), 'Phase 2 intact');
assert(indexSource.includes('pdfGenerateQuestions'), 'Phase 4 intact');
assert(indexSource.includes('pdfExtractConcepts'), 'Phase 5 intact');
assert(indexSource.includes('pdfGenerateFlashcards'), 'Phase 6 intact');
console.log('✓ All previous phases remain intact');

console.log('\n✅ Phase 7: Customizable PDF-to-Quiz Generator - ALL TESTS PASSED');
console.log('   Features: Configuration modal, difficulty/type/scope/image-mode selection,');
console.log('   question count options (5-50 or custom), quiz settings, results display.');
console.log('   NEW: Image mode selection (text-only, images-only, mixed).');

