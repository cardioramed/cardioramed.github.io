// Specific, manually mapped anatomy-to-condition reading; absence means not yet curated.
(function () {
  const topics = [
    { title: 'Stroke', url: 'https://medlineplus.gov/stroke.html',
      ids: ['FJ1744', 'FJ1745', 'FJ1787', 'FJ1788', 'FJ1833', 'FJ1834',
        'HRAF0134', 'HRAF0135', 'HRAF0136', 'HRAF0137',
        'HRAF0267', 'HRAF0268', 'HRAF0269', 'HRAF0270'] },
    { title: 'Asthma', url: 'https://medlineplus.gov/asthma.html',
      ids: ['FJ2450', 'FJ2539', 'HRAF0776', 'HRAF0778'] },
    { title: 'Peptic ulcer', url: 'https://medlineplus.gov/pepticulcer.html',
      ids: ['FJ2564'] },
    { title: 'Diabetes', url: 'https://medlineplus.gov/diabetes.html',
      ids: ['FJ1895', 'FJ2629', 'HRAF0493', 'HRAF0494', 'HRAF0496', 'HRAF0497'] },
    { title: 'Chronic kidney disease', url: 'https://medlineplus.gov/chronickidneydisease.html',
      ids: ['FJ3145', 'FJ3147', 'HRAF0553', 'HRAF0556'] },
    { title: 'Bladder cancer', url: 'https://medlineplus.gov/bladdercancer.html',
      ids: ['FJ3149', 'HRAF0609', 'HRAF0610', 'HRAF0611', 'HRAF0612'] },
    { title: 'Endometriosis', url: 'https://medlineplus.gov/endometriosis.html',
      ids: ['HRAF0432', 'HRAF0433'] },
    { title: 'Osteoporosis', url: 'https://medlineplus.gov/osteoporosis.html',
      ids: ['FJ3259', 'FJ3365', 'HRAF0911', 'HRAF0937'] },
    { title: 'Eczema', url: 'https://medlineplus.gov/eczema.html',
      ids: ['FJ2810', 'HRAF0003'] },
    { title: 'Cataracts', url: 'https://medlineplus.gov/cataract.html',
      ids: ['FJ1305', 'FJ1356', 'HRAF0033', 'HRAF0058'] },
    { title: 'Lymphoma', url: 'https://medlineplus.gov/lymphoma.html',
      ids: ['FJ2561', 'HRAF0809', 'HRAF0810', 'HRAF0811', 'HRAF0812', 'HRAF0813'] },
    { title: 'Meningitis', url: 'https://medlineplus.gov/meningitis.html',
      ids: ['HRAF0066', 'HRAF0068'] },
    { title: 'Bacterial meningitis', url: 'https://medlineplus.gov/meningitis.html',
      ids: ['HRAF0066', 'HRAF0068'] },
    { title: 'Viral meningitis', url: 'https://medlineplus.gov/meningitis.html',
      ids: ['HRAF0066', 'HRAF0068'] },
    { title: 'Tuberculous meningitis', url: 'https://medlineplus.gov/ency/article/000650.htm',
      ids: ['HRAF0066', 'HRAF0068'] },
    { title: 'Aortic aneurysm', url: 'https://medlineplus.gov/aorticaneurysm.html', ids: ['FJ3411', 'FJ3413', 'FJ1931', 'FJ1932', 'FJ3427'] },
    { title: 'Aortic dissection', url: 'https://medlineplus.gov/aorticdissection.html', ids: ['FJ3411', 'FJ3413', 'FJ1931', 'FJ1932', 'FJ3427'] },
    { title: 'Pancreatitis', url: 'https://medlineplus.gov/pancreatitis.html', ids: ['FJ1895', 'FJ2629', 'HRAF0493', 'HRAF0494'] },
    { title: 'Cirrhosis', url: 'https://medlineplus.gov/cirrhosis.html', ids: ['FJ2816'] },
    { title: 'COPD', url: 'https://www.nhlbi.nih.gov/health/copd', ids: ['FJ2450', 'FJ2539', 'HRAF0776', 'HRAF0778'] },
    { title: 'Colorectal cancer', url: 'https://medlineplus.gov/colorectalcancer.html', ids: ['FJ2566', 'FJ2567', 'FJ2572', 'HRAF0517', 'HRAF0518', 'HRAF0519', 'HRAF0521', 'HRAF0525'] },
    { title: 'Appendicitis', url: 'https://medlineplus.gov/appendicitis.html', ids: ['FJ2565'] },
    { title: 'Retinal detachment', url: 'https://medlineplus.gov/ency/article/001027.htm', ids: ['FJ1316', 'FJ1367', 'HRAF0020', 'HRAF0043'] },
    { title: 'Benign prostatic hyperplasia', url: 'https://medlineplus.gov/benignprostatichyperplasia.html', ids: ['FJ3139'] },
    { title: 'Spinal cord injury', url: 'https://www.ninds.nih.gov/health-information/disorders/spinal-cord-injury', ids: ['HRAF0353', 'HRAF0354', 'HRAF0355', 'HRAF0356', 'HRAF0357', 'HRAF0358', 'HRAF0359', 'HRAF0360', 'HRAF0361', 'HRAF0362', 'HRAF0363', 'HRAF0364', 'HRAF0365', 'HRAF0366', 'HRAF0367', 'HRAF0368', 'HRAF0369', 'HRAF0370', 'HRAF0371', 'HRAF0372', 'HRAF0373', 'HRAF0374', 'HRAF0375', 'HRAF0376', 'HRAF0377', 'HRAF0378', 'HRAF0379', 'HRAF0380', 'HRAF0381'] },
    { title: 'Cryptococcal meningitis (fungal)', url: 'https://medlineplus.gov/ency/article/000642.htm',
      ids: ['HRAF0066', 'HRAF0068'] },
    { title: 'Corneal ulcer', url: 'https://medlineplus.gov/ency/article/001032.htm',
      ids: ['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'] },
    { title: 'Bacterial keratitis', url: 'https://medlineplus.gov/cornealdisorders.html',
      ids: ['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'] },
    { title: 'Herpes simplex keratitis', url: 'https://medlineplus.gov/ency/article/001032.htm',
      ids: ['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'] },
    { title: 'Fungal keratitis', url: 'https://medlineplus.gov/ency/article/001032.htm',
      ids: ['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'] },
    { title: 'Corneal dystrophies', url: 'https://medlineplus.gov/cornealdisorders.html',
      ids: ['FJ1289', 'FJ1340', 'HRAF0041', 'HRAF0050'] }
  ];
  const classification = {
    'Stroke': ['Nervous', 'Brain', 'Neurology'],
    'Asthma': ['Respiratory', 'Bronchi', 'Pulmonology'],
    'Peptic ulcer': ['Digestive', 'Stomach', 'Gastroenterology'],
    'Diabetes': ['Endocrine', 'Pancreas', 'Endocrinology'],
    'Chronic kidney disease': ['Urinary', 'Kidney', 'Nephrology'],
    'Bladder cancer': ['Urinary', 'Bladder', 'Urology'],
    'Endometriosis': ['Reproductive', 'Pelvic organs', 'Gynecology'],
    'Osteoporosis': ['Skeletal', 'Femur', 'Rheumatology'],
    'Eczema': ['Integumentary', 'Skin', 'Dermatology'],
    'Cataracts': ['Special senses', 'Lens', 'Ophthalmology'],
    'Lymphoma': ['Lymphatic', 'Spleen', 'Hematology'],
    'Aortic aneurysm': ['Cardiovascular', 'Aorta', 'Vascular surgery'],
    'Aortic dissection': ['Cardiovascular', 'Aorta', 'Cardiothoracic surgery'],
    'Pancreatitis': ['Digestive', 'Pancreas', 'Gastroenterology'],
    'Cirrhosis': ['Digestive', 'Liver', 'Hepatology'],
    'COPD': ['Respiratory', 'Bronchi', 'Pulmonology'],
    'Colorectal cancer': ['Digestive', 'Colon and rectum', 'Oncology'],
    'Appendicitis': ['Digestive', 'Appendix', 'General surgery'],
    'Retinal detachment': ['Special senses', 'Retina', 'Ophthalmology'],
    'Benign prostatic hyperplasia': ['Urinary', 'Prostate', 'Urology'],
    'Spinal cord injury': ['Nervous', 'Spinal cord', 'Neurology'],
    'Meningitis': ['Nervous', 'Meninges', 'Neurology'],
    'Bacterial meningitis': ['Nervous', 'Meninges', 'Neurology'],
    'Viral meningitis': ['Nervous', 'Meninges', 'Neurology'],
    'Tuberculous meningitis': ['Nervous', 'Meninges', 'Neurology'],
    'Cryptococcal meningitis (fungal)': ['Nervous', 'Meninges', 'Neurology'],
    'Corneal ulcer': ['Special senses', 'Cornea', 'Ophthalmology'],
    'Bacterial keratitis': ['Special senses', 'Cornea', 'Ophthalmology'],
    'Herpes simplex keratitis': ['Special senses', 'Cornea', 'Ophthalmology'],
    'Fungal keratitis': ['Special senses', 'Cornea', 'Ophthalmology'],
    'Corneal dystrophies': ['Special senses', 'Cornea', 'Ophthalmology']
  };
  const profiles = new Set(['Asthma', 'Chronic kidney disease', 'Meningitis', 'Corneal ulcer',
    'Endometriosis', 'Diabetes', 'Osteoporosis', 'Stroke', 'Peptic ulcer', 'Bladder cancer',
    'Eczema', 'Cataracts', 'Lymphoma', 'Aortic aneurysm', 'Aortic dissection',
    'Pancreatitis', 'Cirrhosis', 'COPD', 'Colorectal cancer', 'Appendicitis',
    'Retinal detachment', 'Benign prostatic hyperplasia', 'Spinal cord injury']);
  const reading = {};
  window.atlasDiseaseCatalog = topics.map(({ title, url, ids }) => {
    const [system, organ, specialty] = classification[title];
    const id = `atlas_disease_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    ids.forEach(structureId => {
      if (!reading[structureId]) reading[structureId] = [];
      reading[structureId].push(id);
    });
    return { id, name: title, category: specialty, system, organ, specialty,
      sourceUrl: url, hasAtlasProfile: profiles.has(title), atlasCatalog: true };
  });
  window.atlasReading = reading;
}());
