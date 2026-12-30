/**
 * HumanX advanced structure atlas.
 * Static, authored educational content; no AI/API calls.
 * This complements (does not replace) structures.json and deep-clinical-library.js.
 */
window.HumanXAdvancedAtlas = {
  structure_heart: {
    microanatomy: "Cardiomyocytes are striated, branched cells joined by intercalated discs containing desmosomes, fascia adherens and gap junctions. The myocardium is organised into helically oriented fibres; endocardium lines chambers and epicardium forms the visceral serous pericardium. The fibrous skeleton electrically insulates atria from ventricles except through the AV conduction axis.",
    development: "The heart develops from splanchnic mesoderm in the cardiogenic region. Paired endocardial tubes fuse, loop, and undergo septation and valve formation. Neural crest contributes to outflow-tract septation; endocardial cushions contribute to atrioventricular septa and valves.",
    supply: "Right and left coronary arteries arise from the aortic sinuses. Venous return is mainly via the coronary sinus to the right atrium, with additional anterior cardiac and smallest cardiac veins.",
    innervation: "Sympathetic fibres from upper thoracic segments increase rate, conduction and contractility; vagal parasympathetic input slows SA and AV nodal activity. Intrinsic conduction tissue initiates and distributes each beat.",
    pathology: [
      {name:"Myocardial ischaemia and infarction", mechanism:"Supply-demand mismatch causes reversible dysfunction; sustained severe ischaemia causes myocyte necrosis, inflammation and scar formation.", clues:"Pressure-like chest discomfort or equivalents; ECG changes and a rise/fall in cardiac troponin interpreted in clinical context.", correlate:"Territory, wall-motion abnormality and coronary anatomy should agree where possible."},
      {name:"Myocarditis", mechanism:"Inflammatory myocardial injury may be infectious, immune-mediated or drug-associated, causing oedema, necrosis and sometimes fibrosis.", clues:"Chest pain, arrhythmia or new ventricular dysfunction after a systemic illness; troponin may be elevated.", correlate:"Cardiac MRI tissue characterisation can support diagnosis; biopsy is reserved for selected high-risk situations."},
      {name:"Cardiomyopathy", mechanism:"Structural or functional myocardial disease not solely explained by coronary disease, hypertension, valve disease or congenital disease.", clues:"Heart failure, arrhythmia, syncope or family history of sudden death.", correlate:"Phenotype the chambers and tissue; consider genetic/familial and acquired causes."}
    ],
    examination: "Assess pulse rate/rhythm, blood pressure, perfusion, JVP, precordial impulse, heart sounds, murmurs, lung fields and peripheral oedema. A normal examination does not exclude early disease.",
    imaging: "TTE evaluates chamber size, valves, EF, regional motion and haemodynamics. Cardiac MRI adds tissue characterisation; CT defines coronary/aortic anatomy in selected settings; ECG records electrical activity rather than anatomy.",
    procedures: "Coronary angiography/PCI, electrophysiology studies and ablation, device implantation, valve intervention and cardiac surgery each answer different anatomical or physiological questions.",
    differential: "Chest pain: ACS, pericarditis, aortic syndrome, pulmonary embolism, pneumothorax, oesophageal and musculoskeletal causes. Dyspnoea: cardiac failure, pulmonary disease, anaemia and metabolic causes.",
    check: {q:"Why can heart failure occur with a preserved ejection fraction?", a:"Because EF is a ratio of stroke volume to end-diastolic volume; impaired relaxation or increased stiffness can elevate filling pressures even when the fraction ejected is preserved."}
  },
  structure_lad: {
    microanatomy:"The LAD is an epicardial muscular artery; its septal perforators penetrate the interventricular septum and diagonal branches course over the anterolateral LV.",
    development:"The coronary arterial network develops from proepicardial/epicardial-derived vascular cells and endothelial plexuses that connect to the aortic root; ostial and proximal coronary patterning occurs during cardiac development.",
    supply:"Usually supplies anterior LV, apex and anterior two-thirds of the interventricular septum; exact territory varies with branch pattern and dominance.",
    innervation:"Autonomic fibres travel along the coronary plexuses; coronary tone is strongly regulated by local metabolic, endothelial and myogenic mechanisms.",
    pathology:[
      {name:"LAD atherosclerotic disease",mechanism:"Endothelial dysfunction, lipid retention, inflammation and fibrous-cap change narrow the lumen or trigger thrombosis.",clues:"Anterior/septal ischaemic ECG pattern, biomarker change and regional LV dysfunction may occur.",correlate:"Proximal lesions can jeopardise a large myocardial territory; angiographic anatomy defines lesion location."},
      {name:"Spontaneous coronary artery dissection",mechanism:"Intramural haematoma or intimal disruption compresses the true lumen, causing myocardial ischaemia.",clues:"Acute coronary syndrome presentation, sometimes in patients without typical atherosclerotic risk profile.",correlate:"Angiographic appearance and clinical context guide specialist assessment; avoid assuming all stenoses are atherosclerotic."}
    ],
    examination:"No specific surface examination identifies an LAD lesion; assess ACS symptoms, haemodynamics, ECG and signs of LV failure.",
    imaging:"ECG, serial high-sensitivity troponin, echocardiographic regional wall motion and coronary CT/angiography provide complementary information.",
    procedures:"Coronary angiography and PCI may be used for selected culprit lesions; revascularisation decisions depend on clinical presentation, anatomy and evidence-based pathways.",
    differential:"Anterior ST changes can reflect occlusion, early repolarisation, LVH, bundle branch block, myocarditis or other mimics; interpret the full tracing and clinical state.",
    check:{q:"Why can a proximal LAD lesion be especially consequential?",a:"It may compromise flow to a large portion of the anterior LV and septum, affecting pump function and conduction tissue."}
  },
  structure_lcx: {
    microanatomy:"The LCX is an epicardial coronary artery in the left AV groove; obtuse marginal branches run toward the lateral LV.",
    development:"As with other coronary arteries, the LCX forms from the developing coronary vascular plexus and connects to the aortic root; branching is variable.",
    supply:"Typically supplies lateral and posterolateral LV and parts of LA. In left-dominant circulation it may give rise to the posterior descending artery.",
    innervation:"Autonomic and sensory fibres accompany the coronary vessels; local metabolic control matches flow to myocardial demand.",
    pathology:[
      {name:"LCX occlusion",mechanism:"Atherosclerotic plaque disruption and thrombosis reduce perfusion to lateral/posterolateral myocardium.",clues:"Lateral ECG changes may occur; posterior injury can be subtle on a standard 12-lead tracing.",correlate:"Use clinical context, serial biomarkers, additional ECG leads or imaging when posterior involvement is suspected."},
      {name:"Coronary vasospasm",mechanism:"Transient epicardial coronary smooth-muscle constriction causes dynamic reduction in blood flow.",clues:"Episodes of rest pain with transient ECG changes; angiography may be normal between episodes.",correlate:"Consider vasomotor disorders after excluding more common causes; specialist testing may be needed."}
    ],
    examination:"Examination is directed at acute ischaemia and haemodynamic consequences rather than the artery itself.",
    imaging:"ECG leads I, aVL and V5–V6 may show lateral changes; echo and cardiac MRI can map lateral wall dysfunction or scar.",
    procedures:"Coronary angiography defines LCX and obtuse marginal anatomy; PCI or surgery depends on the overall coronary pattern and patient context.",
    differential:"Lateral ST-T abnormalities can reflect ischaemia, LVH strain, conduction changes, myocarditis or electrolyte disturbance.",
    check:{q:"Why does coronary dominance matter when interpreting LCX disease?",a:"In left dominance, the LCX may supply the PDA territory as well, changing the amount and location of myocardium at risk."}
  },
  structure_rca: {
    microanatomy:"The RCA courses in the right AV groove and gives acute marginal branches; the PDA and posterolateral branches arise according to coronary dominance.",
    development:"The RCA develops from the coronary vascular plexus and establishes its aortic connection during outflow-root remodelling.",
    supply:"Usually supplies RA, much of RV, inferior LV in right dominance, and often SA/AV nodal branches; variation is common.",
    innervation:"Autonomic fibres accompany the vessel; nodal tissue is also modulated by sympathetic and vagal input.",
    pathology:[
      {name:"Inferior myocardial infarction",mechanism:"Acute RCA or sometimes LCX occlusion causes inferior myocardial necrosis.",clues:"Inferior lead changes, nausea or bradycardia may occur; assess for RV involvement.",correlate:"Right-sided ECG leads and RV assessment are important when hypotension or raised JVP accompanies inferior infarction."},
      {name:"Right ventricular infarction",mechanism:"RV ischaemia reduces RV contractility and pulmonary blood flow, lowering LV preload.",clues:"Hypotension, elevated JVP and relatively clear lungs can occur.",correlate:"Interpret preload sensitivity carefully and follow contemporary ACS protocols; avoid simplistic fluid rules without haemodynamic assessment."}
    ],
    examination:"Assess BP, JVP, lung fields, peripheral perfusion, rhythm and signs of AV block; correlate with inferior and right-sided ECG leads.",
    imaging:"ECG including right-sided leads when indicated, serial troponin and echocardiography for RV size/function and regional motion.",
    procedures:"Urgent coronary angiography/revascularisation may be indicated in acute coronary occlusion; temporary pacing is a selected response to clinically significant conduction disturbance.",
    differential:"Inferior ST elevation may be caused by RCA or LCX occlusion; consider pericarditis and other ECG mimics.",
    check:{q:"Why can RV infarction cause hypotension with clear lungs?",a:"Reduced RV output lowers pulmonary blood flow and therefore LV preload, while pulmonary venous congestion may be absent."}
  },
  structure_vena_cava_superior: {
    microanatomy:"A thin-walled, compliant large vein formed by the brachiocephalic veins; valves are generally absent near its atrial entry.",
    development:"The SVC forms mainly from the right common cardinal and right anterior cardinal venous systems; persistence of left-sided channels can produce variants.",
    supply:"Drains head, neck, upper limbs and upper thorax; azygos system enters the SVC and can provide collateral return.",
    innervation:"Autonomic fibres are present in the vessel wall and surrounding plexuses; venous return is primarily governed by pressure gradients, volume and thoracic mechanics.",
    pathology:[
      {name:"Superior vena cava syndrome",mechanism:"Extrinsic compression or intraluminal obstruction raises venous pressure in upper-body drainage.",clues:"Facial/neck swelling, distended chest-wall veins, dyspnoea or head pressure; severity varies.",correlate:"Assess airway and neurological compromise; contrast CT helps identify cause and collateral pathways."},
      {name:"SVC thrombosis",mechanism:"Thrombus forms in association with central venous devices, malignancy, inflammation or hypercoagulability.",clues:"Upper-limb/neck swelling and venous collaterals.",correlate:"Duplex, CT or MR venography is selected according to anatomy and clinical context."}
    ],
    examination:"Inspect face, neck and upper limbs for oedema and venous collaterals; assess respiratory effort and neurological symptoms.",
    imaging:"Contrast-enhanced CT of chest is often useful for level, cause and collaterals; ultrasound evaluates accessible veins.",
    procedures:"Endovascular recanalisation/stenting or device management may be considered by specialist teams for selected obstruction.",
    differential:"Raised JVP from right-heart failure, pericardial disease, volume overload and local venous obstruction can mimic or coexist.",
    check:{q:"Why can chest-wall veins become prominent in SVC obstruction?",a:"Collateral venous channels enlarge to bypass the obstructed central pathway and return blood to the right atrium."}
  },
  structure_vena_cava_inferior: {
    microanatomy:"A large compliant retroperitoneal vein formed by the common iliac veins; it receives lumbar, renal, hepatic and other tributaries.",
    development:"The IVC is assembled from posterior cardinal, subcardinal and supracardinal venous segments; complex remodelling explains duplicated or left-sided variants.",
    supply:"Returns blood from lower limbs, pelvis, kidneys and liver to the right atrium; hepatic veins enter near the diaphragm.",
    innervation:"Autonomic fibres are present, but IVC flow and calibre depend strongly on venous return, respiration, right atrial pressure and abdominal pressure.",
    pathology:[
      {name:"IVC thrombosis",mechanism:"Thrombus obstructs central venous return and may extend from lower-limb DVT or arise locally.",clues:"Bilateral leg oedema, abdominal/back discomfort or collateral veins; presentation depends on extent.",correlate:"Ultrasound may not visualise the entire IVC; CT/MR venography can define central extension."},
      {name:"IVC compression",mechanism:"Mass effect, pregnancy-related compression or retroperitoneal pathology impairs venous return.",clues:"Lower-body venous congestion or positional symptoms.",correlate:"Interpret imaging with anatomy and haemodynamics; variants matter for filters and catheter procedures."}
    ],
    examination:"Assess bilateral leg oedema, abdominal wall collaterals, JVP and signs of hepatic congestion; findings are not specific.",
    imaging:"Duplex ultrasound for lower-extremity thrombosis; CT/MR venography for central obstruction and anatomical variants.",
    procedures:"IVC filters and venous interventions have selected indications and important risks; decisions require current specialist guidance.",
    differential:"Bilateral oedema can arise from heart, renal or hepatic disease, medications, lymphatic disease or venous obstruction.",
    check:{q:"Why is IVC diameter alone an imperfect measure of volume status?",a:"It changes with respiration, right atrial pressure, ventilation, abdominal pressure and individual anatomy; it must be interpreted with other findings."}
  },
  structure_aorta: {
    microanatomy:"The wall has intima, elastic-rich media and adventitia containing vasa vasorum and nerves. Elastic lamellae permit systolic expansion and diastolic recoil.",
    development:"The aortic arch and descending aorta derive from the aortic sac, pharyngeal arch arteries and paired dorsal aortae; remodelling creates common arch variants.",
    supply:"Receives blood from the LV through the aortic valve and distributes it via coronary, arch, visceral, renal, spinal and iliac branches.",
    innervation:"Aortic baroreceptors in the arch signal through the vagus (CN X); sympathetic vasomotor fibres regulate vascular tone. Aortic wall pain fibres contribute to pain in acute syndromes.",
    pathology:[
      {name:"Aortic aneurysm",mechanism:"Progressive wall degeneration and remodelling cause pathological dilatation; risk depends on segment, size, growth and cause.",clues:"Often asymptomatic; may be found incidentally or present with compressive symptoms or rupture.",correlate:"Serial imaging and thresholds are segment- and patient-specific; family history and genetic syndromes matter."},
      {name:"Aortic dissection",mechanism:"An intimal tear or intramural haemorrhage allows blood to separate medial layers, creating a false lumen.",clues:"Abrupt severe chest/back pain, pulse/BP asymmetry, neurological or organ malperfusion signs; presentations vary.",correlate:"Acute suspected disease is an emergency; CT angiography is commonly used in stable patients, with echo/MRI in selected settings."},
      {name:"Atherosclerosis",mechanism:"Lipid accumulation and chronic inflammation produce intimal plaques, stenosis, ulceration or embolisation.",clues:"Often coexists with disease in coronary, carotid and peripheral arterial beds.",correlate:"Assess global vascular risk and affected branch territories."}
    ],
    examination:"Compare pulses and limb perfusion, measure BP appropriately, listen for murmurs and assess neurological and abdominal findings when acute aortic disease is suspected.",
    imaging:"CTA maps acute aortic syndromes and branch-vessel involvement; TTE/TEE assess root, valve and proximal aorta; MRI is useful for selected surveillance.",
    procedures:"Open or endovascular repair depends on segment, anatomy, acuity, connective-tissue context and specialist assessment.",
    differential:"Acute chest/back pain includes ACS, pulmonary embolism, pneumothorax, pericardial disease and oesophageal causes; do not rely on a normal chest radiograph to exclude dissection.",
    check:{q:"What determines whether an aortic aneurysm needs intervention?",a:"Not diameter alone: segment, measured size, growth rate, symptoms, underlying cause, body size, family/genetic history and operative risk all matter."}
  },
  structure_pulmonary_artery: {
    microanatomy:"The pulmonary trunk divides into right and left pulmonary arteries. Their walls are thinner and more compliant than systemic arteries, reflecting the low-pressure pulmonary circuit.",
    development:"The outflow tract is divided into aortic and pulmonary channels through conotruncal septation, involving cardiac neural crest and endocardial cushion contributions.",
    supply:"Carries deoxygenated blood from RV to pulmonary arteries and capillary beds; bronchial arteries separately supply supporting lung tissues.",
    innervation:"Autonomic fibres influence pulmonary vascular tone, but oxygen tension and local mediators are major regulators of regional pulmonary vascular resistance.",
    pathology:[
      {name:"Pulmonary embolism",mechanism:"Embolic obstruction increases pulmonary vascular resistance and may cause acute RV pressure overload.",clues:"Acute dyspnoea, pleuritic pain, syncope or hypoxaemia; symptoms are nonspecific.",correlate:"Pretest probability guides D-dimer and imaging strategy; CTPA is commonly used when imaging is indicated."},
      {name:"Pulmonary arterial hypertension",mechanism:"Pulmonary arteriolar remodelling and vasoconstriction increase resistance, progressively loading the RV.",clues:"Exertional dyspnoea, fatigue, syncope or signs of right-heart failure.",correlate:"Echo estimates probability; right-heart catheterisation confirms haemodynamics and classification."}
    ],
    examination:"Assess oxygenation, respiratory effort, loud P2, RV heave, JVP and peripheral oedema; no single sign is diagnostic.",
    imaging:"CTPA evaluates acute emboli; echo assesses RV consequences; V/Q scanning is important in evaluation for chronic thromboembolic disease.",
    procedures:"Right-heart catheterisation measures pulmonary haemodynamics; selected patients may undergo catheter-based or surgical intervention in specialist centres.",
    differential:"Dyspnoea and pulmonary artery enlargement can reflect left-heart disease, lung disease, chronic thromboembolism or high-flow states.",
    check:{q:"Why does pulmonary hypertension eventually affect the RV?",a:"Chronically increased pulmonary vascular resistance raises RV afterload, leading to hypertrophy, dilation and potentially right-sided failure."}
  },
  structure_pulmonary_veins: {
    microanatomy:"Usually four pulmonary veins enter the LA; their walls have thin smooth-muscle sleeves extending proximally from the atrium, relevant to atrial arrhythmogenesis.",
    development:"Pulmonary venous connection develops from a common pulmonary vein that is incorporated into the posterior LA; abnormal incorporation can produce anomalous pulmonary venous return.",
    supply:"Return oxygenated blood from lung capillary beds to the LA; anatomical number and drainage patterns vary.",
    innervation:"Autonomic plexuses surround pulmonary venous-atrial junctions; myocardial sleeves can generate ectopic electrical activity.",
    pathology:[
      {name:"Pulmonary venous hypertension",mechanism:"Elevated LA pressure is transmitted backwards into pulmonary veins and capillaries, promoting interstitial/alveolar oedema.",clues:"Orthopnoea, crackles and radiographic vascular congestion in appropriate context.",correlate:"Evaluate mitral valve and LV filling pressure; distinguish hydrostatic oedema from primary lung pathology."},
      {name:"Pulmonary vein stenosis",mechanism:"Narrowing after ablation or due to congenital/acquired disease impairs venous drainage.",clues:"Dyspnoea, cough, haemoptysis or recurrent focal pulmonary findings after relevant procedures.",correlate:"CT/MR venography can define stenosis and affected lobes."}
    ],
    examination:"Examine for pulmonary congestion and oxygenation abnormalities; findings overlap with many lung and cardiac disorders.",
    imaging:"CT/MR maps venous anatomy and stenosis; TTE assesses LA/LV and mitral physiology; pulmonary oedema patterns are assessed on chest imaging.",
    procedures:"Pulmonary vein isolation is used in selected AF ablation; venous stenosis may require specialist catheter intervention.",
    differential:"Pulmonary oedema versus pneumonia, interstitial lung disease and pulmonary haemorrhage; integrate clinical course and imaging.",
    check:{q:"How can LV diastolic dysfunction cause pulmonary congestion?",a:"Raised LV filling pressure elevates LA pressure, which transmits backwards to pulmonary veins and capillaries."}
  },
  structure_right_atrium: {
    microanatomy:"The RA includes smooth sinus venarum and a trabeculated anterior portion with pectinate muscles; the crista terminalis separates these regions. The fossa ovalis marks the fetal septal remnant.",
    development:"The smooth posterior RA is incorporated from the right horn of the sinus venosus; the trabeculated component derives from the primitive atrium.",
    supply:"Venous inflow from SVC, IVC and coronary sinus; arterial supply mainly from RCA branches, with variation.",
    innervation:"SA node and atrial myocardium receive sympathetic and vagal input; autonomic balance modulates rate and conduction.",
    pathology:[
      {name:"Atrial fibrillation",mechanism:"Disorganised atrial activation, often initiated near pulmonary venous sleeves, produces ineffective atrial contraction and irregular ventricular response.",clues:"Irregularly irregular pulse and absent consistent P waves; symptoms range from none to haemodynamic compromise.",correlate:"Stroke prevention depends on validated risk assessment and patient context, not rhythm appearance alone."},
      {name:"Right atrial enlargement",mechanism:"Chronic pressure or volume loading from pulmonary hypertension, tricuspid disease or congenital shunts remodels the chamber.",clues:"May be asymptomatic or accompany JVP elevation and right-heart signs.",correlate:"Echo assesses RA size, RV, tricuspid valve and estimated pulmonary pressures."}
    ],
    examination:"Inspect JVP waveform, assess rhythm and tricuspid murmurs; prominent a waves, cannon a waves or v waves have distinct physiological contexts.",
    imaging:"TTE assesses RA size and pressure surrogates; ECG can suggest but not confirm chamber enlargement.",
    procedures:"Transseptal access, central venous catheterisation and electrophysiology procedures depend on RA landmarks and variant anatomy.",
    differential:"JVP elevation may reflect volume overload, RV failure, tamponade, constriction or severe TR.",
    check:{q:"What is the functional role of the right atrial appendage?",a:"It is a trabeculated extension of the atrium that contributes to atrial reservoir capacity; it is not the usual site of AF-related thrombus formation (that is the left appendage)."}
  },
  structure_left_atrium: {
    microanatomy:"The LA has a relatively smooth main chamber receiving pulmonary veins and a trabeculated appendage containing pectinate muscles. Pulmonary venous myocardial sleeves are electrically active.",
    development:"The smooth LA wall is formed substantially by incorporation of the common pulmonary vein; the primitive atrium contributes to the trabeculated appendage.",
    supply:"Receives four typical pulmonary veins; arterial supply from circumflex and RCA branches varies.",
    innervation:"Autonomic ganglionated plexi cluster around pulmonary vein-atrial junctions and modulate atrial electrophysiology.",
    pathology:[
      {name:"Atrial fibrillation and atrial remodelling",mechanism:"Pressure/volume stress, fibrosis and electrical remodelling sustain re-entry and disorganised atrial activation.",clues:"Irregular rhythm, palpitations, fatigue or embolic presentation.",correlate:"LA size is a marker of chronic loading but does not alone diagnose AF or determine anticoagulation."},
      {name:"Left atrial appendage thrombus",mechanism:"Stasis within the appendage during AF and other low-flow states promotes thrombus formation.",clues:"Often silent; may be detected before cardioversion or ablation or after embolic events.",correlate:"TEE is a key modality for appendage thrombus assessment in selected settings."}
    ],
    examination:"Assess rhythm, mitral murmurs and signs of pulmonary venous congestion; LA itself is not directly palpable.",
    imaging:"TTE measures LA volume and mitral/LV physiology; TEE visualises appendage thrombus; CT can map anatomy for selected procedures.",
    procedures:"Transseptal puncture, AF ablation and appendage occlusion rely on detailed LA and septal anatomy.",
    differential:"LA enlargement can reflect mitral valve disease, LV diastolic dysfunction, AF, high-output states or athletic remodelling.",
    check:{q:"Why is the left atrial appendage clinically important in AF?",a:"Atrial mechanical dysfunction and appendage anatomy create a low-flow region where thrombus can form and embolise."}
  },
  structure_right_ventricle: {
    microanatomy:"The RV has a thin crescentic free wall, coarse trabeculations, moderator band and distinct inflow/outflow regions. Its geometry is complex and contraction includes longitudinal shortening and inward free-wall motion.",
    development:"The RV derives predominantly from the second heart field and primitive ventricular/outflow contributions; conotruncal development shapes its outlet.",
    supply:"Usually supplied by RCA acute marginal branches; septal contributions vary with coronary dominance.",
    innervation:"Sympathetic and vagal fibres modulate rate and contractility; ventricular autonomic effects differ from nodal effects.",
    pathology:[
      {name:"Right ventricular failure",mechanism:"RV pressure or volume overload, ischaemia or intrinsic myocardial disease impairs forward flow and raises systemic venous pressure.",clues:"JVP elevation, hepatomegaly, peripheral oedema, ascites and fatigue.",correlate:"Search for pulmonary vascular, left-heart, valvular and congenital causes."},
      {name:"Arrhythmogenic right ventricular cardiomyopathy",mechanism:"Desmosomal/intercalated-disc abnormalities promote fibrofatty myocardial replacement and ventricular arrhythmias.",clues:"Palpitations, syncope, ventricular arrhythmia or family history.",correlate:"Diagnosis requires integrated ECG, imaging, arrhythmia, family/genetic criteria; avoid relying on one finding."}
    ],
    examination:"Assess JVP, parasternal heave, loud P2, TR murmur, hepatomegaly and oedema.",
    imaging:"Echo evaluates RV size/function, TAPSE, fractional area change and septal shape; CMR provides RV volumes and tissue assessment.",
    procedures:"Right-heart catheterisation quantifies pressures and output; selected patients require electrophysiology assessment or mechanical support.",
    differential:"RV dilation can occur with PE, pulmonary hypertension, congenital shunt, volume overload or athletic adaptation.",
    check:{q:"Why can acute pulmonary embolism cause RV dilation?",a:"Sudden elevation in pulmonary vascular resistance acutely increases RV afterload beyond its usual low-pressure adaptation."}
  },
  structure_left_ventricle: {
    microanatomy:"The LV myocardium is thick and arranged in oblique/helical fibre layers; papillary muscles anchor mitral chordae. Subendocardium is particularly vulnerable to reduced perfusion because of wall stress and systolic compression.",
    development:"The LV forms mainly from the primitive ventricular component; septation and AV canal alignment establish its inflow and outflow connections.",
    supply:"LAD supplies anterior wall and septum; LCX supplies lateral/posterolateral regions; RCA/PDA contribution depends on dominance. Venous drainage enters coronary sinus.",
    innervation:"Sympathetic fibres increase inotropy and lusitropy; parasympathetic influence is less prominent in ventricular myocardium.",
    pathology:[
      {name:"HFrEF",mechanism:"Reduced myocardial contractility lowers stroke volume and activates SNS/RAAS pathways, promoting vasoconstriction, sodium retention and remodelling.",clues:"Dyspnoea, fatigue, congestion and reduced LVEF.",correlate:"Determine cause (ischaemic, genetic, inflammatory, toxic, tachycardia-mediated or other) and assess comorbidities."},
      {name:"HFpEF",mechanism:"Impaired relaxation, increased passive stiffness, microvascular inflammation and systemic comorbidities raise filling pressures despite preserved EF.",clues:"Heart failure syndrome with preserved EF and evidence of elevated filling pressures.",correlate:"EF alone cannot confirm or exclude HF; integrate symptoms, natriuretic peptides and structural/diastolic evidence."},
      {name:"LV hypertrophy",mechanism:"Chronic pressure load (e.g. hypertension or aortic stenosis) increases wall thickness; sarcomere disease can cause primary hypertrophy.",clues:"ECG voltage or echo wall thickening; may be asymptomatic.",correlate:"Differentiate pressure-related remodelling, hypertrophic cardiomyopathy and infiltrative disease."}
    ],
    examination:"Assess apex beat, S3/S4, crackles, displaced impulse, murmurs and perfusion; findings depend on loading and chronicity.",
    imaging:"TTE is first-line for EF, volumes, wall thickness, valves and diastolic indices; CMR characterises scar, oedema and infiltration.",
    procedures:"Coronary revascularisation, valve intervention, ICD/CRT and advanced heart-failure therapies are selected by cause, phenotype and guideline criteria.",
    differential:"Reduced EF may reflect ischaemia, myocarditis, toxins, tachycardia, genetic disease or loading conditions; preserved EF does not rule out HF.",
    check:{q:"Why is EF an incomplete measure of LV performance?",a:"It is load-dependent and does not fully represent stroke volume, diastolic function, longitudinal strain, filling pressures or right-heart interaction."}
  },
  structure_interventricular_septum: {
    microanatomy:"The septum contains thick muscular myocardium and a small membranous portion near the aortic and tricuspid valve annuli. The AV bundle penetrates the fibrous skeleton near the membranous septum.",
    development:"Muscular septum grows upward from the ventricular floor; membranous closure involves endocardial cushions, conotruncal ridges and muscular septum fusion.",
    supply:"LAD septal perforators supply much of the anterior two-thirds; posterior septal supply commonly comes from PDA, depending on dominance.",
    innervation:"The His bundle and bundle branches traverse the septal region; autonomic input modulates conduction and myocardial function.",
    pathology:[
      {name:"Ventricular septal defect",mechanism:"Incomplete septal formation creates a communication; postnatal pressure differences usually drive left-to-right shunting.",clues:"Murmur, pulmonary overcirculation or heart failure depending on defect size.",correlate:"Echo with Doppler defines location, shunt and chamber effects."},
      {name:"Post-infarction septal rupture",mechanism:"Necrotic septal tissue loses structural integrity and ruptures after myocardial infarction.",clues:"New harsh murmur, acute heart failure or shock after MI.",correlate:"A mechanical emergency; urgent echo and specialist management are essential."}
    ],
    examination:"Listen for holosystolic murmur; assess signs of shunt, pulmonary overcirculation and heart failure.",
    imaging:"TTE with colour Doppler localises defects and quantifies haemodynamic effects; CMR may quantify shunt when needed.",
    procedures:"Device closure or surgical repair is selected according to defect anatomy, size, symptoms and haemodynamic impact.",
    differential:"A new post-MI murmur also raises concern for papillary muscle rupture and acute MR; echo differentiates mechanical complications.",
    check:{q:"Why can a septal infarct cause conduction abnormalities?",a:"The bundle branches and proximal conduction system lie within or adjacent to the interventricular septum and may be ischaemic."}
  },
  structure_mitral_valve: {
    microanatomy:"The mitral valve is a functional unit: saddle-shaped annulus, anterior/posterior leaflets, chordae tendineae, papillary muscles and LV wall. Normal competence depends on coordinated geometry.",
    development:"Leaflets and chordae develop through endocardial cushion remodelling and extracellular matrix transformation; papillary muscles arise from ventricular myocardium.",
    supply:"Leaflets are relatively avascular; papillary muscles receive coronary supply from LAD and/or PDA territories depending on muscle and dominance.",
    innervation:"Valve tissue is not autonomically innervated like myocardium; annular and papillary muscle function is influenced by myocardial activation and autonomic haemodynamics.",
    pathology:[
      {name:"Mitral regurgitation",mechanism:"Failure of leaflet coaptation from prolapse, flail, rheumatic restriction, endocarditis or ventricular/atrial remodelling causes systolic backflow to LA.",clues:"Holosystolic murmur, dyspnoea, LA/LV enlargement in chronic disease; acute severe MR can be subtle on auscultation.",correlate:"Define primary versus secondary mechanism and integrate Doppler, chamber response and symptoms."},
      {name:"Mitral stenosis",mechanism:"Usually rheumatic commissural fusion and leaflet thickening restrict diastolic LA-to-LV flow.",clues:"Opening snap/diastolic rumble, dyspnoea, LA enlargement and AF.",correlate:"Echo assesses valve area, gradient, morphology and pulmonary pressure."},
      {name:"Mitral valve prolapse",mechanism:"One or both leaflets displace into LA during systole due to redundant tissue or chordal abnormalities.",clues:"Often incidental; may cause MR, palpitations or atypical symptoms.",correlate:"Echo defines leaflet displacement and regurgitation severity."}
    ],
    examination:"Apex auscultation in left lateral position may accentuate mitral findings; manoeuvres alter murmurs through preload/afterload effects.",
    imaging:"TTE is first-line; TEE and 3D echo clarify mechanism and procedural anatomy; CMR can quantify regurgitant volume when measurements conflict.",
    procedures:"Repair is preferred in suitable degenerative MR; replacement, commissurotomy or transcatheter edge-to-edge repair apply to selected anatomies and risk profiles.",
    differential:"Apical systolic murmur includes MR, VSD and TR (location/radiation and manoeuvres help); diastolic apical rumble includes MS and flow murmurs.",
    check:{q:"Why can acute severe MR cause pulmonary oedema with a normal-sized LA?",a:"The non-compliant, unadapted LA cannot accommodate sudden regurgitant volume, so pressure rises sharply and transmits to pulmonary veins."}
  },
  structure_aortic_valve: {
    microanatomy:"Usually three semilunar cusps (right coronary, left coronary and non-coronary) attach to the aortic root; sinuses of Valsalva support coronary ostia and valve closure dynamics.",
    development:"Semilunar valves arise from endocardial cushions and outflow tract swellings that remodel into thin, layered leaflets.",
    supply:"Leaflets are largely avascular; aortic root and nearby myocardium receive blood from coronary ostia immediately above the valve.",
    innervation:"Valve leaflets have sensory and autonomic-associated nerve fibres in surrounding root structures; function is primarily pressure-gradient driven.",
    pathology:[
      {name:"Aortic stenosis",mechanism:"Calcific degeneration or congenital bicuspid morphology causes progressive leaflet stiffening and LV pressure overload.",clues:"Ejection systolic murmur radiating to carotids, delayed carotid upstroke in advanced disease, exertional symptoms.",correlate:"Echo integrates peak velocity, mean gradient, valve area, flow state and LV response."},
      {name:"Aortic regurgitation",mechanism:"Leaflet disease or aortic root dilation prevents diastolic coaptation, causing LV volume overload.",clues:"Wide pulse pressure and diastolic decrescendo murmur in chronic disease; acute disease may cause shock.",correlate:"Assess root dimensions, LV volumes and regurgitant severity; acute AR is a distinct emergency."},
      {name:"Bicuspid aortic valve",mechanism:"Congenital two-cusp morphology predisposes to stenosis, regurgitation and aortopathy.",clues:"May be incidental or present with murmur and associated aortic dilation.",correlate:"Image the entire thoracic aorta and consider family screening where appropriate."}
    ],
    examination:"Auscultate right upper sternal border and carotids; assess pulse contour and signs of LV volume/pressure load.",
    imaging:"TTE Doppler is central; CT assesses calcium and aortic root; CMR quantifies regurgitation and ventricular volumes in selected cases.",
    procedures:"Surgical or transcatheter valve replacement depends on age, anatomy, risk and aortic pathology; balloon valvotomy has selected roles.",
    differential:"Systolic ejection murmur includes aortic stenosis, sclerosis, flow murmur and HCM; dynamic manoeuvres and echo distinguish causes.",
    check:{q:"Why can severe aortic stenosis cause concentric LV hypertrophy?",a:"The LV must generate higher systolic pressure to eject across the narrowed valve, producing chronic pressure overload."}
  },
  structure_tricuspid_valve: {
    microanatomy:"Usually has anterior, posterior and septal leaflets; annulus, chordae and papillary muscles coordinate with RV geometry. Septal leaflet lies close to the conduction system.",
    development:"Develops through endocardial cushion and ventricular remodelling; abnormal displacement of septal/posterior leaflets occurs in Ebstein anomaly.",
    supply:"Leaflets are largely avascular; papillary muscles receive branches mainly from RCA and sometimes other coronary territories.",
    innervation:"Valve tissue has limited direct autonomic control; function is coupled to RV contraction, annular size and loading.",
    pathology:[
      {name:"Tricuspid regurgitation",mechanism:"Primary leaflet injury or secondary annular dilation/leaflet tethering allows systolic RV-to-RA backflow.",clues:"Holosystolic murmur increasing with inspiration, JVP v waves, hepatic congestion and oedema.",correlate:"Assess RV, RA, pulmonary pressure, left-heart disease and device leads."},
      {name:"Tricuspid stenosis",mechanism:"Usually rheumatic leaflet thickening and commissural fusion obstruct RA-to-RV filling.",clues:"Diastolic rumble at lower left sternal border, systemic venous congestion and prominent a waves.",correlate:"Echo defines gradient and associated left-sided valve disease."}
    ],
    examination:"Auscultate lower left sternal border; inspiration usually increases right-sided murmurs. Inspect JVP and hepatic/pedal oedema.",
    imaging:"TTE assesses valve morphology, regurgitation, annulus, RV and RA; 3D echo/TEE may clarify complex anatomy.",
    procedures:"Repair, replacement or transcatheter intervention is considered in selected symptomatic severe disease after evaluating RV function and pulmonary pressures.",
    differential:"Right-sided systolic murmur includes TR, VSD and pulmonary flow lesions; respiratory variation and echo aid distinction.",
    check:{q:"Why does TR often worsen with inspiration?",a:"Inspiration increases systemic venous return to the right heart, often augmenting right-sided flow and murmur intensity."}
  },
  structure_pulmonary_valve: {
    microanatomy:"Usually three thin semilunar cusps at the RV outflow tract; the pulmonary root is anatomically distinct from the aortic root and has no coronary ostia.",
    development:"Forms from conotruncal outflow cushions during septation and remodelling of the truncus arteriosus.",
    supply:"Valve leaflets are largely avascular; RV outflow myocardium receives coronary branches, often from RCA and LAD-related territories.",
    innervation:"Autonomic fibres modulate RV outflow myocardium and pulmonary vascular tone; leaflet opening/closure is pressure-driven.",
    pathology:[
      {name:"Pulmonary stenosis",mechanism:"Congenital commissural fusion or dysplastic leaflets obstruct RV outflow, causing pressure overload.",clues:"Systolic ejection murmur at upper left sternal border and RV hypertrophy in significant disease.",correlate:"Echo Doppler measures gradients and RV response."},
      {name:"Pulmonary regurgitation",mechanism:"Leaflet malcoaptation, often after congenital repair or pulmonary hypertension, causes diastolic RV volume overload.",clues:"May be asymptomatic initially; chronic disease can dilate RV and reduce exercise capacity.",correlate:"CMR is useful for quantifying regurgitant fraction and RV volumes."}
    ],
    examination:"Auscultate upper left sternal border; assess RV heave, P2 and signs of right-sided failure.",
    imaging:"TTE Doppler evaluates morphology and gradients; CMR quantifies RV volumes and pulmonary regurgitation when echo is limited.",
    procedures:"Balloon valvuloplasty is used for selected valvar stenosis; pulmonary valve replacement may be considered for severe regurgitation with RV consequences.",
    differential:"Pulmonary flow murmur, ASD-related flow, pulmonary stenosis and other RV outflow lesions can sound similar.",
    check:{q:"Why can chronic pulmonary regurgitation enlarge the RV?",a:"Diastolic backflow adds volume to the RV each cycle, producing chronic volume loading and remodelling."}
  }
};
