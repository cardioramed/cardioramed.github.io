# Cardiora Bank

## Target and status

The requested target is **2,000 questions total**: 500 College/MBBS, 500 USMLE, 500 PLAB, and 500 MRCP. The manifest reports the current number actually available; target counts must never be presented as completed content.

The manifest records the current draft availability for each exam style. At this checkpoint, College/MBBS has 303, USMLE 264, PLAB 347, and MRCP 225 questions (1,139 total); each pack has one verified image pilot, so the 70% image target is not yet met. Counts below the target must not be presented as complete.

The question packs contain AI-authored and user-supplied study drafts. The image expansion target is 350 image-based questions per exam style (70% of each 500-question pack). The current pilot has one image question in each exam style. Only records with a verified HTTPS image URL, source page, reusable licence name and licence URL are counted as image questions. Current image counts are tracked separately in `imageAvailableByExamStyle` and must never be inferred from the target. They must not be copied or closely paraphrased from proprietary exam banks. Every item should include five distinct options, the answer, a case-specific explanation for each option, a reasoning pearl, specialty/topic, difficulty, and a suggested source when confidently identified. User-supplied questions without a source explicitly say so; their imported Medium difficulty is a placeholder, not a validated difficulty rating.

The student-facing status is **“Accuracy under review.”** Questions can be used as study drafts while Ahmad checks them; this status does not claim clinical approval. References also need checking. Do not change the status to clinician-approved unless an appropriately qualified reviewer has actually completed and documented that review.

## Automated validation before a pack is counted

- Exact requested question count and correct exam-style pack.
- For image questions: verified medical image URL, source page, reusable licence name and licence URL; creator/credit where supplied. No image may be counted from a search query alone.
- At least 350 image-based questions per completed 500-question exam-style pack; text-only questions remain available as a separate mode.
- Stable, unique IDs and no duplicate stems.
- Five distinct answer choices; a valid A–E key; substantive, non-duplicated rationale for each choice; non-empty pearl and source field.
- Assignment to the requested specialty/topic and the explicitly requested difficulty for each batch. New batches need not preserve an overall balanced difficulty distribution.
- Original scenarios and wording; no copied, quoted, recalled, or closely paraphrased proprietary question-bank items.

Automated structure and duplicate checks do not prove medical accuracy. Correctness and references remain under review by the site owner and should be revised when needed.


## Image delivery note

Question JSON is stored in the Cardiora Bank packs. The current pilot images are served from Wikimedia Commons using their file URLs and require an internet connection unless the browser has cached them. The question pack must not claim that image files are fully offline until the assets are bundled locally and tested offline.

## Image licence allowlist

For Cardiora Bank, the import pipeline accepts only CC0 1.0, public-domain/public-domain-mark, or CC BY 4.0 image licences. It rejects NonCommercial, NoDerivatives, and ShareAlike-only licences to keep reuse conditions simpler for a commercial educational product. Every image record must include an HTTPS image URL, source page, exact licence name, and HTTPS licence URL; creator credit is included where available. CC BY 4.0 still requires attribution and a link to the licence. These licences permit reuse under their terms; they are not a guarantee that every third-party rights issue is impossible.


## Additional advanced expansion (started 2026-12-30)

A separate expansion target has been established: **500 additional questions per exam style** (2,000 additional across College/MBBS, USMLE, PLAB and MRCP), on top of the existing packs. The target is not represented as completed. The image target for this additional batch is 350 per exam style (70%); only image questions with verified reusable source and license metadata count toward it. Difficulty tiers are Hard, Very Hard and Expert. Existing questions remain intact.

First content batch added: 2 original advanced clinical reasoning questions per exam style (8 total), all currently text-based. Current additional-batch progress: 2/500 per exam style; 0/350 image questions per exam style. Drafts remain pending clinical review and must not be described as clinician-approved.


Progress update: the first two advanced batches now add **4 questions per exam style (16 total)** toward the 500-per-style expansion target. These additions are text-based clinical reasoning drafts; the separate image target remains **0/350 per exam style** and is not being counted as complete. Clinical review remains pending.
