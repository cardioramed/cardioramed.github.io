/**
 * HumanX Deep Clinical Integration Library
 * Static educational content: no AI/API calls and no runtime service dependency.
 * Structure IDs are validated against structures.json in this repository.
 */
window.HumanXDeepDives = {
  structure_heart: {
    mechanism: "The cardiac cycle couples electrical activation, pressure generation and valve motion. SA-node depolarisation spreads across the atria, pauses physiologically at the AV node, then travels through the His–Purkinje system to synchronise ventricular contraction. Ventricular pressure gradients open and close valves; coronary perfusion, especially to the left ventricle, occurs mainly during diastole.",
    correlations: ["A stiff ventricle can produce elevated filling pressures despite preserved ejection fraction (HFpEF).", "Loss of coordinated activation, as in bundle-branch block or pacing-related dyssynchrony, can reduce mechanical efficiency.", "Pericardial constraint limits diastolic filling; tamponade causes impaired filling and compensatory tachycardia."],
    reasoning: ["Map symptoms to haemodynamics: congestion suggests raised filling pressures; cool extremities and altered mentation suggest impaired forward output.", "Use ECG for rhythm and electrical injury, echocardiography for structure/function, and biomarkers in the appropriate clinical context.", "Interpret ejection fraction as one component of cardiac function, not a complete measure of heart failure."],
    pitfalls: ["A normal ejection fraction does not exclude heart failure.", "A single normal ECG or early biomarker result may not exclude evolving acute coronary syndrome.", "Murmur intensity does not reliably quantify every valve lesion."],
    connections: ["Coronary arteries → myocardial oxygen delivery", "Valves → pressure/volume loading of chambers", "Lungs → pulmonary vascular resistance and right-heart afterload", "Kidneys → sodium balance, preload and neurohormonal activation"]
  },
  structure_lad: {
    mechanism: "The LAD travels in the anterior interventricular groove and gives diagonal and septal perforator branches. Its territory commonly includes the anterior left ventricle and much of the anterior interventricular septum. Ischaemia impairs ATP-dependent ion pumps, disrupts electrical stability and then causes contractile dysfunction and, if prolonged, necrosis.",
    correlations: ["Proximal disease may affect a larger myocardial territory and the His–Purkinje system.", "Regional anterior or septal wall-motion abnormalities support an LAD-territory process.", "Septal injury can contribute to conduction disturbance or mechanical septal complications."],
    reasoning: ["Correlate ECG distribution, serial troponin, echocardiographic wall motion and coronary anatomy.", "Assess haemodynamic status and complications rather than inferring severity from the ECG alone.", "Coronary dominance and branch variation modify the exact territory."],
    pitfalls: ["An ECG territory is a clue, not a perfect one-to-one map of a single artery.", "A normal early echocardiogram does not independently rule out acute coronary occlusion."],
    connections: ["Anterior LV → systemic pump function", "Septum → ventricular conduction and mechanical coupling", "Diagonal branches → anterolateral wall"]
  },
  structure_lcx: {
    mechanism: "The LCX courses in the left atrioventricular groove and gives obtuse marginal branches. It supplies variable portions of the lateral and posterolateral left ventricle and left atrium. In left-dominant circulation it may give rise to the posterior descending artery.",
    correlations: ["Lateral or posterolateral ischaemia can be associated with LCX or obtuse marginal disease.", "A standard 12-lead ECG may under-represent posterior injury; additional leads or imaging may be useful when clinically indicated."],
    reasoning: ["Review I, aVL and lateral precordial leads alongside symptoms and serial testing.", "Establish coronary dominance when interpreting angiography and infarct territory.", "Use echo or cardiac MRI to correlate regional dysfunction with suspected territory."],
    pitfalls: ["The LCX territory varies substantially with dominance and branch anatomy.", "Absence of dramatic ST elevation does not exclude clinically important LCX disease."],
    connections: ["Left atrium → atrial rhythm", "Posterolateral LV → mitral apparatus and pump function", "PDA origin → coronary dominance"]
  },
  structure_rca: {
    mechanism: "The RCA runs in the right atrioventricular groove. Depending on dominance, it supplies the right ventricle, inferior LV, posterior septum and often the SA or AV node. Acute RV ischaemia can reduce pulmonary flow and LV preload.",
    correlations: ["Inferior infarction with hypotension should prompt assessment for RV involvement and conduction disturbance.", "AV-nodal arterial supply is commonly RCA-derived in right-dominant anatomy but is variable."],
    reasoning: ["Combine inferior ECG leads with right-sided leads when RV infarction is suspected.", "Assess jugular venous pressure, lung findings, blood pressure and RV function.", "Interpret bradycardia in context of nodal ischaemia, medications and baseline conduction."],
    pitfalls: ["Not every inferior infarction is caused by RCA occlusion.", "Coronary dominance and nodal supply are not identical in every patient."],
    connections: ["Right ventricle → pulmonary circulation", "AV node → atrioventricular conduction", "Inferior LV → systemic output"]
  },
  structure_vena_cava_superior: {
    mechanism: "The SVC returns venous blood from the head, neck, upper limbs and upper thorax to the right atrium. Obstruction raises upstream venous pressure and can recruit collateral pathways through the azygos and chest-wall veins.",
    correlations: ["Facial/neck swelling, venous distension and upper-limb oedema suggest impaired central venous drainage.", "Central venous catheters and mediastinal masses are important clinical contexts."],
    reasoning: ["Assess airway, neurological symptoms and haemodynamic stability first.", "Contrast-enhanced CT commonly defines the level, cause and collateral pathways; ultrasound is useful for accessible peripheral veins."],
    pitfalls: ["Do not assume every distended neck vein is SVC obstruction; consider right-heart pressure and volume status."],
    connections: ["Azygos system → collateral venous return", "Right atrium → central venous pressure", "Thoracic duct/venous angles → lymph return"]
  },
  structure_vena_cava_inferior: {
    mechanism: "The IVC returns blood from the lower body and receives renal and hepatic venous drainage. Its calibre and flow vary with respiration, right atrial pressure and intravascular volume; a single IVC measurement is not a standalone volume-status test.",
    correlations: ["Thrombosis or compression may cause bilateral leg oedema or venous collateralisation.", "Hepatic venous congestion can occur when right-sided cardiac pressures are elevated."],
    reasoning: ["Use duplex ultrasound for many lower-limb DVT assessments and CT/MR venography for selected central or complex disease.", "Integrate IVC appearance with the clinical examination and echocardiographic findings."],
    pitfalls: ["IVC size alone cannot accurately determine fluid responsiveness.", "Anatomical variants, including duplicated or left-sided IVC, matter for procedures and imaging."],
    connections: ["Hepatic veins → liver congestion", "Renal veins → renal drainage", "Right atrium → systemic venous pressure"]
  },
  structure_aorta: {
    mechanism: "The aorta is an elastic conducting artery. Windkessel recoil during diastole helps maintain forward flow. The wall comprises intima, media and adventitia; medial degeneration and abnormal wall stress contribute to aneurysm and dissection.",
    correlations: ["Aneurysm reflects pathological dilatation and may remain silent until detected by imaging.", "Dissection involves blood entering the wall and creating a false lumen; branch-vessel malperfusion can produce organ-specific symptoms."],
    reasoning: ["Characterise the segment, diameter, growth, symptoms and family/genetic context.", "CT angiography is commonly used for acute aortic syndromes; echocardiography and MRI have selected roles."],
    pitfalls: ["A normal chest radiograph does not exclude acute aortic disease.", "Aortic diameter thresholds depend on segment, body size, cause and guideline context."],
    connections: ["Aortic valve → LV outflow", "Coronary ostia → myocardial perfusion", "Renal/mesenteric branches → end-organ perfusion"]
  },
  structure_pulmonary_artery: {
    mechanism: "The pulmonary artery carries deoxygenated blood from the right ventricle to the lungs. The pulmonary circulation is normally low-pressure and low-resistance; increased resistance raises RV afterload and can lead to RV hypertrophy and failure.",
    correlations: ["Pulmonary embolism can acutely increase RV afterload.", "Chronic pulmonary hypertension can cause RV remodelling and functional tricuspid regurgitation."],
    reasoning: ["Echocardiography estimates probability and RV impact; definitive testing depends on the suspected cause.", "CT pulmonary angiography is commonly used when acute PE imaging is indicated."],
    pitfalls: ["Pulmonary artery enlargement is a clue, not a diagnosis of pulmonary hypertension.", "Oxygen saturation alone does not quantify RV strain."],
    connections: ["Right ventricle → pulmonary artery", "Pulmonary capillaries → gas exchange", "Left atrium → pulmonary venous return"]
  },
  structure_pulmonary_veins: {
    mechanism: "Pulmonary veins return oxygenated blood to the left atrium. Their pressure reflects the interaction of pulmonary vascular flow and left atrial pressure; elevated left-sided filling pressure can transmit backwards into pulmonary veins and capillaries.",
    correlations: ["Left-sided heart failure can cause pulmonary venous congestion and interstitial/alveolar oedema.", "Pulmonary vein anatomy is relevant to atrial fibrillation ablation and anatomical variants."],
    reasoning: ["Correlate dyspnoea and imaging signs of congestion with echocardiographic left atrial and LV assessment.", "CT or MRI can map pulmonary venous anatomy when procedural planning requires it."],
    pitfalls: ["Pulmonary congestion is not synonymous with primary lung infection.", "Pulmonary vein variants can alter procedural anatomy."],
    connections: ["Left atrium → filling", "Lungs → gas exchange", "Mitral valve → left atrial pressure"]
  },
  structure_right_atrium: {
    mechanism: "The right atrium receives systemic venous return and directs blood through the tricuspid valve. It contains the SA node region and receives the coronary sinus. Atrial contraction contributes to RV filling, especially when ventricular compliance is reduced.",
    correlations: ["Right atrial enlargement may accompany pulmonary hypertension, tricuspid disease or chronic volume loading.", "Atrial arrhythmias can impair coordinated filling and increase thromboembolic risk in relevant contexts."],
    reasoning: ["Assess size, pressure estimates, IVC, tricuspid valve and rhythm together.", "ECG P-wave morphology can suggest atrial abnormality but is not a substitute for imaging."],
    pitfalls: ["Right atrial enlargement has multiple causes and is not diagnostic by itself."],
    connections: ["SVC/IVC → systemic venous return", "Tricuspid valve → RV filling", "SA node → rhythm initiation"]
  },
  structure_left_atrium: {
    mechanism: "The left atrium receives pulmonary venous blood and transfers it to the LV through the mitral valve. It acts as reservoir, conduit and booster pump. Chronic pressure or volume loading can cause dilation and electrical remodelling.",
    correlations: ["Mitral disease and LV diastolic dysfunction can elevate LA pressure.", "Atrial fibrillation is associated with atrial remodelling; thrombus risk is particularly relevant in the left atrial appendage."],
    reasoning: ["Interpret LA size with rhythm, mitral valve function and LV filling indices.", "Transoesophageal echocardiography is used in selected settings to assess the appendage and exclude thrombus before procedures."],
    pitfalls: ["LA enlargement is a marker of chronic loading, not a specific diagnosis.", "A normal transthoracic view may not adequately visualise the appendage."],
    connections: ["Pulmonary veins → oxygenated inflow", "Mitral valve → LV filling", "Left atrial appendage → thromboembolism"]
  },
  structure_right_ventricle: {
    mechanism: "The RV is a thin-walled, compliant pump adapted to the low-resistance pulmonary circulation. Its output is sensitive to abrupt increases in pulmonary vascular resistance and to changes in preload and ventricular interdependence.",
    correlations: ["Acute PE or RV infarction can cause RV dilation and impaired output.", "Chronic pulmonary hypertension produces RV hypertrophy, dilation and eventually systemic venous congestion."],
    reasoning: ["Evaluate RV size, systolic function, septal shape, tricuspid regurgitation and estimated pulmonary pressure.", "Interpret TAPSE and other indices in context; no single parameter fully describes RV performance."],
    pitfalls: ["The RV's complex geometry makes single-plane assessment unreliable.", "A normal LV ejection fraction does not establish normal RV function."],
    connections: ["Tricuspid valve → inflow", "Pulmonary valve/artery → outflow", "Interventricular septum → ventricular interdependence"]
  },
  structure_left_ventricle: {
    mechanism: "The LV generates systemic arterial pressure. Its thick myocardium supports high-pressure ejection, while relaxation and compliance determine filling. Increased afterload promotes hypertrophy; chronic pressure or volume overload can progress to remodelling and heart failure.",
    correlations: ["Reduced contractility lowers ejection fraction; impaired relaxation or increased stiffness may raise filling pressure despite preserved EF.", "Regional wall-motion abnormalities suggest ischaemia, infarction or other focal myocardial disease."],
    reasoning: ["Assess EF, chamber dimensions, wall thickness, regional motion, diastolic indices and valve lesions.", "Combine echo with ECG, biomarkers and cardiac MRI when tissue characterisation or scar assessment is needed."],
    pitfalls: ["EF is load-dependent and does not independently describe diastolic function.", "Symptoms and congestion can be disproportionate to EF."],
    connections: ["Aortic valve → systemic ejection", "Mitral valve → LV filling", "Coronary arteries → myocardial supply", "Kidneys → volume and afterload"]
  },
  structure_interventricular_septum: {
    mechanism: "The interventricular septum separates the ventricles and contributes to both ventricular contraction. The membranous and muscular portions differ developmentally and anatomically; the conduction system runs near the membranous septum.",
    correlations: ["A ventricular septal defect creates an abnormal communication and typically produces left-to-right shunting after birth.", "Septal ischaemia can affect conduction and regional mechanics."],
    reasoning: ["Echo with colour Doppler identifies many septal defects and estimates shunt effects.", "Interpret septal motion in relation to RV pressure/volume, conduction delay and postoperative state."],
    pitfalls: ["Paradoxical septal motion is not specific to one disease.", "A small defect may be difficult to characterise on limited imaging."],
    connections: ["AV bundle → ventricular conduction", "LAD septal branches → blood supply", "Both ventricles → shared mechanical function"]
  },
  structure_mitral_valve: {
    mechanism: "The mitral apparatus includes annulus, anterior/posterior leaflets, chordae, papillary muscles and LV geometry. It opens during diastole and coapts during systole. Regurgitation may result from primary leaflet/chordal disease or secondary ventricular/atrial remodelling.",
    correlations: ["Acute severe MR can rapidly raise LA pressure and cause pulmonary oedema.", "Chronic MR can enlarge the LA and LV; mitral stenosis raises LA pressure and can promote AF."],
    reasoning: ["Use echocardiography to define mechanism, severity, chamber response and pulmonary pressure.", "Distinguish primary from secondary MR because treatment pathways differ."],
    pitfalls: ["A murmur can be soft in acute severe MR.", "Severity grading requires an integrated echo assessment, not one Doppler number."],
    connections: ["Left atrium → upstream pressure", "LV → papillary muscle geometry", "Pulmonary veins → congestion"]
  },
  structure_aortic_valve: {
    mechanism: "The aortic valve has three semilunar cusps in the usual anatomy. It opens when LV pressure exceeds aortic pressure and closes when the pressure gradient reverses. Stenosis increases LV pressure load; regurgitation creates LV volume load.",
    correlations: ["Aortic stenosis can cause concentric LV hypertrophy and exertional symptoms.", "Aortic regurgitation causes diastolic backflow and chronic LV dilation; acute severe AR may destabilise rapidly."],
    reasoning: ["Echo integrates valve morphology, velocity, gradients, valve area and LV response.", "Assess flow state and blood pressure when interpreting discordant stenosis measurements."],
    pitfalls: ["A murmur alone cannot grade stenosis.", "Low-flow, low-gradient disease requires careful integrated assessment."],
    connections: ["LV → pressure source", "Aorta → downstream arterial load", "Coronary ostia → nearby valve-root anatomy"]
  },
  structure_tricuspid_valve: {
    mechanism: "The tricuspid valve separates the right atrium and RV. Its annulus, leaflets, chordae and papillary muscles coordinate with RV geometry. Functional regurgitation commonly follows annular dilation and leaflet tethering.",
    correlations: ["TR may result from pulmonary hypertension, RV dilation, left-sided disease or device leads.", "Severe TR can cause systemic venous congestion, hepatic congestion and peripheral oedema."],
    reasoning: ["Echo assesses mechanism, vena contracta and supportive Doppler findings alongside RV and RA size/function.", "Evaluate the cause of RV/annular remodelling rather than treating the valve finding in isolation."],
    pitfalls: ["TR severity can be underestimated with eccentric jets or poor windows.", "Estimated pulmonary pressures may be unreliable in severe TR."],
    connections: ["RA → upstream chamber", "RV → downstream chamber", "IVC/hepatic veins → systemic congestion"]
  },
  structure_pulmonary_valve: {
    mechanism: "The pulmonary valve controls RV outflow into the pulmonary trunk. Stenosis increases RV pressure load; regurgitation creates RV volume load. Congenital abnormalities and post-repair changes are important causes of disease.",
    correlations: ["Pulmonary stenosis may cause RV hypertrophy and an ejection murmur.", "Chronic pulmonary regurgitation can dilate the RV, particularly after congenital heart disease repair."],
    reasoning: ["Echocardiography evaluates valve morphology, Doppler gradients and RV response.", "MRI can quantify pulmonary regurgitation and RV volumes when echo is insufficient."],
    pitfalls: ["Do not interpret a gradient without considering flow and RV function.", "A murmur's intensity is not a reliable standalone severity measure."],
    connections: ["RV → valve inflow pressure", "Pulmonary artery → downstream circulation", "Congenital outflow tract → developmental anatomy"]
  }
};
