/**
 * AnatomyData - Centralized medical knowledge database
 * Manages anatomical structures, their relationships, and medical content
 * This system is designed to be expandable as more anatomical systems are added
 */

class AnatomyData {
  constructor() {
    this.structures = new Map();
    this.diseases = new Map();
    this.systemGroups = new Map();
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // Load anatomical structures
      const structuresResponse = await fetch('./data/structures.json?v=humanx-structures-2');
      if (!structuresResponse.ok) throw new Error(`Anatomy structures: HTTP ${structuresResponse.status}`);
      const structuresData = await structuresResponse.json();
      this._registerStructures(structuresData);

      // Load disease database
      const diseasesResponse = await fetch('./data/diseases.json');
      if (!diseasesResponse.ok) throw new Error(`Disease data: HTTP ${diseasesResponse.status}`);
      const diseasesData = await diseasesResponse.json();
      this._registerDiseases(diseasesData);

      // Load relationships
      const relationsResponse = await fetch('./data/relationships.json');
      if (!relationsResponse.ok) throw new Error(`Anatomy relationships: HTTP ${relationsResponse.status}`);
      const relationsData = await relationsResponse.json();
      this._buildRelationships(relationsData);
      this._registerDiseases(window.atlasDiseaseCatalog);

      // Optional organ-level encyclopedia: failures must not block the anatomy atlas.
      this.organEncyclopedia = { schemaVersion: 1, profiles: {} };
      try {
        const encyclopediaResponse = await fetch('./data/organ-encyclopedia.json?v=1');
        if (!encyclopediaResponse.ok) throw new Error('HTTP ' + encyclopediaResponse.status);
        const encyclopedia = await encyclopediaResponse.json();
        if (encyclopedia && encyclopedia.schemaVersion === 1 && encyclopedia.profiles) {
          this.organEncyclopedia = encyclopedia;
        } else {
          throw new Error('Unsupported organ encyclopedia schema');
        }
      } catch (error) {
        console.warn('Optional organ encyclopedia unavailable; continuing with core anatomy.', error);
      }

      this.initialized = true;
      console.log('AnatomyData initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AnatomyData:', error);
      throw error;
    }
  }

  _registerStructures(structuresData) {
    structuresData.forEach(structure => {
      this.structures.set(structure.id, structure);
      
      // Create system group if it doesn't exist
      if (!this.systemGroups.has(structure.system)) {
        this.systemGroups.set(structure.system, []);
      }
      this.systemGroups.get(structure.system).push(structure.id);
    });
    console.log(`Registered ${this.structures.size} anatomical structures`);
  }

  _registerDiseases(diseasesData) {
    diseasesData.forEach(disease => {
      this.diseases.set(disease.id, disease);
    });
    console.log(`Registered ${this.diseases.size} diseases`);
  }

  _buildRelationships(relationsData) {
    relationsData.forEach(relation => {
      const structure = this.structures.get(relation.structureId);
      const disease = this.diseases.get(relation.diseaseId);
      
      if (structure && disease) {
        if (!structure.linkedDiseases) {
          structure.linkedDiseases = [];
        }
        structure.linkedDiseases.push(relation.diseaseId);
      }
    });
  }

  /**
   * Resolve an organ-level learning profile from a selected mesh or database structure.
   * Matching is deliberately name/alias based so source mesh IDs remain untouched.
   */
  getOrganProfile(structure) {
    if (!structure || !this.organEncyclopedia || !this.organEncyclopedia.profiles) return null;
    const normalise = value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const candidates = [structure.name, ...(structure.aliases || [])].map(normalise).filter(Boolean);
    for (const profile of Object.values(this.organEncyclopedia.profiles)) {
      const names = [profile.name, ...(profile.aliases || [])].map(normalise);
      if (candidates.some(candidate => names.includes(candidate))) return profile;
    }
    return null;
  }

  /**
   * Get a structure by ID
   */
  getStructure(id) {
    return this.structures.get(id);
  }

  /**
   * Get a structure by name or alias
   */
  findStructureByName(query) {
    const lower = query.toLowerCase();
    
    for (const structure of this.structures.values()) {
      if (structure.name.toLowerCase() === lower) return structure;
      if (structure.aliases && structure.aliases.some(alias => alias.toLowerCase() === lower)) {
        return structure;
      }
    }
    
    return null;
  }

  /**
   * Get all structures in a system
   */
  getSystemStructures(systemId) {
    const structureIds = this.systemGroups.get(systemId) || [];
    return structureIds.map(id => this.structures.get(id)).filter(Boolean);
  }

  /**
   * Get a disease by ID
   */
  getDisease(id) {
    return this.diseases.get(id);
  }

  /**
   * Get a disease by name or alias
   */
  findDiseaseByName(query) {
    const lower = query.toLowerCase();
    
    for (const disease of this.diseases.values()) {
      if (disease.name.toLowerCase() === lower) return disease;
      if (disease.aliases && disease.aliases.some(alias => alias.toLowerCase() === lower)) {
        return disease;
      }
    }
    
    return null;
  }

  /**
   * Get all diseases linked to a structure
   */
  getLinkedDiseases(structureId) {
    const structure = this.structures.get(structureId);
    if (!structure || !structure.linkedDiseases) return [];
    
    return structure.linkedDiseases
      .map(id => this.diseases.get(id))
      .filter(Boolean);
  }

  /**
   * Search for structures and diseases
   */
  search(query, filters = {}) {
    const results = {
      structures: [],
      diseases: []
    };

    if (!query || query.length < 2) return results;

    const lower = query.toLowerCase();

    // Search structures
    for (const structure of this.structures.values()) {
      if (filters.system && structure.system !== filters.system) continue;
      
      if (structure.name.toLowerCase().includes(lower) ||
          (structure.aliases && structure.aliases.some(a => a.toLowerCase().includes(lower)))) {
        results.structures.push(structure);
      }
    }

    // Search diseases
    for (const disease of this.diseases.values()) {
      if (disease.name.toLowerCase().includes(lower) ||
          (disease.aliases && disease.aliases.some(a => a.toLowerCase().includes(lower)))) {
        results.diseases.push(disease);
      }
    }

    return results;
  }

  /**
   * Get all systems
   */
  getSystems() {
    return Array.from(this.systemGroups.keys());
  }

  /**
   * Get system metadata
   */
  getSystemMetadata(systemId) {
    return {
      id: systemId,
      name: this._formatSystemName(systemId),
      structureCount: (this.systemGroups.get(systemId) || []).length
    };
  }

  _formatSystemName(systemId) {
    return systemId
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}

// Global instance
window.anatomyData = new AnatomyData();
