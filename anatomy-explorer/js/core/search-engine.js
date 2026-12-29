/**
 * AnatomySearch - Powerful search system for anatomy and diseases
 * Uses fuzzy search for flexible queries
 */

class AnatomySearch {
  constructor() {
    this.searchIndex = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    // Wait for anatomy data to be loaded
    if (!window.anatomyData.initialized) {
      await window.anatomyData.initialize();
    }

    this.searchIndex = this._buildSearchIndex();
    this.initialized = true;
  }

  /**
   * Build search index from anatomy data
   */
  _buildSearchIndex() {
    const index = [];

    // Index all structures
    for (const structure of window.anatomyData.structures.values()) {
      index.push({
        type: 'structure',
        id: structure.id,
        name: structure.name,
        aliases: structure.aliases || [],
        category: structure.system,
        searchText: this._buildSearchText(structure.name, structure.aliases, [
          structure.system, structure.definition, structure.location, structure.clinical
        ])
      });
    }

    // Index all diseases
    for (const disease of window.anatomyData.diseases.values()) {
      const legacyCardiac = ['cardiovascular_pathology', 'acute_coronary_syndrome'].includes(disease.category);
      index.push({
        type: 'disease',
        id: disease.id,
        name: disease.name,
        aliases: disease.aliases || [],
        category: disease.category,
        system: disease.system || (legacyCardiac ? 'Cardiovascular' : 'Unclassified'),
        organ: disease.organ || (legacyCardiac ? 'Heart and arteries' : 'Unclassified'),
        specialty: disease.specialty || (legacyCardiac ? 'Cardiology' : 'Unclassified'),
        searchText: this._buildSearchText(disease.name, disease.aliases, [
          disease.category, disease.system, disease.organ, disease.specialty,
          disease.overview, disease.relevantAnatomy, disease.symptoms, disease.pathophysiology
        ])
      });
    }

    return index;
  }

  /**
   * Build concatenated search text
   */
  _buildSearchText(name, aliases = [], details = []) {
    return [name, ...aliases, ...details].filter(Boolean).join(' ').toLowerCase();
  }

  /**
   * Search for structures and diseases
   */
  search(query, filters = {}) {
    const filtered = Object.values(filters).some(Boolean);
    if ((!query || query.length < 2) && !filtered) {
      return { structures: [], diseases: [] };
    }

    const lowerQuery = (query || '').toLowerCase();
    const results = {
      structures: [],
      diseases: []
    };

    // Simple substring search with scoring
    const scored = this.searchIndex
      .filter(item => !filtered || (item.type === 'disease' &&
        Object.entries(filters).every(([key, value]) => !value || item[key] === value)))
      .map(item => ({
        ...item,
        score: lowerQuery.length >= 2 ? this._scoreMatch(lowerQuery, item.searchText, item.name) : 1
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    // Split by type
    scored.forEach(item => {
      if (item.type === 'structure') {
        results.structures.push(item);
      } else if (item.type === 'disease') {
        results.diseases.push(item);
      }
    });

    return results;
  }

  /**
   * Score a search match
   */
  _scoreMatch(query, searchText, name) {
    // Exact match in name gets high score
    if (name.toLowerCase() === query) {
      return 1000;
    }

    // Substring at start gets high score
    if (searchText.startsWith(query)) {
      return 100 + (500 / query.length);
    }

    // Substring anywhere gets medium score
    if (searchText.includes(query)) {
      return 50 + (100 / query.length);
    }

    // Partial word match gets lower score
    const words = searchText.split(' ');
    for (const word of words) {
      if (word.startsWith(query)) {
        return 25 + (50 / query.length);
      }
      if (word.includes(query)) {
        return 10 + (20 / query.length);
      }
    }

    return 0;
  }

  /**
   * Get suggested searches by category
   */
  getSuggestions(category = null) {
    if (category) {
      return this.searchIndex
        .filter(item => item.category === category)
        .slice(0, 10)
        .map(item => ({
          name: item.name,
          type: item.type,
          id: item.id
        }));
    }

    // Return popular items
    return this.searchIndex
      .slice(0, 20)
      .map(item => ({
        name: item.name,
        type: item.type,
        id: item.id
      }));
  }

  /**
   * Get search categories
   */
  getCategories() {
    const categories = new Set();
    this.searchIndex.forEach(item => {
      categories.add(item.category);
    });
    return Array.from(categories).sort();
  }
}

window.AnatomySearch = AnatomySearch;
