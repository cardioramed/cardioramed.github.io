/**
 * HumanX curated cardiovascular clinical teaching cases.
 * Fictional educational vignettes; not patient records or clinical decision support.
 * Each case is linked only to structures for which the teaching point is relevant.
 */
window.HumanXClinicalCases = [
  {
    id:"hx-acs-001", title:"Acute coronary syndrome: recognizing myocardial injury",
    structures:["structure_heart","structure_lad","structure_lcx","structure_rca"],
    level:"Core", focus:"Coronary perfusion · myocardial injury · ECG and troponin",
    vignette:"A 58-year-old man presents with 45 minutes of central chest pressure, diaphoresis and nausea. ECG shows new horizontal ST depression in the lateral leads. High-sensitivity cardiac troponin is above the assay's 99th percentile and rises on repeat testing.",
    question:"Which finding establishes acute myocardial injury, and how is the clinical syndrome classified?",
    answer:"A rise or fall in cardiac troponin with at least one value above the 99th percentile establishes acute myocardial injury. With a compatible ischemic presentation, this supports acute myocardial infarction; ST depression without persistent ST elevation is an NSTE-ACS presentation. Clinical classification and immediate management require the full ECG, serial biomarkers and risk assessment.",
    reasoning:"Troponin indicates myocardial injury, not its cause by itself. Diagnosis of MI also requires evidence of ischemia. ST depression can reflect subendocardial ischemia; it does not identify a single culprit artery reliably.",
    pearl:"Do not equate an elevated troponin alone with type 1 MI. Interpret the pattern and clinical context.",
    references:["Fourth Universal Definition of Myocardial Infarction (2018): https://doi.org/10.1161/CIR.0000000000000617","2023 ESC Guidelines for acute coronary syndromes: https://doi.org/10.1093/eurheartj/ehad191"]
  },
  {
    id:"hx-lad-002", title:"Anterior STEMI: the LAD territory",
    structures:["structure_heart","structure_lad","structure_left_ventricle","structure_interventricular_septum"],
    level:"Core", focus:"Coronary territories · septal and anterior myocardium",
    vignette:"A 62-year-old patient has severe acute chest pain. ECG demonstrates ST-segment elevation in V1–V4. Echocardiography shows a new regional wall-motion abnormality involving the anterior wall and apex.",
    question:"Which coronary artery is the most likely culprit, and which myocardial regions are at risk?",
    answer:"An occlusion in the left anterior descending (LAD) artery is the classic culprit. Depending on the level of occlusion and coronary anatomy, the anterior wall, apex and portions of the interventricular septum may be affected.",
    reasoning:"The LAD typically courses in the anterior interventricular groove and supplies much of the anterior left ventricle, apex and anterior two-thirds of the interventricular septum through septal branches. Coronary dominance and individual branching patterns create variation.",
    pearl:"A proximal LAD lesion can jeopardize a large myocardial territory; ECG localization is suggestive, not a substitute for angiographic assessment.",
    references:["OpenStax Anatomy & Physiology, coronary circulation: https://openstax.org/details/books/anatomy-and-physiology-2e","2023 ESC Guidelines for acute coronary syndromes: https://doi.org/10.1093/eurheartj/ehad191"]
  },
  {
    id:"hx-rca-003", title:"Inferior infarction with bradycardia",
    structures:["structure_rca","structure_right_atrium","structure_right_ventricle","structure_heart"],
    level:"Intermediate", focus:"Coronary dominance · AV nodal blood supply · conduction",
    vignette:"A patient with an inferior STEMI develops sinus bradycardia and intermittent AV block. The ECG shows ST elevation in leads II, III and aVF.",
    question:"Why can an RCA-territory infarction affect AV conduction?",
    answer:"In right-dominant circulation, the RCA commonly gives rise to the posterior descending artery and often supplies the AV nodal branch. Ischemia in this territory can therefore impair AV nodal conduction. The exact supply varies with coronary dominance.",
    reasoning:"The AV node is commonly supplied by an AV nodal branch arising near the crux of the heart, most often from the dominant coronary artery. Inferior infarction can also involve vagal influences and other mechanisms of bradycardia.",
    pearl:"Do not assume every inferior MI is an RCA occlusion; the LCX can be responsible, particularly in left-dominant anatomy.",
    references:["OpenStax Anatomy & Physiology, heart and coronary circulation: https://openstax.org/details/books/anatomy-and-physiology-2e","2023 ESC Guidelines for acute coronary syndromes: https://doi.org/10.1093/eurheartj/ehad191"]
  },
  {
    id:"hx-lv-004", title:"Left ventricular systolic dysfunction",
    structures:["structure_left_ventricle","structure_heart","structure_mitral_valve"],
    level:"Core", focus:"Ventricular remodeling · ejection fraction · congestion",
    vignette:"A 67-year-old patient reports progressive exertional dyspnea, orthopnea and ankle swelling. Echocardiography shows a dilated left ventricle with reduced ejection fraction.",
    question:"Connect the left ventricular abnormality to the patient's pulmonary and peripheral symptoms.",
    answer:"Reduced LV contractile function can raise LV end-diastolic pressure. This pressure is transmitted backward to the left atrium and pulmonary veins, increasing pulmonary capillary hydrostatic pressure and causing congestion. Reduced forward output and neurohormonal sodium and water retention contribute to systemic congestion.",
    reasoning:"Heart failure is a clinical syndrome, not an ejection-fraction value alone. Assessment integrates symptoms, signs, imaging and biomarkers. The case is consistent with HFrEF if LVEF is 40% or less, but the vignette does not provide a numeric EF.",
    pearl:"Pulmonary congestion reflects elevated left-sided filling pressures; peripheral edema can result from systemic venous congestion and renal sodium retention.",
    references:["2022 AHA/ACC/HFSA Heart Failure Guideline: https://doi.org/10.1161/CIR.0000000000001063","2021 ESC Heart Failure Guideline: https://doi.org/10.1093/eurheartj/ehab368"]
  },
  {
    id:"hx-aortic-005", title:"Aortic stenosis: pressure overload",
    structures:["structure_aortic_valve","structure_left_ventricle","structure_aorta","structure_heart"],
    level:"Intermediate", focus:"Valve anatomy · pressure gradients · concentric hypertrophy",
    vignette:"A 74-year-old patient has exertional syncope and dyspnea. Examination reveals a harsh systolic ejection murmur radiating to the carotids. Echocardiography demonstrates a calcified aortic valve with restricted opening.",
    question:"What ventricular adaptation occurs, and which test grades severity?",
    answer:"Chronic pressure overload promotes concentric LV hypertrophy. Transthoracic echocardiography with Doppler is the key test to assess valve anatomy, peak velocity, mean gradient and valve area. Symptoms and hemodynamic severity guide specialist management.",
    reasoning:"A narrowed aortic valve increases LV afterload. Hypertrophy initially helps normalize wall stress but can impair relaxation and increase myocardial oxygen demand. Murmur characteristics alone cannot reliably grade severity.",
    pearl:"Symptomatic severe aortic stenosis warrants prompt specialist evaluation for valve intervention.",
    references:["2020 ACC/AHA Guideline for the Management of Patients With Valvular Heart Disease: https://doi.org/10.1161/CIR.0000000000000923","2021 ESC/EACTS Valvular Heart Disease Guideline: https://doi.org/10.1093/eurheartj/ehab395"]
  },
  {
    id:"hx-mitral-006", title:"Mitral regurgitation and left atrial volume load",
    structures:["structure_mitral_valve","structure_left_atrium","structure_left_ventricle","structure_heart"],
    level:"Intermediate", focus:"Valve competence · regurgitant flow · chamber remodeling",
    vignette:"A patient is found to have a holosystolic murmur at the apex radiating toward the axilla. Echocardiography shows systolic flow from the LV back into the left atrium.",
    question:"Which chambers experience volume loading in chronic primary mitral regurgitation?",
    answer:"The left atrium receives the regurgitant systolic volume, and the left ventricle handles the increased total diastolic filling volume on subsequent cycles. Chronic significant MR can therefore cause dilation of both chambers.",
    reasoning:"The murmur is a classic clue, but echocardiography determines mechanism and severity. Acute severe MR may present very differently and can rapidly cause pulmonary edema because the left atrium has not adapted.",
    pearl:"Differentiate acute from chronic MR: chamber compliance and remodeling change the hemodynamic presentation.",
    references:["2020 ACC/AHA Valvular Heart Disease Guideline: https://doi.org/10.1161/CIR.0000000000000923","2021 ESC/EACTS Valvular Heart Disease Guideline: https://doi.org/10.1093/eurheartj/ehab395"]
  },
  {
    id:"hx-la-007", title:"Atrial fibrillation and thromboembolism",
    structures:["structure_left_atrium","structure_right_atrium","structure_heart"],
    level:"Intermediate", focus:"Atrial anatomy · left atrial appendage · embolic risk",
    vignette:"A 76-year-old patient has an irregularly irregular pulse. ECG confirms atrial fibrillation. The patient asks why this rhythm can increase the risk of ischemic stroke.",
    question:"Where can thrombus form, and what is the mechanism of embolic stroke?",
    answer:"Thrombus commonly forms in the left atrial appendage when atrial mechanical contraction is ineffective and blood flow is sluggish. A thrombus can embolize through the LV and aorta into cerebral arteries. Stroke risk assessment and anticoagulation decisions use validated clinical guidance and individual bleeding-risk evaluation.",
    reasoning:"Atrial fibrillation creates blood stasis, especially in the left atrial appendage, and contributes to a prothrombotic state. Not every patient has the same risk, and antithrombotic decisions should not be made from rhythm alone.",
    pearl:"The left atrial appendage is a key anatomical site in AF-related thrombus formation.",
    references:["2023 ACC/AHA/ACCP/HRS Guideline for Atrial Fibrillation: https://doi.org/10.1161/CIR.0000000000001193"]
  },
  {
    id:"hx-aorta-008", title:"Acute aortic syndrome: recognize the anatomy",
    structures:["structure_aorta","structure_heart"],
    level:"Advanced", focus:"Aortic wall layers · dissection · branch-vessel malperfusion",
    vignette:"A 59-year-old patient develops abrupt severe chest pain radiating to the back. CT angiography demonstrates an intimal flap separating two flow channels in the thoracic aorta.",
    question:"What is the defining pathological event, and why can branch-vessel symptoms vary?",
    answer:"Aortic dissection involves blood entering the aortic wall through an intimal tear or an entry site, creating a false lumen. Extension can compromise branch-vessel origins and cause organ or limb malperfusion; the presentation depends on the segment involved and affected branches.",
    reasoning:"Aortic dissection is an acute aortic syndrome requiring emergency assessment. CT angiography is commonly used in stable patients; imaging choice depends on clinical status and local expertise. This teaching vignette is not a triage tool.",
    pearl:"The Stanford classification is based on ascending aortic involvement: type A involves the ascending aorta; type B does not.",
    references:["2022 ACC/AHA Guideline for the Diagnosis and Management of Aortic Disease: https://doi.org/10.1161/CIR.0000000000001106"]
  }
];
