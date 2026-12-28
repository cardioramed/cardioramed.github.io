# Phase 8: Clinical Case Generation Engine - Development Plan

**Status:** 🏗️ **ARCHITECTURE COMPLETE - Ready for Build**  
**Estimated Duration:** 4-7 weeks  
**Team:** CardioraMed development  

## Overview

Phase 8 transforms CardioraMed's question generation into a **complete clinical case simulation engine** where students engage in realistic clinical reasoning across diagnosis, investigation, treatment, and management.

**Key Difference from Phase 7:**
- Phase 7: "Generate quiz questions from PDF" (10-50 questions)
- Phase 8: "Generate complete patient case" (5-10 integrated questions within evolving scenario)

## 1. Architecture Review

**Reference:** `CLINICAL_CASE_ENGINE_ARCHITECTURE.md`

Key design decisions:
- ✅ Integrates with existing PDF Engine (not separate)
- ✅ Uses Firestore for case and performance data
- ✅ Reuses existing AI infrastructure
- ✅ Image integration framework (images sourced Phase 2)
- ✅ Sequential reveal prevents information leaks
- ✅ All cases require medical review before publishing

## 2. Development Phases

### Phase 8a: Framework Development (1-2 weeks)

**Goal:** Build the case management and display infrastructure

**Tasks:**
1. Create case management system in index.html
   - Case loader and display controller
   - Stage progression manager
   - Student interaction tracker
   
2. Implement sequential reveal logic
   - Stage completion gates
   - Prevent skipping ahead
   - Track which information has been revealed
   
3. Build case display UI
   - Patient profile section
   - Stage-by-stage information display
   - Question presentation framework
   
4. Create image integration layer
   - Image display component
   - Zoom/pan functionality (foundation)
   - Annotation support (foundation)

**Deliverables:**
- Case display framework
- Stage progression system
- UI components
- Firestore integration ready

### Phase 8b: Core Engine Development (1-2 weeks)

**Goal:** Build the question and case generation logic

**Tasks:**
1. Implement case generation engine
   - Create case data from AI output
   - Validate medical accuracy
   - Organize information by stage
   
2. Build question generation system
   - Multiple question types support
   - Stage-appropriate questions
   - Integration with case progression
   
3. Create student session tracker
   - Track answered questions
   - Record clinical decisions
   - Calculate performance metrics
   
4. Build educational review generator
   - Complete explanation templates
   - Differential diagnosis analysis
   - Treatment justification

**Deliverables:**
- Case generation engine
- Question integration system
- Session tracking
- Performance analytics

### Phase 8c: Prototype Cases (2-3 weeks)

**Goal:** Create 5-10 medically verified prototype cases

**Tasks:**
1. Design cardiology case set (focus on common presentations)
   - Acute MI (Inferior wall) - Medium
   - Acute Heart Failure - Easy
   - Atrial Fibrillation with RVR - Medium
   - Myocarditis - Hard
   - Aortic Dissection - Hard
   - Pericarditis - Medium
   - Pulmonary Embolism - Hard
   - Valvular Heart Disease - Medium

2. Create case content
   - Write realistic patient profiles
   - Create clinical timelines
   - Define investigation findings
   - Write differential diagnoses
   - Create educational explanations

3. Medical review process
   - Review by medical advisor
   - Verify guideline compliance
   - Ensure educational value
   - Check for inaccuracies

4. Test cases in framework
   - Verify stage progression
   - Test question flow
   - Validate information reveals

**Deliverables:**
- 5-10 fully functional, medically reviewed cases
- Complete educational content
- Performance test data

### Phase 8d: Testing & Refinement (1-2 weeks)

**Goal:** Ensure quality and reliability

**Tasks:**
1. User testing
   - Test with medical students
   - Gather feedback
   - Identify usability issues
   
2. Quality assurance
   - Verify no information leaks
   - Test all question types
   - Validate performance tracking
   
3. Performance optimization
   - Loading speed
   - Case navigation
   - Image rendering
   
4. Documentation
   - Student guide
   - Case list
   - Feature documentation

**Deliverables:**
- Tested and refined system
- Student documentation
- Quality assurance report

## 3. Technology Stack

**Frontend:**
- Existing CardioraMed HTML/CSS/JavaScript
- Add case display components
- Add image viewer functionality

**Backend:**
- Existing Cloudflare Worker
- Extend for case generation
- Extend for performance tracking

**Database:**
- Firestore collections:
  - `clinicalCases/` - Case data
  - `caseSessions/` - Student sessions
  - `casePerformance/` - Analytics

**Images:**
- SVG format for diagrams (scalable)
- PNG for high-resolution photos
- Stored in public CDN or Firestore

**AI Integration:**
- Existing `queryOnlineMedicalAI()` function
- Extended prompts for case generation
- Text limit: 12,000 characters

## 4. Prototype Case Specifications

### 4.1 Acute Myocardial Infarction (Inferior Wall) - Medium

**Complexity:** Medium  
**Estimated Duration:** 20-25 minutes  
**Question Count:** 6-7  

**Case Outline:**
```
Stage 1: Initial Presentation (2 questions)
  - Chief complaint & vital signs
  - Differential diagnosis
  - Initial management decision

Stage 2: History & Examination (2 questions)
  - Detailed history
  - Physical examination findings
  - Investigation selection

Stage 3: ECG & Initial Results (2 questions)
  - ECG interpretation
  - Troponin and CXR results
  - Final diagnosis

Stage 4: Management (1 question)
  - Treatment selection
  - Reperfusion strategy
  - Risk factor management

Educational Review:
  - Diagnosis & diagnostic criteria
  - Pathophysiology
  - Treatment evidence
  - Complications awareness
```

### 4.2 Acute Heart Failure (Pulmonary Edema) - Easy

**Complexity:** Easy  
**Estimated Duration:** 15-20 minutes  
**Question Count:** 4-5  

**Case Outline:**
```
Stage 1: Initial Presentation (1 question)
  - Chief complaint
  - Vital signs showing hypoxia
  - Initial assessment

Stage 2: Examination & CXR (2 questions)
  - Physical findings
  - CXR interpretation
  - Diagnosis confirmation

Stage 3: Treatment (1 question)
  - Acute management
  - Drug selection

Stage 4: Underlying Cause (1 question)
  - Echo findings
  - Etiology identification

Educational Review:
  - Heart failure classification
  - CXR findings
  - Treatment approach
  - Follow-up care
```

### 4.3 Atrial Fibrillation with Rapid Ventricular Response - Medium

**Complexity:** Medium  
**Estimated Duration:** 20-25 minutes  
**Question Count:** 6  

**Case Outline:**
```
Stage 1: Initial Presentation (1 question)
  - Palpitations, dyspnea
  - Hemodynamic assessment

Stage 2: ECG & Labs (2 questions)
  - ECG interpretation
  - Troponin, electrolytes
  - Initial rhythm assessment

Stage 3: Acute Management (2 questions)
  - Rate control vs. rhythm control
  - Drug selection
  - Stroke risk assessment

Stage 4: Underlying Etiology (1 question)
  - Echo findings
  - CHA2DS2-VASc scoring

Educational Review:
  - AFib pathophysiology
  - Hemodynamic impact
  - Treatment algorithms
  - Stroke prevention
```

### 4.4 Myocarditis - Hard

**Complexity:** Hard  
**Estimated Duration:** 25-30 minutes  
**Question Count:** 7-8  

**Case Outline:**
```
Stage 1: Atypical Presentation (2 questions)
  - Chest pain (not classic for ACS)
  - Troponin elevation
  - Differential thinking

Stage 2: Advanced Diagnostics (2 questions)
  - Echo findings
  - Cardiac MRI interpretation
  - Distinguish from MI

Stage 3: Complications (2 questions)
  - Arrhythmias
  - Cardiogenic shock
  - Acute management

Stage 4: Long-term Management (1-2 questions)
  - Follow-up strategy
  - Activity restrictions
  - Prognosis counseling

Educational Review:
  - Myocarditis vs. MI
  - MRI findings
  - Viral vs. autoimmune
  - Complication management
  - Prognosis factors
```

### 4.5 Aortic Dissection - Hard

**Complexity:** Hard  
**Estimated Duration:** 25-30 minutes  
**Question Count:** 7-8  

**Case Outline:**
```
Stage 1: Dramatic Presentation (1 question)
  - Sudden severe chest pain
  - Hemodynamic urgency
  - Life-threatening assessment

Stage 2: Clinical Assessment (2 questions)
  - BP differential
  - Pulse deficits
  - Diagnostic imaging decision

Stage 3: Imaging Interpretation (2 questions)
  - CTA findings
  - Type A vs. B classification
  - Complication identification

Stage 4: Emergency Management (2 questions)
  - Immediate stabilization
  - Medical vs. surgical management
  - Complication management

Educational Review:
  - Dissection classification
  - Risk factors
  - Imaging interpretation
  - Medical management
  - Surgical indications
  - Complication management
```

## 5. Data Structure Implementation

### 5.1 Case JSON Template

```json
{
  "id": "case_cardio_001",
  "title": "Acute MI - Inferior Wall",
  "specialty": "Cardiology",
  "difficulty": "Medium",
  "medicallyReviewed": true,
  "patientProfile": {
    "age": 72,
    "sex": "Male",
    "presentingComplaint": "Chest pain"
  },
  "caseProgression": [
    {
      "stage": 1,
      "title": "Initial Presentation",
      "revealed": {
        "hpi": "...",
        "vitalSigns": {...}
      },
      "questions": [...]
    }
  ],
  "medicalContent": {...},
  "educationalContent": {...},
  "images": [...]
}
```

### 5.2 Firestore Collections

```
/clinicalCases/
  case_cardio_001_acute_mi_inferior
  case_cardio_002_heart_failure_acute
  case_cardio_003_afib_rvr
  ...

/caseSessions/
  user_123_case_cardio_001
  user_123_case_cardio_002
  ...

/casePerformance/
  user_123/
    casesCompleted: 5
    averageScore: 0.78
    weakTopics: ["rhythm_interpretation"]
```

## 6. Image Mode Selection

### 6.1 Pre-Generation Configuration

**New Feature:** Before generating clinical cases, students select their preferred learning mode:

```
┌─────────────────────────────────────────────────────┐
│ GENERATE CLINICAL CASE                             │
├─────────────────────────────────────────────────────┤
│                                                      │
│ [Existing Settings]                                 │
│ Specialty: [Cardiology▼]                           │
│ Difficulty: [Medium▼]                              │
│ Question Count: [6-8 ○]                            │
│                                                      │
│ ─────────────────────────────────────────────────  │
│ IMAGE MODE SELECTION                               │
│ ─────────────────────────────────────────────────  │
│                                                      │
│ ○ Text-Based Only                                  │
│   Complete clinical cases without images           │
│   Focus on clinical reasoning from findings        │
│   Assessment of diagnostic thinking                │
│                                                      │
│ ○ Image-Based Cases                                │
│   Cases with integrated medical images             │
│   ECG, X-ray, CT, MRI, histopathology, etc.       │
│   Image interpretation assessment                  │
│                                                      │
│ ● Both Modes (Mixed)  [DEFAULT]                    │
│   Mixture of text-based and image-based cases     │
│   Comprehensive learning experience                │
│                                                      │
│ ─────────────────────────────────────────────────  │
│                                                      │
│ [Generate Clinical Case]  (uses 1 AI quota point) │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### 6.2 Image Mode Specifications

**Text-Based Only**
- Complete clinical case with all sections
- NO medical images (ECG, X-ray, CT, MRI, etc.)
- Investigation results as text/numbers
- Assessment focuses purely on clinical reasoning
- Useful for: Developing diagnostic logic, testing knowledge without visual cues
- Example: "Lab: Troponin 2.4 ng/mL (normal <0.04)" vs. showing ECG

**Image-Based Cases**
- Complete clinical case WITH integrated medical images
- Includes ECG, X-rays, CT/MRI, histopathology, clinical photos
- Students interpret images as part of case progression
- Assessment includes image interpretation skills
- Useful for: Radiology skills, ECG interpretation, visual pattern recognition
- Example: Actual ECG image showing ST elevation vs. text description

**Both Modes (Mixed)**
- DEFAULT selection
- Cases randomly vary between text-based and image-based
- Provides comprehensive learning experience
- Balances clinical reasoning and image interpretation
- Recommended for complete skill development

### 6.3 Configuration State

```javascript
{
  "caseConfig": {
    // Existing settings
    "specialty": "Cardiology",
    "difficulty": "Medium",
    "questionCount": 6,
    
    // NEW: Image mode selection
    "imageMode": "both",  // "text_only", "images_only", "both"
    "imageTypes": ["ECG", "CXR", "CT", "MRI"],  // Specific to case
    "imageResolution": "high"  // For image-based cases
  }
}
```

### 6.4 UI Components to Build

#### Case Generation Modal (Updated)

```
┌─────────────────────────────────────────────────────┐
│ GENERATE CLINICAL CASE                             │
├─────────────────────────────────────────────────────┤
│                                                      │
│ [Specialty Selection]                              │
│ [Difficulty Selection]                             │
│ [Question Count Selection]                         │
│                                                      │
│ ───────────────────────────────────────────────    │
│ IMAGE MODE                                         │
│ ───────────────────────────────────────────────    │
│ ○ Text-Based Only                                  │
│ ○ Image-Based Cases                                │
│ ○ Both Modes (Mixed)  ◉ DEFAULT                   │
│                                                      │
│ [Generate]                                         │
│                                                      │
└─────────────────────────────────────────────────────┘
```

#### Case Display (Text-Based)

```
┌─────────────────────────────────────────────────────┐
│ CLINICAL CASE: Acute MI - Inferior Wall           │
│ [TEXT-BASED MODE]                                 │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Patient Profile: 72M, retired, chest pain         │
│                                                      │
│ Physical Exam:                                      │
│ • BP: 142/88 mmHg                                 │
│ • HR: 98 bpm, regular                             │
│ • RR: 18, O2 sat: 97%                            │
│ • Lungs: Clear                                     │
│ • Heart: Regular, no murmurs                      │
│                                                      │
│ Investigation Results:                             │
│ • ECG: ST elevation in II, III, aVF              │
│ • Troponin: 2.4 ng/mL (N: <0.04)                 │
│ • CXR: No pulmonary edema                         │
│                                                      │
│ Question: Most likely diagnosis?                   │
│ [Options...]                                       │
│                                                      │
└─────────────────────────────────────────────────────┘
```

#### Case Display (Image-Based)

```
┌─────────────────────────────────────────────────────┐
│ CLINICAL CASE: Acute MI - Inferior Wall           │
│ [IMAGE-BASED MODE]                                │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Patient Profile: 72M, retired, chest pain         │
│                                                      │
│ Physical Exam: [Same as text]                     │
│                                                      │
│ Investigation Results:                             │
│                                                      │
│ [12-Lead ECG]  [+] [-] [⬜]                       │
│ ┌─────────────────────────────────────────────┐   │
│ │                                               │   │
│ │      [ECG IMAGE - Zoomable, Full-Screen]    │   │
│ │      Findings: ST elevation II, III, aVF    │   │
│ │                                               │   │
│ └─────────────────────────────────────────────┘   │
│                                                      │
│ Lab: Troponin 2.4 ng/mL, CXR normal               │
│                                                      │
│ Question: Interpret the ECG findings?              │
│ [Options...]                                       │
│                                                      │
└─────────────────────────────────────────────────────┘
```

#### Case Display (Mixed)

```
Similar to above, but alternates between text-based
and image-based cases on successive generation.
Students experience both learning modes.
```

## 6.5 Case Display Screen

```
┌─────────────────────────────────────────────────────┐
│ CLINICAL CASE: Acute MI - Inferior Wall           │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Patient Profile                                      │
│ ├─ Age: 72, Male                                   │
│ ├─ Occupation: Retired accountant                  │
│ └─ Presenting: Chest pain for 2 hours              │
│                                                      │
│ [Stage 1 of 4] Initial Presentation                │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 72-year-old male presents with acute onset      │ │
│ │ substernal chest pain...                        │ │
│ │ Vital Signs: BP 142/88, HR 98, RR 18, Temp...   │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ Question 1 of 2                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ What is your initial differential diagnosis?    │ │
│ │                                                  │ │
│ │ ○ A) Acute myocardial infarction                │ │
│ │ ○ B) Aortic dissection                          │ │
│ │ ○ C) Pulmonary embolism                         │ │
│ │                                                  │ │
│ │ [Submit Answer]                                │ │
│ └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### 6.2 Image Viewer Component

```
┌─────────────────────────────────────────────────────┐
│ [12-Lead ECG - Initial Presentation]              │
├─────────────────────────────────────────────────────┤
│                                                      │
│ [+] [-] [⬜] [↗] [←→]  <Image controls>            │
│                                                      │
│        [ECG Image Display]                          │
│                                                      │
│ Findings:                                            │
│ • ST elevation in II, III, aVF                      │
│ • Reciprocal changes in I, aVL                      │
│ • Diagnosis: Inferior wall STEMI                    │
│                                                      │
│ [Related Questions]                                 │
│ [Full Resolution Download]                         │
└─────────────────────────────────────────────────────┘
```

### 6.3 Educational Review Screen

```
┌─────────────────────────────────────────────────────┐
│ CASE REVIEW: Acute MI - Inferior Wall              │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Your Score: 5/6 (83%)                              │
│                                                      │
│ FINAL DIAGNOSIS                                     │
│ Inferior Wall STEMI (ST Elevation MI) due to       │
│ Right Coronary Artery Occlusion                    │
│                                                      │
│ DIAGNOSTIC CRITERIA                                │
│ ✓ ST elevation ≥1mm in II, III, aVF              │
│ ✓ Positive troponin                               │
│ ✓ Clinical presentation                           │
│                                                      │
│ PATHOPHYSIOLOGY                                     │
│ Thrombotic occlusion of RCA causes acute           │
│ myocardial necrosis in inferior wall...            │
│                                                      │
│ [Your Answers Reviewed]                            │
│ [Question 1: ✓ Correct]                            │
│ [Question 2: ✗ Incorrect - See explanation]       │
│ ...                                                 │
│                                                      │
│ [Clinical Pearls]                                   │
│ [References & Reading]                             │
│ [Print Case]                                        │
└─────────────────────────────────────────────────────┘
```

## 7. Implementation Checklist

### Week 1-2: Framework
- [ ] Create case display component
- [ ] Build stage progression controller
- [ ] Implement sequential reveal logic
- [ ] Create image viewer framework
- [ ] Set up Firestore collections
- [ ] Add case loader and saver

### Week 3-4: Core Engine
- [ ] Build case generation function
- [ ] Implement question generation
- [ ] Create session tracking
- [ ] Build performance analytics
- [ ] Generate educational content

### Week 5-6: Prototype Cases
- [ ] Design 5 cardiology cases
- [ ] Write case content
- [ ] Create ECG/imaging content
- [ ] Medical review process
- [ ] Integration testing

### Week 7: Polish & Launch
- [ ] User testing
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] Documentation
- [ ] Launch to production

## 8. Medical Review Checklist

Before publishing ANY case:

- [ ] Medical accuracy verified
- [ ] Current guidelines (2023-2024)
- [ ] No dangerous recommendations
- [ ] No real patient identifiers
- [ ] Educational disclaimer present
- [ ] Images properly attributed
- [ ] Treatment options evidence-based
- [ ] Complication management accurate
- [ ] Reviewed by qualified physician

## 9. Quality Assurance

### Functional Testing
- [ ] Case loads correctly
- [ ] All stages accessible
- [ ] Can't skip ahead
- [ ] Questions display properly
- [ ] Images load and zoom
- [ ] Answers saved correctly
- [ ] Educational review complete

### Medical Accuracy
- [ ] Diagnosis correct
- [ ] Findings consistent
- [ ] Treatments evidence-based
- [ ] Complications realistic
- [ ] Prognosis accurate

### User Experience
- [ ] Intuitive navigation
- [ ] Clear instructions
- [ ] Responsive design
- [ ] Mobile-friendly
- [ ] Accessible to all users

## 10. Success Criteria

**Phase 8 is complete when:**
- ✅ 5-10 medically reviewed cases deployed
- ✅ Sequential simulation works seamlessly
- ✅ No information leaks between stages
- ✅ Student performance tracking active
- ✅ Educational reviews comprehensive
- ✅ All existing features (Phases 1-7) intact
- ✅ Image viewer functional (placeholder images)
- ✅ Firestore integration stable
- ✅ User testing positive feedback

## 11. Future Enhancements (Phase 9+)

- Advanced performance analytics
- Personalized case recommendations
- Weak topic identification
- Peer comparison (anonymous)
- Case difficulty adjustment
- Timed case modes
- Group case discussions
- Case authoring tools for instructors

---

**Ready to build!** See `CLINICAL_CASE_ENGINE_ARCHITECTURE.md` for technical details.
