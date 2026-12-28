# Clinical Case Generation Engine - Architecture Design

**Status:** 🏗️ **ARCHITECTURE PHASE** (Implementation pending)  
**Integration:** Part of PDF Engine as Phase 8  
**Current PDF Engine:** Phases 1-7 live  

## 1. System Overview

The Clinical Case Generation Engine creates complete, interactive patient cases that assess clinical reasoning across the entire diagnostic and management workflow.

### 1.1 Core Philosophy

- **Not image identification:** "Look at this X-ray and pick the diagnosis"
- **Is clinical reasoning:** "Here's a patient presentation. What do you ask? What tests? How do you interpret? What's your diagnosis? How do you treat?"
- **Progressive information reveal:** Student makes decisions at each stage before seeing outcomes
- **Medically structured:** Follows realistic patient case components
- **Multiple question formats:** Different question types within single case

### 1.2 Integration with PDF Engine

```
PDF Engine Architecture:
├── Phase 1: Document indexing & Ask This Page
├── Phase 2: Full-text search & progress tracking
├── Phase 3: OCR (foundation ready)
├── Phase 4: Question generation
├── Phase 5: Concept extraction
├── Phase 6: Flashcard generation
├── Phase 7: Customizable quiz generator
└── Phase 8: Clinical Case Engine (THIS FEATURE)
    ├── Complete case generation
    ├── Sequential simulation
    ├── Medical image integration
    ├── Educational explanations
    └── Performance analytics
```

## 2. Case Data Structure

### 2.1 Complete Case JSON Schema

```json
{
  "id": "case_cardio_001_acute_mi_elderly",
  "version": 1,
  "medicallyReviewed": true,
  "reviewedBy": ["Dr. Name", "Board Certified"],
  "reviewDate": "2026-12-28",
  "isPublished": true,
  "metadata": {
    "title": "Acute Myocardial Infarction in Elderly Patient",
    "specialty": "Cardiology",
    "keywords": ["MI", "acute_coronary_syndrome", "elderly", "STEMI"],
    "difficulty": "Medium",
    "estimatedDuration": "25 minutes",
    "targetAudience": ["Medical students", "Residents"],
    "clinicalContext": "Emergency Department presentation"
  },
  "patientProfile": {
    "age": 72,
    "sex": "Male",
    "occupation": "Retired accountant",
    "ethnicity": "Caucasian",
    "presentingComplaint": "Chest pain for 2 hours"
  },
  "caseProgression": [
    {
      "stage": 1,
      "title": "Initial Presentation",
      "revealed": {
        "hpi": "72-year-old male presents with acute onset substernal chest pain...",
        "vitalSigns": {
          "BP": "142/88 mmHg",
          "HR": "98 bpm",
          "RR": "18",
          "Temp": "36.8°C"
        }
      },
      "questions": [
        {
          "id": "q1_1",
          "type": "MCQ",
          "stem": "What is your initial differential diagnosis?",
          "options": [
            "A) Acute myocardial infarction",
            "B) Aortic dissection",
            "C) Pulmonary embolism",
            "D) Gastroesophageal reflux"
          ],
          "correct": "A",
          "explanation": "...",
          "studentAnswered": null,
          "isCorrect": null
        }
      ],
      "nextRevealTrigger": "after_question_answered"
    },
    {
      "stage": 2,
      "title": "Physical Examination",
      "revealed": {
        "physicalExam": {
          "general": "Anxious, in distress",
          "lungs": "Clear to auscultation",
          "heart": "Regular rate, no murmurs"
        },
        "ecg": {
          "url": "/images/cases/case_001_ecg_1.svg",
          "findings": "ST elevation in leads II, III, aVF"
        }
      },
      "questions": [
        {
          "id": "q2_1",
          "type": "MCQ",
          "stem": "Which coronary artery is most likely occluded?",
          "options": [
            "A) Left anterior descending",
            "B) Right coronary artery",
            "C) Left circumflex",
            "D) Left main"
          ],
          "correct": "B",
          "explanation": "...",
          "imageReference": "/images/cases/case_001_ecg_1.svg"
        }
      ]
    }
  ],
  "medicalContent": {
    "finalDiagnosis": "Inferior Wall STEMI due to right coronary artery occlusion",
    "diagnosticCriteria": [...],
    "differentialDiagnosis": {
      "acute_myocardial_infarction": {
        "supporting": [...],
        "opposing": [...]
      }
    },
    "pathophysiology": "...",
    "investigations": {
      "troponin": "2.4 ng/mL (normal <0.04)",
      "cxr": "Normal",
      "ecg": "ST elevation inferior leads"
    },
    "treatment": {
      "acute": ["Aspirin 300mg", "P2Y12 inhibitor", "Beta-blocker", "ACE inhibitor"],
      "interventional": "Emergency PCI with stent placement",
      "monitoring": ["Cardiac monitoring", "Serial troponins"]
    },
    "complications": ["Cardiogenic shock", "Ventricular rupture", "Papillary muscle rupture"],
    "prognosis": "Mortality ~5-10% with timely PCI",
    "followUp": "Cardiac rehabilitation, risk factor modification"
  },
  "educationalContent": {
    "clinicalPearls": [
      "Inferior MI: suspect RCA occlusion (90% of cases)",
      "Right-sided ECG: check if RV involvement (absolute contraindication to nitrates)"
    ],
    "commonMistakes": [
      "Giving nitrates without ruling out RV infarct",
      "Delaying reperfusion therapy"
    ],
    "references": ["AHA/ACC Guidelines 2023", "ESC Guidelines 2020"],
    "keyReading": "..."
  },
  "images": [
    {
      "id": "img_001_ecg",
      "type": "ECG",
      "title": "12-lead ECG",
      "url": "/images/cases/case_001_ecg_1.svg",
      "source": "CardioraMed verified",
      "license": "Educational use",
      "findings": "ST elevation II, III, aVF; reciprocal changes in I, aVL",
      "stage": 2
    }
  ],
  "performanceData": {
    "questionsCorrect": 0,
    "questionsTotal": 0,
    "timeSpent": 0,
    "studentCompleted": false
  }
}
```

### 2.2 Case Sections (Adaptive)

Each case includes relevant sections from:

1. **Patient Demographics** - Age, sex, occupation, relevant history
2. **Chief Complaint & HPI** - Presenting problem and timeline
3. **Past Medical History**
4. **Medications & Allergies**
5. **Family & Social History**
6. **Risk Factors & Exposures**
7. **Review of Systems**
8. **Physical Examination Findings**
9. **Vital Signs**
10. **Initial Differential Diagnosis**
11. **Diagnostic Investigations** - Which tests to order and why
12. **Laboratory Results** - Actual values, interpretation
13. **Medical Images** - X-rays, CT, MRI, ECG, histology, photos
14. **Image Interpretation Questions**
15. **Final Diagnosis & Diagnostic Criteria**
16. **Pathophysiology & Disease Mechanism**
17. **Treatment Selection** - Multiple options, evidence-based
18. **Pharmacological Management**
19. **Non-pharmacological Management**
20. **Surgical/Interventional Options**
21. **Emergency Management** - If relevant
22. **Complications & Management**
23. **Prognosis & Prognostic Factors**
24. **Prevention & Risk Reduction**
25. **Follow-up & Monitoring**

**Principle:** Include only relevant sections for the case. Don't force a cardiac arrhythmia case to include "surgical management."

## 3. Sequential Interactive Simulation

### 3.1 Information Reveal Strategy

```
Stage 1: Initial Presentation
  → Show: Chief complaint, brief HPI, vital signs
  → Ask: Initial differential diagnosis, next immediate action
  → Reveal trigger: After student answers question

Stage 2: History & Examination
  → Show: Detailed history, physical exam findings
  → Ask: What investigations would you order?
  → Reveal trigger: After investigation selection

Stage 3: Investigation Results
  → Show: Lab results, radiology reports
  → Ask: Interpretation of findings
  → Reveal trigger: After student interprets

Stage 4: Medical Images
  → Show: ECG, X-rays, CT, MRI with key findings highlighted
  → Ask: Image interpretation, final diagnosis
  → Reveal trigger: After diagnosis selection

Stage 5: Management Plan
  → Show: Treatment options available
  → Ask: Which treatment do you choose? Why?
  → Reveal trigger: After treatment selection

Stage 6: Complications/Follow-up
  → Show: Potential complications
  → Ask: How would you manage each?
  → Reveal trigger: After management decisions

Stage 7: Complete Educational Review
  → Show: Final diagnosis, complete explanation
  → Explain: Why correct answer is correct
  → Explain: Why wrong answers are wrong
  → Explain: Pathophysiology, evidence-based approach
  → Reference: Relevant guidelines and literature
```

### 3.2 Student Interaction Model

```javascript
{
  "caseId": "case_cardio_001",
  "studentId": "user_12345",
  "stage": 3,  // Currently at stage 3
  "maxRevealedStage": 2,  // Can't skip ahead
  "questionsAnswered": [
    {
      "questionId": "q1_1",
      "studentAnswer": "A",
      "correct": true,
      "timestamp": 1704035400
    }
  ],
  "decisions": [
    {
      "stage": 2,
      "decision": "Order ECG, troponin, chest X-ray",
      "correct": true,
      "reasoning": "Student correctly identified need for ECG and cardiac biomarkers"
    }
  ],
  "performanceMetrics": {
    "accuracy": 0.75,
    "timePerQuestion": 45,
    "clinicalReasoningScore": "Good"
  }
}
```

## 4. Question Types Within Case

### 4.1 Supported Question Formats

```
1. Single Best Answer MCQ
   "Which finding is most consistent with acute MI?"
   
2. Multiple-Select MCQ
   "Which of these findings would you expect? (Select all that apply)"
   
3. Next Best Step
   "What is your next action?"
   "What is the most important investigation?"
   
4. Most Likely Diagnosis
   "What is the final diagnosis?"
   
5. Investigation Selection
   "Which of these investigations would you order first?"
   
6. Image Interpretation
   "Interpret this ECG finding."
   "What does this X-ray show?"
   
7. Treatment Selection
   "What is the most appropriate treatment?"
   
8. Complication Recognition
   "What complication is this patient now experiencing?"
   
9. Clinical Reasoning
   "Explain your clinical reasoning for this diagnosis."
   
10. Time-Sensitive Decision
    "What do you do RIGHT NOW before waiting for results?"
```

### 4.2 Question Integration Example

```json
{
  "stage": 2,
  "questions": [
    {
      "id": "q2_1",
      "type": "investigation_selection",
      "stem": "What investigations would you order immediately?",
      "options": [
        "A) 12-lead ECG, troponin, CBC, chest X-ray",
        "B) Cardiac MRI and coronary angiography",
        "C) Ultrasound and stress test",
        "D) Blood culture and lactate"
      ],
      "correct": "A",
      "explanation": "ECG is diagnostic for STEMI. Troponin confirms myocardial injury. CBC for baseline. CXR for cardiogenic pulmonary edema."
    },
    {
      "id": "q2_2",
      "type": "reasoning",
      "stem": "Why did you NOT order cardiac catheterization immediately?",
      "explanation": "While cardiac catheterization is definitive, ECG and troponin are needed first to confirm MI. Cath would then be performed as reperfusion therapy."
    }
  ]
}
```

## 5. Medical Image Integration Framework

### 5.1 Image Schema

```json
{
  "images": [
    {
      "id": "img_case_001_ecg_initial",
      "caseId": "case_cardio_001",
      "stage": 2,
      "type": "ECG",
      "title": "12-Lead ECG - Initial Presentation",
      "description": "ECG showing STEMI pattern",
      "url": "/images/cases/case_001/ecg_1.svg",
      "thumbnailUrl": "/images/cases/case_001/ecg_1_thumb.png",
      "source": "CardioraMed verified",
      "license": "CC-BY-SA Educational",
      "medicalAccuracy": "verified",
      "findings": [
        {
          "region": "II,III,aVF",
          "finding": "ST elevation 2-3mm",
          "clinical": "Inferior wall MI"
        }
      ],
      "fullResolutionUrl": "/images/cases/case_001/ecg_1_full.svg",
      "zoomable": true,
      "annotations": true,
      "relatedQuestions": ["q2_1", "q2_2"]
    }
  ]
}
```

### 5.2 Image Display Features

- **Progressive reveal:** Show selected portions of image initially
- **Full-screen viewer:** High-resolution viewing mode
- **Zoom & pan:** Interactive navigation
- **Annotations:** Point out key findings
- **Multiple views:** Series of images (initial, follow-up, comparison)
- **Image comparison:** Side-by-side comparison of different imaging

### 5.3 Image Sources (Phase 2)

- Wikimedia Commons (medical images, public domain)
- Radiopaedia (radiology database, educational)
- Smartdraw Medical (create custom diagrams)
- CardioraMed verified illustrations
- Licensed medical images (with proper attribution)

**Current Phase:** Image integration framework only. Actual images sourced in Phase 2.

## 6. Difficulty Levels

### 6.1 Easy Cases

**Characteristics:**
- Classic presentations
- Straightforward investigations
- Common diagnoses
- Minimal differential diagnosis complexity
- Clear management pathway

**Example:** "72-year-old with classic STEMI presentation → ECG shows clear ST elevation → Diagnosis obvious → Management clear"

### 6.2 Medium Cases

**Characteristics:**
- More complex presentations
- Multiple differential diagnoses
- Investigation interpretation required
- Less obvious findings
- Some complications possible

**Example:** "45-year-old with atypical chest pain → Multiple ECG abnormalities → Need to integrate findings → Several possible diagnoses"

### 6.3 Hard Cases

**Characteristics:**
- Atypical presentations
- Overlapping conditions
- Complex investigations
- Rare diagnoses
- Advanced management decisions
- Complications present

**Example:** "58-year-old with MI complicated by cardiogenic shock and mechanical complications → Multiple management decisions → Complex imaging interpretation"

## 7. Adaptive Case Generation Strategy

### 7.1 Variation Dimensions

For each disease, generate different cases by varying:

```
1. Presentation Timing
   - Acute presentation
   - Delayed presentation (24+ hours)
   - Chronic/recurrent

2. Disease Severity
   - Uncomplicated/mild
   - Moderate with complications
   - Severe/life-threatening

3. Patient Demographics
   - Age (young, middle-aged, elderly)
   - Sex (impact on presentation, diagnosis)
   - Comorbidities

4. Clinical Presentation
   - Typical presentation
   - Atypical presentation
   - Masked presentation

5. Investigation Findings
   - Classic findings
   - Subtle findings
   - Conflicting findings

6. Imaging Appearance
   - Textbook appearance
   - Subtle changes
   - Atypical imaging

7. Differential Diagnoses
   - Single clear diagnosis
   - Multiple similar diagnoses
   - Overlapping presentations

8. Complications
   - Uncomplicated course
   - Early complication
   - Multiple complications

9. Treatment Response
   - Good response to standard therapy
   - Resistant to standard therapy
   - Adverse drug reactions
```

### 7.2 Case Generation Algorithm

```
Input: Disease (e.g., "Acute MI"), Difficulty, Previous cases
Output: Medically unique, educationally valuable case

Step 1: Select variation parameters
  - Don't repeat previous cases
  - Ensure clinical relevance
  - Balance difficulty

Step 2: Generate patient profile
  - Demographics, risk factors
  - Realistic comorbidities
  - Age-appropriate presentation

Step 3: Create clinical timeline
  - Realistic progression
  - Age-appropriate severity
  - Medically accurate transitions

Step 4: Select investigations
  - Realistic findings
  - Difficulty-appropriate complexity
  - Educationally valuable

Step 5: Assign images
  - Clinically consistent
  - Difficulty-appropriate
  - High-resolution and verifiable

Step 6: Create question set
  - Appropriate number for difficulty
  - Mix question types
  - Clinically sound answers

Step 7: Medical review
  - Verify accuracy
  - Check guidelines compliance
  - Ensure no dangerous content

Step 8: Publish approved case
```

## 8. Medical Image Mode Selection

### 8.1 Pre-Generation Configuration

**New Feature:** Students select their preferred learning mode before case generation:

**Three Image Mode Options:**

1. **Text-Based Only**
   - Complete clinical cases WITHOUT medical images
   - Investigation results presented as text/numbers
   - Focus on pure clinical reasoning
   - Assessment: Diagnostic thinking without visual cues
   - Use case: Developing diagnostic logic, testing knowledge

2. **Image-Based Cases**
   - Complete clinical cases WITH integrated medical images
   - Includes ECG, X-ray, CT/MRI, histopathology, clinical photos
   - Students interpret images as part of progression
   - Assessment: Image interpretation + clinical reasoning
   - Use case: Radiology skills, ECG patterns, visual recognition

3. **Both Modes (Mixed)** ← DEFAULT
   - Randomly varies between text-based and image-based
   - Provides comprehensive learning experience
   - Balances clinical reasoning and image interpretation
   - Recommended for complete skill development

### 8.2 Configuration State

```javascript
{
  "caseConfig": {
    // Existing settings
    "specialty": "Cardiology",
    "difficulty": "Medium",
    "questionCount": 6,
    
    // NEW: Image mode selection
    "imageMode": "both",  // "text_only" | "images_only" | "both"
    "imageTypes": [],     // Auto-populated based on case
    "imageDensity": "balanced"  // For image-based cases
  }
}
```

### 8.3 Case Generation Adaptation

When generating cases, AI respects image mode:

**For "text_only" mode:**
```
Investigation Results (TEXT ONLY):
• ECG: "ST elevation in leads II, III, aVF with reciprocal 
  changes in I, aVL consistent with inferior wall MI"
• Troponin: "2.4 ng/mL (normal <0.04)"
• CXR: "No acute cardiopulmonary process"
```

**For "images_only" mode:**
```
Investigation Results (WITH IMAGES):
• [ECG Image] - Zoomable, full-screen viewer available
• Lab Values: Troponin 2.4 ng/mL (shown with image)
• [CXR Image] - Interactive viewer
```

**For "both" mode:**
```
Case 1 (Generated): Text-Based presentation
Case 2 (Generated): Image-Based presentation
Case 3 (Generated): Text-Based presentation
...alternates for variety
```

### 8.4 Database Schema Update

```json
{
  "clinicalCases": {
    "case_cardio_001": {
      "id": "case_cardio_001_acute_mi_elderly",
      "imageMode": "both",  // Case supports all modes
      "textOnlyVersion": {...},  // Case data without images
      "imageBasedVersion": {...},  // Case data with images
      "metadata": {
        "hasImages": true,
        "imageTypes": ["ECG", "CXR"],
        "minImageResolution": "1024x768"
      }
    }
  },
  
  "caseSessions": {
    "user_12345_case_cardio_001": {
      "caseId": "case_cardio_001",
      "studentId": "user_12345",
      "imageMode": "images_only",  // Student's selected mode
      "questionsAnswered": [...]
    }
  }
}
```

## 9. Firestore Database Schema

### 9.1 Collections

```
/clinicalCases
  ├── /case_cardio_001_acute_mi_elderly
  │   ├── metadata
  │   ├── patientProfile
  │   ├── caseProgression (array)
  │   ├── medicalContent
  │   ├── images (array)
  │   └── educationalContent
  │
  /caseSessions
  ├── /user_12345_case_cardio_001
  │   ├── caseId
  │   ├── studentId
  │   ├── stage
  │   ├── questionsAnswered (array)
  │   ├── decisions (array)
  │   ├── performanceMetrics
  │   └── timestamp
  │
  /casePerformance
  ├── /user_12345
  │   ├── casesCompleted (array)
  │   ├── averageScore
  │   ├── strongTopics (array)
  │   ├── weakTopics (array)
  │   └── practiceHistory
```

### 8.2 Query Examples

```javascript
// Retrieve case by ID
db.collection('clinicalCases').doc('case_cardio_001_acute_mi_elderly').get()

// Get student's case session
db.collection('caseSessions')
  .doc('user_12345_case_cardio_001').get()

// Find all verified cardiology cases
db.collection('clinicalCases')
  .where('specialty', '==', 'Cardiology')
  .where('medicallyReviewed', '==', true)
  .orderBy('difficulty').get()

// Student performance analytics
db.collection('casePerformance')
  .doc('user_12345').get()
```

## 9. Implementation Roadmap

### Phase 8a: Architecture & Framework (Current)
- ✅ System design
- ✅ Data schema definition
- ✅ Database structure
- ⏳ Build case management system

### Phase 8b: Core Engine (Next)
- Build case display framework
- Implement sequential reveal logic
- Create question presentation system
- Develop image integration layer
- Build 3-5 prototype medically verified cases

### Phase 8c: Interactive Simulation
- Student decision tracking
- Performance analytics
- Adaptive hints/feedback
- Case completion workflow

### Phase 8d: Educational Content
- Complete educational review templates
- Clinical reasoning explanations
- Evidence-based treatment justification
- Learning analytics & weakness detection

### Phase 8e: Image Management
- Image sourcing & verification
- High-resolution storage
- Zoom/pan functionality
- Annotation system

### Phase 9: Performance Analytics
- Student performance tracking
- Weak topic identification
- Personalized recommendations
- Learning progress tracking

## 10. API Integration Requirements

### 10.1 AI Integration Points

```javascript
// 1. Generate case structure for given diagnosis
generateCaseStructure(disease, difficulty, variation)

// 2. Generate realistic patient profile
generatePatientProfile(disease, demographics)

// 3. Generate clinical timeline
generateClinicalTimeline(caseType)

// 4. Generate investigation findings
generateInvestigationFindings(disease, severity)

// 5. Generate questions for each stage
generateStageQuestions(stage, caseData)

// 6. Generate educational explanations
generateEducationalContent(caseData)

// 7. Medical accuracy verification
verifyMedicalContent(caseData)
```

### 10.2 AI Constraints

- **Text length:** 12,000 characters per prompt (Cloudflare Worker limit)
- **Quality control:** Manual review before publishing
- **Accuracy:** Only publish after medical review
- **Guidelines:** Follow current clinical guidelines
- **No fabrication:** Real investigations, real guidelines, real outcomes

## 11. Security & Medical Safety

### 11.1 Content Verification

```
Before Publishing:
✓ Medical accuracy check
✓ Current guideline compliance
✓ No dangerous contraindications
✓ No real patient identification
✓ Educational purpose clear
✓ Appropriate disclaimer
```

### 11.2 Student Safety

```
Disclaimers:
"This is an educational simulation."
"Not real medical advice."
"Always consult actual guidelines in practice."
"Designed for learning, not diagnosis."
```

### 11.3 Data Privacy

```
✓ No real patient data
✓ De-identified cases
✓ Student responses private
✓ Appropriate data retention
✓ HIPAA-compliant practices
```

## 12. Prototype Specifications

### 12.1 Initial Cases (Build Phase)

Target: 5-10 medically verified cases across cardiology

```
1. Acute MI (Inferior) - Medium Difficulty
   - Classic presentation
   - 5-6 questions per case
   - ECG interpretation required
   
2. Acute Heart Failure (Pulmonary Edema) - Easy
   - Straightforward diagnosis
   - 4-5 questions
   - CXR interpretation

3. Atrial Fibrillation with RVR - Medium
   - Multiple management decisions
   - 5-6 questions
   - ECG pattern recognition

4. Myocarditis - Hard
   - Atypical presentation
   - Multiple differential diagnoses
   - 6-7 questions

5. Aortic Dissection - Hard
   - Life-threatening emergency
   - Complex diagnosis
   - Multiple imaging types
```

### 12.2 Technical Stack

- **Frontend:** Existing CardioraMed HTML/CSS
- **Backend:** Cloudflare Worker (existing)
- **Database:** Firestore (existing)
- **Images:** SVG for diagrams, PNG for photos
- **AI:** Existing queryOnlineMedicalAI() function

### 12.3 Development Timeline

- Architecture: ✅ Complete (this document)
- Framework: 1-2 weeks
- Prototype cases: 2-3 weeks
- Testing: 1-2 weeks
- **Total:** 4-7 weeks for Phase 8

## 13. Success Metrics

```
Phase 8 Success = When:
✓ System generates complete, medically accurate cases
✓ Sequential simulation works without information leaks
✓ Students can't skip ahead or see future findings
✓ Multiple question types work within single case
✓ Images integrate naturally and display properly
✓ Prototype cases are educationally valuable
✓ All cases pass medical review
✓ No breaking changes to existing PDF Engine
```

---

**Next Step:** Build case management framework and implement core engine logic.
