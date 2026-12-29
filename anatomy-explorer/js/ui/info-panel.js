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
          <!-- Anatomical Information -->
          <section class="panel-section">
            <h3 class="section-title">Anatomical Information</h3>
            ${structure.provenance ? `<p>${this._escape(structure.provenance)}</p>` : ''}
            ${structure.definition ? `<div class="info-item"><strong>Definition:</strong> <p>${this._escape(structure.definition)}</p></div>` : ''}
            ${structure.location ? `<div class="info-item"><strong>Location:</strong> <p>${this._escape(structure.location)}</p></div>` : ''}
            ${structure.relations ? `<div class="info-item"><strong>Anatomical Relations:</strong> <p>${this._escape(structure.relations)}</p></div>` : ''}
          </section>

          <!-- Structure & Histology -->
          ${structure.histology ? `
          <section class="panel-section">
            <h3 class="section-title">Structure & Histology</h3>
            <p>${this._escape(structure.histology)}</p>
          </section>
          ` : ''}
          ${structure.embryology ? `<section class="panel-section"><h3 class="section-title">Embryology</h3><p>${this._escape(structure.embryology)}</p></section>` : ''}

          ${structure.clinicalAnatomy ? `
          <section class="panel-section">
            <h3 class="section-title">Clinical Anatomy</h3>
            <p>${this._escape(structure.clinicalAnatomy)}</p>
          </section>
          ` : ''}

          ${structure.radiology ? `
          <section class="panel-section">
            <h3 class="section-title">Radiology & Imaging</h3>
            <p>${this._escape(structure.radiology)}</p>
          </section>
          ` : ''}

          ${structure.clinicalCase ? `
          <section class="panel-section">
            <h3 class="section-title">Clinical Case & Application</h3>
            <p>${this._escape(structure.clinicalCase)}</p>
          </section>
          ` : ''}

          <!-- Vascular Supply -->
          ${structure.bloodSupply || structure.venousDrainage ? `
          <section class="panel-section">
            <h3 class="section-title">Vascular Supply</h3>
            ${structure.bloodSupply ? `<div class="info-item"><strong>Arterial Supply:</strong> <p>${this._escape(structure.bloodSupply)}</p></div>` : ''}
            ${structure.venousDrainage ? `<div class="info-item"><strong>Venous Drainage:</strong> <p>${this._escape(structure.venousDrainage)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Innervation & Lymphatics -->
          ${structure.nerveSup || structure.lymphatic ? `
          <section class="panel-section">
            <h3 class="section-title">Innervation & Lymphatics</h3>
            ${structure.nerveSup ? `<div class="info-item"><strong>Nerve Supply:</strong> <p>${this._escape(structure.nerveSup)}</p></div>` : ''}
            ${structure.lymphatic ? `<div class="info-item"><strong>Lymphatic Drainage:</strong> <p>${this._escape(structure.lymphatic)}</p></div>` : ''}
          </section>
          ` : ''}

          <!-- Functions -->
          ${structure.functions ? `
          <section class="panel-section">
            <h3 class="section-title">Physiological Functions</h3>
            <p>${this._escape(structure.functions)}</p>
          </section>
          ` : ''}

          <!-- Variations -->
          ${structure.variations ? `
          <section class="panel-section">
            <h3 class="section-title">Anatomical Variations</h3>
            <p>${this._escape(structure.variations)}</p>
          </section>
          ` : ''}

          <!-- Clinical Significance -->
          ${structure.clinical ? `
          <section class="panel-section">
            <h3 class="section-title">Clinical Significance</h3>
            <p>${this._escape(structure.clinical)}</p>
          </section>
          ` : ''}

          <!-- Organ-level clinical encyclopedia -->
          ${this._buildOrganEncyclopedia(structure)}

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
        const response = await fetch('./data/atlas-disease-profiles.json?v=3');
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
   * Render the structured organ encyclopedia for the selected anatomical structure.
   * The same renderer can support additional organs by adding data profiles only.
   */
  _buildOrganEncyclopedia(structure) {
    const profile = window.anatomyData.getOrganProfile
      ? window.anatomyData.getOrganProfile(structure) : null;
    if (!profile) return '';

    const listSection = (title, items) => {
      if (!Array.isArray(items) || !items.length) return '';
      return `<section class="panel-section"><h3 class="section-title">${this._escape(title)}</h3><ul class="organ-encyclopedia-list">${items.map(item => `<li>${this._escape(item)}</li>`).join('')}</ul></section>`;
    };
    const textSection = (title, value) => value
      ? `<section class="panel-section"><h3 class="section-title">${this._escape(title)}</h3><p>${this._escape(value)}</p></section>` : '';

    const conditions = Array.isArray(profile.conditions) ? profile.conditions : [];
    const conditionHtml = conditions.map(condition => {
      const sublist = (title, values) => Array.isArray(values) && values.length
        ? `<div class="organ-condition-subsection"><h5>${this._escape(title)}</h5><ol>${values.map(value => `<li>${this._escape(value)}</li>`).join('')}</ol></div>` : '';
      return `<details class="organ-condition-card">
        <summary><span class="organ-condition-name">${this._escape(condition.name)}</span><span class="organ-condition-category">${this._escape(condition.category || 'Clinical condition')}</span></summary>
        <div class="organ-condition-content">
          ${textSection('Overview', condition.summary)}
          ${listSection('Causes & associations', condition.causes)}
          ${sublist('Pathogenesis — step by step', condition.pathogenesis)}
          ${listSection('Clinical presentation', condition.presentation)}
          ${listSection('Investigations', condition.investigations)}
          ${listSection('Management principles', condition.managementPrinciples)}
          ${listSection('Complications', condition.complications)}
          ${Array.isArray(condition.references) && condition.references.length ? `<div class="organ-condition-subsection"><h5>References</h5><ul>${condition.references.map(ref => `<li>${this._formatReference(ref)}</li>`).join('')}</ul></div>` : ''}
        </div>
      </details>`;
    }).join('');

    return `<section class="panel-section organ-encyclopedia" aria-label="Organ clinical encyclopedia">
      <h3 class="section-title">Organ Clinical Encyclopedia</h3>
      <p class="organ-encyclopedia-intro">${this._escape(profile.overview || '')}</p>
      ${profile.scopeNote ? `<p class="organ-encyclopedia-note">${this._escape(profile.scopeNote)}</p>` : ''}
      <p class="organ-encyclopedia-note">Educational reference only. Content is curated and may be incomplete; it is not a diagnostic or treatment tool.</p>
      ${listSection('Anatomy & relationships', profile.anatomy)}
      ${listSection('Histology & cellular structure', profile.histology)}
      ${listSection('Physiology', profile.physiology)}
      ${listSection('Pathophysiology', profile.pathophysiology)}
      ${textSection('Blood supply', profile.bloodSupply)}
      ${textSection('Innervation', profile.innervation)}
      ${listSection('Clinical assessment & imaging', profile.clinicalAssessment)}
      ${listSection('Learning objectives', profile.learningObjectives)}
      <section class="panel-section organ-condition-index"><h4 class="section-title">Diseases & clinical conditions (${conditions.length})</h4>
        <p>Expand a condition to explore its causes, step-by-step pathogenesis, presentation, investigations, management principles and complications.</p>
        ${conditionHtml}
      </section>
      ${Array.isArray(profile.references) && profile.references.length ? `<section class="panel-section"><h4 class="section-title">Core references</h4><ul class="reference-list">${profile.references.map(ref => `<li>${this._formatReference(ref)}</li>`).join('')}</ul></section>` : ''}
    </section>`;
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
      <section class="panel-section">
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
