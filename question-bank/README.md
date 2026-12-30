# Cardiora Bank

## Target and status

The requested target is **2,000 questions total**: 500 College/MBBS, 500 USMLE, 500 PLAB, and 500 MRCP. The manifest reports the current number actually available; target counts must never be presented as completed content.

The manifest records the current draft availability for each exam style. Counts below the target must not be presented as complete.

The question packs contain AI-authored and user-supplied study drafts. They must not be copied or closely paraphrased from proprietary exam banks. Every item should include five distinct options, the answer, a case-specific explanation for each option, a reasoning pearl, specialty/topic, difficulty, and a suggested source when confidently identified. User-supplied questions without a source explicitly say so; their imported Medium difficulty is a placeholder, not a validated difficulty rating.

The student-facing status is **“Accuracy under review.”** Questions can be used as study drafts while Ahmad checks them; this status does not claim clinical approval. References also need checking. Do not change the status to clinician-approved unless an appropriately qualified reviewer has actually completed and documented that review.

## Automated validation before a pack is counted

- Exact requested question count and correct exam-style pack.
- Stable, unique IDs and no duplicate stems.
- Five distinct answer choices; a valid A–E key; substantive, non-duplicated rationale for each choice; non-empty pearl and source field.
- Assignment to the requested specialty/topic and the explicitly requested difficulty for each batch. New batches need not preserve an overall balanced difficulty distribution.
- Original scenarios and wording; no copied, quoted, recalled, or closely paraphrased proprietary question-bank items.

Automated structure and duplicate checks do not prove medical accuracy. Correctness and references remain under review by the site owner and should be revised when needed.


## Question-based image curation

The initial image-curation batch is tracked in `image-curation-manifest.json`. It maps 20 existing questions (five per exam style) to a specific requested image modality and targeted search phrase. The corresponding question records carry `imageBased`, `imageQuery`, and `imageModality` metadata so the Q-Bank can search for relevant medical images.

**Important:** these entries are curated search targets, not a claim that 20 image files are already stored or verified. A question may appear in “With Images” only after the Q-Bank obtains a working image URL, confirms a reusable licence and source page, and passes its existing image validation. Attribution must be displayed as required by the individual file licence.
