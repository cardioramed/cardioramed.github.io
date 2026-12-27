export const COUNTRY_PAGE_SIZE = 12;
export const UNIVERSITY_PAGE_SIZE = 12;

export function normalizeSearch(value) {
  return String(value || '').trim().toLocaleLowerCase();
}

export function filterCountries(countries, searchText = '', region = 'all', availability = 'all') {
  const search = normalizeSearch(searchText);
  return countries.filter((country) => {
    const matchesText = !search || [country.name, country.isoCode, country.region]
      .some((value) => normalizeSearch(value).includes(search));
    const matchesRegion = region === 'all' || country.region === region;
    const matchesAvailability = availability === 'all'
      || (availability === 'available' && country.supported === true)
      || (availability === 'coming-soon' && country.supported !== true);
    return matchesText && matchesRegion && matchesAvailability;
  });
}

export function filterUniversities(universities, searchText = '', availability = 'all') {
  const search = normalizeSearch(searchText);
  return universities.filter((university) => {
    const matchesText = !search || normalizeSearch(university.officialName).includes(search);
    const matchesAvailability = availability === 'all' || university.status === availability;
    return matchesText && matchesAvailability;
  });
}

export function mergeDirectoryRecords(seedRecords, remoteRecords) {
  const records = new Map(seedRecords.map((record) => [record.id, record]));
  for (const record of remoteRecords) {
    const seed = records.get(record.id) || {};
    records.set(record.id, { ...seed, ...record, id: record.id });
  }
  return [...records.values()].sort((a, b) => (a.displayOrder || 9999) - (b.displayOrder || 9999)
    || String(a.name || a.officialName || '').localeCompare(String(b.name || b.officialName || '')));
}

export function mergePilotFallback(remoteItems, pilotSeed, livePilot, availability, pageSize) {
  if (!pilotSeed || livePilot || remoteItems.some((university) => university.id === pilotSeed.id)) return remoteItems;
  if (availability !== 'all' && pilotSeed.status !== availability) return remoteItems;
  if (remoteItems.length >= pageSize) return remoteItems;
  return mergeDirectoryRecords([pilotSeed], remoteItems);
}

export function parseUniversityRoute(hash) {
  let route;
  try {
    route = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { page: 'directory' };
  }
  if (!route.length) return { page: 'directory' };
  if (route[0] !== 'country' || !route[1]) return { page: 'directory' };
  if (!route[2]) return { page: 'country', countryId: route[1] };
  if (route[2] !== 'university' || !route[3]) return { page: 'directory' };
  if (route[4] === 'workspace') return { page: 'workspace', countryId: route[1], universityId: route[3] };
  return { page: 'university', countryId: route[1], universityId: route[3] };
}

export function paginate(items, page, pageSize) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  return {
    items: items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    currentPage,
    pageCount
  };
}
