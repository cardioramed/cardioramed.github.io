/**
 * InfoPanel - Displays detailed anatomy and disease information
 */

class InfoPanel {
  constructor(panelSelector) {
    this.panel = document.querySelector(panelSelector);
    if (!this.panel) throw new Error('Panel not found: ' + panelSelector);

    this.currentStructure = null;
    this.currentDisease = null;
  }

  /**
   * Display structure information
   */
  displayStructure(structureId) {
    this.viewVersion = (this.viewVersion || 0) + 1;
    const structure = window.anatomyData.getStructure(structureId);
    if (!structure) {
      console.warn('Structure not found:', structureId);
      return;
    }

    this.currentStructure = structure;
    this.currentDisease = null;

    const html = `
      <div class="info-panel-structure">
        <div class="panel-header">
          <h2 class="panel-title">${this._escape(structure.name)}</h2>
          <button class="btn-close" type="button" aria-label="Close anatomy information" title="Close" onclick="infoPanel.close()">✕</button>
        </div>

        <div class="panel-content">
          <section class="panel-section clinical-reference-note" role="note">
            <p><strong>Reference anatomy:</strong> This 3D model shows selected normal anatomical structures. It does not depict an individual patient, diagnose disease, or show pathological changes unless explicitly stated. Coverage and anatomical variants are limited; use the cited references and current clinical guidance.</p>
          </section>
          ${this._buildLearningHub(structure)}
          ${this._buildClinicalCases(structure)}
          ${this._buildDeepDive(structure)}
          ${this._buildAdvancedAtlas(structure)}
          <!-- Anatomical Information -->
          <section class="panel-section" id="humanx-anatomy">
            <h3 class="section-title">Anatomical Information</h3>
            ${structure.provenance ? `<p>${this._escape(structure.provenance)}</p>` : ''}
            ${structure.definition ? `<div class="info-item"><strong>Definition:</strong> <p>${this._escape(structure.definition)}</p></div>` : ''}
            ${structure.location ? `<div class="info-item"><strong>Location:</strong> <p>${this._escape(structure.location)}</p></div>` : ''}
            ${structure.relations ? `<div class="info-item"><strong>Anatomical Relations:</strong> <p>${this._escape(structure.relations)}</p></div>` : ''}
          </section>

          <!-- Structure & Histology -->
          ${structure.histology ? `
          <section class="panel-section" id="humanx-histology">
            <h3 class="section-title">Structure & Histology</h3>
            <p>${this._escape(structure.histology)}</p>
          </section>
          ` : ''}
          ${structure.embryology ? `<section class="panel-section" id="humanx-embryology"><h3 class="section-title">Embryology</h3><p>${this._escape(structure.embryology)}</p></section>` : ''}

          ${structure.clinicalAnatomy ? `
          <section class="panel-section" id="humanx-clinical-anatomy">
            <h3 class="section-title">Clinical Anatomy</h3>
            <p>${this._escape(structure.clinicalAnatomy)}</p>
          </section>
          ` : ''}

          ${structure.radiology ? `
          <section class="panel-section" id="humanx-imaging">
            <h3 class="section-title">Radiology & Imaging</h3>
            <p>${this._escape(structure.radiology)}</p>
          </section>
          ` : ''}

          ${structure.clinicalCase ? `
          <section class="panel-section" id="humanx-cases">
            <h3 class="section-title">Clinical Case & Application</h3>
            <p>${this._escape(structure.clinicalCase)}</p>
          </section>
          ` : ''}

          <!-- Vascular Supply -->
          ${structure.bloodSupply || structure.venousDrainage ? `
          <section class="panel-section" id="humanx-vascular">
            <h3 class="section-title">Vascular Supply</h3>
            ${structure.bloodSupply ? `<div class="info-item"><strong>Arterial Supply:</strong> <p>${this._escape(structure.bloodSupply)}</p></div>` : ''}
            ${structure.venousDrainage ? `<div class="info-item"><strong>Venous Drainage:</strong> <p>${this._escape(structure.venousDrainage)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Innervation & Lymphatics -->
          ${structure.nerveSup || structure.lymphatic ? `
          <section class="panel-section" id="humanx-innervation">
            <h3 class="section-title">Innervation & Lymphatics</h3>
            ${structure.nerveSup ? `<div class="info-item"><strong>Nerve Supply:</strong> <p>${this._escape(structure.nerveSup)}</p></div>` : ''}
            ${structure.lymphatic ? `<div class="info-item"><strong>Lymphatic Drainage:</strong> <p>${this._escape(structure.lymphatic)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Functions -->
          ${structure.functions ? `
          <section class="panel-section" id="humanx-physiology">
            <h3 class="section-title">Physiological Functions</h3>
            <p>${this._escape(structure.functions)}</p>
          </section>
          ` : ''}

          <!-- Variations -->
          ${structure.variations ? `
          <section class="panel-section" id="humanx-variations">
            <h3 class="section-title">Anatomical Variations</h3>
            <p>${this._escape(structure.variations)}</p>
          </section>
          ` : ''}

          <!-- Clinical Significance -->
          ${structure.clinical ? `
          <section class="panel-section" id="humanx-clinical">
            <h3 class="section-title">Clinical Significance</h3>
            <p>${this._escape(structure.clinical)}</p>
          </section>
          ` : ''}

          <!-- Linked Diseases -->
          ${structure.linkedDiseases && structure.linkedDiseases.length > 0 ? this._buildDiseaseList(structure.linkedDiseases) : ''}
          ${structure.atlasOnly ? '<section class="panel-section"><p>Anatomical and disease coverage is incomplete. An absent condition does not mean it is unrelated.</p></section>' : ''}

          <!-- References -->
          ${structure.references && structure.references.length > 0 ? `
          <section class="panel-section">
            <h3 class="section-title">References</h3>
            <ul class="reference-list">
              ${structure.references.map(ref => `<li>${this._formatReference(ref)}</li>`).join('')}
            </ul>
          </section>
          ` : ''}
        </div>
      </div>
    `;

    this.panel.innerHTML = html;
    this.panel.style.display = 'block';
    this.panel.classList.add('active');
  }

  _buildLearningHub(structure) {
    const topics = [
      ['humanx-anatomy', 'Anatomy', !!(structure.definition || structure.location || structure.relations)],
      ['humanx-histology', 'Histology', !!structure.histology],
      ['humanx-embryology', 'Embryology', !!structure.embryology],
      ['humanx-vascular', 'Blood supply', !!(structure.bloodSupply || structure.venousDrainage)],
      ['humanx-innervation', 'Nerves & lymph', !!(structure.nerveSup || structure.lymphatic)],
      ['humanx-physiology', 'Physiology', !!structure.functions],
      ['humanx-clinical-anatomy', 'Clinical anatomy', !!structure.clinicalAnatomy],
      ['humanx-imaging', 'Imaging', !!structure.radiology],
      ['humanx-cases', 'Clinical case', !!structure.clinicalCase],
      ['humanx-clinical', 'Clinical relevance', !!structure.clinical]
    ].filter(item => item[2]);
    const count = (structure.linkedDiseases || []).filter(id => window.anatomyData.getDisease(id)).length;
    const caseCount = (window.HumanXClinicalCases || []).filter(item => item.structures.includes(structure.id)).length;
    const hasDeepDive = !!(window.HumanXDeepDives && window.HumanXDeepDives[structure.id]);
    const hasAdvanced = !!(window.HumanXAdvancedAtlas && window.HumanXAdvancedAtlas[structure.id]);
    if (!topics.length && !count && !caseCount && !hasDeepDive && !hasAdvanced) return '';
    const buttons = topics.map(item => '<button type="button" class="humanx-learning-link" onclick="infoPanel.jumpToSection(\'' + item[0] + '\')">' + this._escape(item[1]) + ' <span aria-hidden="true">↘</span></button>').join('');
    const diseaseButton = count ? '<button type="button" class="humanx-learning-link" onclick="infoPanel.jumpToSection(\'humanx-diseases\')">Related diseases (' + count + ') ↘</button>' : '';
    const caseButton = caseCount ? '<button type="button" class="humanx-learning-link" onclick="infoPanel.jumpToSection(\'humanx-case-library\')">Clinical cases (' + caseCount + ') ↘</button>' : '';
    const deepButton = hasDeepDive ? '<button type="button" class="humanx-learning-link" onclick="infoPanel.jumpToSection(\'humanx-deep-dive\')">Deep clinical integration ↘</button>' : '';
    const advancedButton = hasAdvanced ? '<button type="button" class="humanx-learning-link" onclick="infoPanel.jumpToSection(\'humanx-advanced-atlas\')">Advanced clinical atlas ↘</button>' : '';
    return '<section class="panel-section humanx-learning-hub"><h3 class="section-title">Explore this structure</h3><p class="humanx-hub-intro">Move from normal anatomy to function, clinical application, imaging and related conditions.</p><div class="humanx-learning-links">' + buttons + diseaseButton + caseButton + deepButton + advancedButton + '</div><p class="humanx-hub-footnote">Content availability varies by structure; unavailable topics are not presented as established facts.</p></section>';
  }

  _buildClinicalCases(structure) {
    const cases = (window.HumanXClinicalCases || []).filter(item => item.structures.includes(structure.id));
    if (!cases.length) return "";
    return `<section class="panel-section humanx-case-library" id="humanx-case-library">
      <h3 class="section-title">Clinical case library</h3>
      <p class="humanx-hub-intro">${cases.length} curated teaching case(s) linked to this structure. Vignettes are fictional and educational, not patient records or clinical decision support.</p>
      ${cases.map(item => `<article class="humanx-case-card"><div class="humanx-case-meta"><span>${this._escape(item.level)}</span><span>${this._escape(item.focus)}</span></div><h4>${this._escape(item.title)}</h4><p class="humanx-case-vignette">${this._escape(item.vignette)}</p><p class="humanx-case-question"><strong>Think it through:</strong> ${this._escape(item.question)}</p><details class="humanx-case-answer"><summary>Reveal answer & clinical reasoning</summary><div class="humanx-case-answer-body"><p><strong>Answer</strong> ${this._escape(item.answer)}</p><p><strong>Why</strong> ${this._escape(item.reasoning)}</p><p class="humanx-case-pearl"><strong>Clinical pearl</strong> ${this._escape(item.pearl)}</p><p><strong>References</strong></p><ul class="reference-list">${item.references.map(ref => `<li>${this._formatReference(ref)}</li>`).join("")}</ul></div></details></article>`).join("")}
      <p class="humanx-hub-footnote">Use current local protocols and qualified clinical supervision for real patients. These cases are for learning only.</p>
    </section>`;
  }
  _buildAdvancedAtlas(structure) {
    const data = window.HumanXAdvancedAtlas && window.HumanXAdvancedAtlas[structure.id];
    if (!data) return '';
    const esc = value => this._escape(value || '');
    const card = (title, value) => value ? '<article class="humanx-advanced-card"><h4>' + title + '</h4><p>' + esc(value) + '</p></article>' : '';
    const pathology = (data.pathology || []).map((item, index) => '<article class="humanx-pathology-card"><h4>' + (index + 1) + '. ' + esc(item.name) + '</h4><p><strong>Pathogenesis:</strong> ' + esc(item.mechanism) + '</p><p><strong>Clinical clues:</strong> ' + esc(item.clues) + '</p><p><strong>How to connect it:</strong> ' + esc(item.correlate) + '</p></article>').join('');
    const check = data.check ? '<details class="humanx-self-check"><summary>Test your understanding</summary><p><strong>' + esc(data.check.q) + '</strong></p><p>' + esc(data.check.a) + '</p></details>' : '';
    return '<section class="panel-section humanx-advanced-atlas" id="humanx-advanced-atlas">' +
      '<h3 class="section-title">Advanced clinical atlas</h3>' +
      '<p class="humanx-hub-intro">A deeper, structure-specific reference connecting microscopic anatomy, development, neurovascular supply, disease mechanisms, bedside findings, imaging and procedures.</p>' +
      '<div class="humanx-advanced-grid">' + card('Microanatomy & tissue architecture', data.microanatomy) + card('Embryological development', data.development) + card('Arterial supply & venous drainage', data.supply) + card('Innervation & physiological control', data.innervation) + '</div>' +
      (pathology ? '<div class="humanx-advanced-subsection"><h4>Major disease mechanisms</h4>' + pathology + '</div>' : '') +
      '<div class="humanx-advanced-grid">' + card('Bedside examination', data.examination) + card('Imaging & investigations', data.imaging) + card('Procedures & anatomical relevance', data.procedures) + card('Differential diagnosis & mimics', data.differential) + '</div>' +
      check + '<p class="humanx-hub-footnote">Educational reference, not a patient-specific diagnostic or treatment tool. Clinical decisions require current local guidelines and qualified clinical judgement.</p></section>';
  }
  _buildDeepDive(structure) {
    const item = window.HumanXDeepDives && window.HumanXDeepDives[structure.id];
    if (!item) return '';
    const list = (values) => (values || []).map(value => '<li>' + this._escape(value) + '</li>').join('');
    return `<section class="panel-section humanx-deep-dive" id="humanx-deep-dive">
      <h3 class="section-title">Deep clinical integration</h3>
      <p class="humanx-hub-intro">A mechanism-first bridge between structure, physiology, clinical presentation and diagnostic reasoning. Static educational content; no AI request is made.</p>
      <article class="humanx-deep-card"><h4>Mechanism & functional physiology</h4><p>${this._escape(item.mechanism)}</p></article>
      <article class="humanx-deep-card"><h4>Clinical correlations</h4><ul>${list(item.correlations)}</ul></article>
      <article class="humanx-deep-card"><h4>Diagnostic reasoning</h4><ul>${list(item.reasoning)}</ul></article>
      <article class="humanx-deep-card"><h4>Common reasoning pitfalls</h4><ul>${list(item.pitfalls)}</ul></article>
      <article class="humanx-deep-card"><h4>Connected structures & systems</h4><ul>${list(item.connections)}</ul></article>
      <p class="humanx-hub-footnote">Educational material only. Diagnostic tests and management decisions must be individualised and based on current clinical guidance.</p>
    </section>`;
  }
  jumpToSection(id) {
    const target = this.panel.querySelector('#' + id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  /**
   * Display disease information
   */
  async displayDisease(diseaseId) {
    const version = this.viewVersion = (this.viewVersion || 0) + 1;
    const disease = window.anatomyData.getDisease(diseaseId);
    if (!disease) {
      console.warn('Disease not found:', diseaseId);
      return;
    }

    this.currentDisease = disease;
    if (disease.hasAtlasProfile && !disease.profileLoaded) {
      this.panel.innerHTML = '<div class="panel-content" role="status">Loading disease profile… <button class="btn" onclick="infoPanel.close()">Close</button></div>';
      this.panel.style.display = 'block';
      this.panel.classList.add('active');
      try {
        const response = await fetch('./data/atlas-disease-profiles.json?v=8');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const profiles = await response.json();
        if (!profiles[diseaseId]) throw new Error('Profile not found');
        Object.assign(disease, profiles[diseaseId], { profileLoaded: true });
      } catch (error) {
        if (version !== this.viewVersion) return;
        console.error('Unable to load disease profile:', error);
        this.panel.innerHTML = `<div class="panel-content"><p>Unable to load the disease profile. Check your connection.</p><button class="btn" onclick="infoPanel.displayDisease('${diseaseId}')">Retry</button>${this.currentStructure ? `<button class="btn" onclick="infoPanel.displayStructure('${this.currentStructure.id}')">Back to structure</button>` : ''}</div>`;
        return;
      }
      if (version !== this.viewVersion) return;
    }

    const html = `
      <div class="info-panel-disease">
        <div class="panel-header">
          <div class="breadcrumb">
            ${this.currentStructure ? `<button class="btn-breadcrumb" onclick="infoPanel.displayStructure('${this.currentStructure.id}')">← Back to ${this._escape(this.currentStructure.name)}</button>` : ''}
          </div>
          <h2 class="panel-title">${this._escape(disease.name)}</h2>
          <button class="btn-close" type="button" aria-label="Close disease information" title="Close" onclick="infoPanel.close()">✕</button>
        </div>

        <div class="panel-content">
          <section class="panel-section"><p>Educational use only, not medical advice. ${disease.atlasCatalog ? `This ${disease.hasAtlasProfile ? 'source-based profile is not comprehensive or independently clinically reviewed' : 'catalog entry has no in-app clinical profile yet'}.` : 'This legacy profile is not independently clinically reviewed and may be incomplete or outdated.'} Consult the source and current clinical guidance.</p></section>
          <!-- Overview -->
          ${disease.overview ? `
          <section class="panel-section">
            <h3 class="section-title">Overview</h3>
            <p>${this._escape(disease.overview)}</p>
          </section>
          ` : ''}

          <!-- Definition -->
          ${disease.definition ? `
          <section class="panel-section">
            <h3 class="section-title">Definition</h3>
            <p>${this._escape(disease.definition)}</p>
          </section>
          ` : ''}

          <!-- Relevant Anatomy -->
          ${disease.relevantAnatomy ? `
          <section class="panel-section">
            <h3 class="section-title">Relevant Anatomy</h3>
            <p>${this._escape(disease.relevantAnatomy)}</p>
          </section>
          ` : ''}

          <!-- Etiology & Risk Factors -->
          ${disease.etiology || disease.riskFactors ? `
          <section class="panel-section">
            <h3 class="section-title">Etiology & Risk Factors</h3>
            ${disease.etiology ? `<div class="info-item"><strong>Etiology:</strong> <p>${this._escape(disease.etiology)}</p></div>` : ''}
            ${disease.riskFactors ? `<div class="info-item"><strong>Risk Factors:</strong> <p>${this._escape(disease.riskFactors)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Pathophysiology -->
          ${disease.pathophysiology ? `
          <section class="panel-section">
            <h3 class="section-title">Pathophysiology</h3>
            <p>${this._escape(disease.pathophysiology)}</p>
          </section>
          ` : ''}

          <!-- Classification -->
          ${disease.classification ? `
          <section class="panel-section">
            <h3 class="section-title">Classification & Types</h3>
            <p>${this._escape(disease.classification)}</p>
          </section>
          ` : ''}

          <!-- Clinical Presentation -->
          ${disease.clinical || disease.symptoms ? `
          <section class="panel-section">
            <h3 class="section-title">Clinical Presentation</h3>
            ${disease.clinical ? `<div class="info-item"><strong>Signs & Symptoms:</strong> <p>${this._escape(disease.clinical)}</p></div>` : ''}
            ${disease.symptoms ? `<div class="info-item"><strong>Key Symptoms:</strong> <p>${this._escape(disease.symptoms)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Diagnosis -->
          ${disease.diagnosis ? `
          <section class="panel-section">
            <h3 class="section-title">Diagnostic Approach</h3>
            <p>${this._escape(disease.diagnosis)}</p>
          </section>
          ` : ''}

          <!-- Investigations -->
          ${disease.investigations ? `
          <section class="panel-section">
            <h3 class="section-title">Investigations & Tests</h3>
            <p>${this._escape(disease.investigations)}</p>
          </section>
          ` : ''}

          <!-- Management -->
          ${disease.management || disease.treatment ? `
          <section class="panel-section">
            <h3 class="section-title">Management & Treatment</h3>
            ${disease.management ? `<div class="info-item"><strong>Treatment Approach:</strong> <p>${this._escape(disease.management)}</p></div>` : ''}
            ${disease.treatment ? `<div class="info-item"><strong>Specific Treatment:</strong> <p>${this._escape(disease.treatment)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Complications -->
          ${disease.complications ? `
          <section class="panel-section">
            <h3 class="section-title">Complications & Prognosis</h3>
            <p>${this._escape(disease.complications)}</p>
          </section>
          ` : ''}
          ${disease.prognosis ? `<section class="panel-section"><h3 class="section-title">Prognosis</h3><p>${this._escape(disease.prognosis)}</p></section>` : ''}

          <!-- Prevention -->
          ${disease.prevention ? `
          <section class="panel-section">
            <h3 class="section-title">Prevention</h3>
            <p>${this._escape(disease.prevention)}</p>
          </section>
          ` : ''}

          <!-- Clinical Pearls -->
          ${disease.pearls ? `
          <section class="panel-section">
            <h3 class="section-title">High-Yield Clinical Pearls</h3>
            <p>${this._escape(disease.pearls)}</p>
          </section>
          ` : ''}

          <!-- References -->
          ${disease.references && disease.references.length > 0 ? `
          <section class="panel-section">
            <h3 class="section-title">References</h3>
            <ul class="reference-list">
              ${disease.references.map(ref => `<li>${this._formatReference(ref)}</li>`).join('')}
            </ul>
          </section>
          ` : ''}
          ${disease.sourceUrl ? `<section class="panel-section"><h3 class="section-title">Source and further reading</h3><a href="${this._escape(disease.sourceUrl)}" target="_blank" rel="noopener noreferrer">MedlinePlus: ${this._escape(disease.name)}</a></section>` : ''}
        </div>
      </div>
    `;

    this.panel.innerHTML = html;
    this.panel.style.display = 'block';
    this.panel.classList.add('active');
  }

  /**
   * Build disease list from linked diseases
   */
  _buildDiseaseList(diseaseIds) {
    const diseases = diseaseIds
      .map(id => window.anatomyData.getDisease(id))
      .filter(Boolean);

    if (diseases.length === 0) return '';

    return `
      <section class="panel-section" id="humanx-diseases">
        <h3 class="section-title">Associated Diseases & Conditions</h3>
        <div class="disease-list">
          ${diseases.map(disease => `
            <button class="disease-link" onclick="infoPanel.displayDisease('${disease.id}')">
              <span class="disease-name">${this._escape(disease.name)}</span>
              <span class="disease-category">${this._escape(disease.category)}${disease.atlasCatalog ? (disease.hasAtlasProfile ? ' · brief profile' : ' · reference only') : ''}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }

  /**
   * Close the panel
   */
  close() {
    this.viewVersion = (this.viewVersion || 0) + 1;
    this.panel.style.display = 'none';
    this.panel.classList.remove('active');
  }

  /**
   * Render reference text with safe, clickable HTTP(S) links.
   * Reference labels remain escaped; only explicit web URLs become anchors.
   */
  _formatReference(reference) {
    const value = String(reference || '');
    const urlPattern = /https?:\/\/[^\s<>"']+/g;
    let html = '';
    let lastIndex = 0;
    for (const match of value.matchAll(urlPattern)) {
      const url = match[0].replace(/[),.;]+$/, '');
      const end = match.index + url.length;
      html += this._escape(value.slice(lastIndex, match.index));
      const safeUrl = this._escape(url);
      html += `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`;
      html += this._escape(value.slice(end, match.index + match[0].length));
      lastIndex = match.index + match[0].length;
    }
    return html + this._escape(value.slice(lastIndex));
  }

  /**
   * Escape HTML special characters
   */
  _escape(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

window.InfoPanel = InfoPanel;
