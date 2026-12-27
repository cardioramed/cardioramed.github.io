import { seedCountries, seedUniversities, universityModules, universityStatuses } from '../data/catalog.mjs';
import {
  COUNTRY_PAGE_SIZE,
  UNIVERSITY_PAGE_SIZE,
  filterCountries,
  filterUniversities,
  mergeDirectoryRecords,
  mergePilotFallback,
  paginate,
  parseUniversityRoute
} from './directory.mjs';

const root = document.getElementById('universityApp');
const state = {
  countries: seedCountries,
  universities: seedUniversities,
  firebase: null,
  countrySearch: '',
  countryRegion: 'all',
  countryAvailability: 'all',
  countryPage: 1,
  universitySearch: '',
  universityAvailability: 'all',
  universityPageStates: {},
  liveDirectoryWarning: ''
};

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusLabel(status) {
  return universityStatuses.find((item) => item.id === status)?.label || 'Coming Soon';
}

function statusClass(status) {
  return String(status || 'coming-soon').replace(/[^a-z-]/g, '');
}

function linkToCountry(countryId) {
  return `#/country/${encodeURIComponent(countryId)}`;
}

function linkToUniversity(countryId, universityId) {
  return `${linkToCountry(countryId)}/university/${encodeURIComponent(universityId)}`;
}

function linkToWorkspace(countryId, universityId) {
  return `${linkToUniversity(countryId, universityId)}/workspace`;
}

function universityPageState(countryId) {
  const key = `${countryId}:${state.universityAvailability}`;
  if (!state.universityPageStates[key]) {
    state.universityPageStates[key] = { page: 1, cursors: { 1: null }, pages: {}, loading: false };
  }
  return state.universityPageStates[key];
}

function renderGlobe() {
  return `<svg class="network-globe" viewBox="0 0 430 290" aria-hidden="true">
    <defs><radialGradient id="globeShade" cx="34%" cy="28%"><stop stop-color="#1b7590" stop-opacity=".38"/><stop offset="1" stop-color="#0b1530" stop-opacity=".12"/></radialGradient></defs>
    <circle cx="217" cy="145" r="118" fill="url(#globeShade)" stroke="#00d2ff" stroke-opacity=".43"/>
    <ellipse cx="217" cy="145" rx="54" ry="118" fill="none" stroke="#38bdf8" stroke-opacity=".35"/>
    <ellipse cx="217" cy="145" rx="101" ry="47" fill="none" stroke="#38bdf8" stroke-opacity=".26"/>
    <path d="M101 145h232M122 91h190M122 199h190" stroke="#38bdf8" stroke-opacity=".24"/>
    <path d="m151 94 27-9 24 11-7 19 18 11-11 25-18 2-8 22-18-9-5-25-20-17 1-20 17-10Zm94-42 24 10 14 20-16 13 3 15-18 8-20-15-9-19 22-32Zm10 107 19 3 17 20-12 25-18-9-11-18 5-21Z" fill="#0f766e" fill-opacity=".29" stroke="#5eead4" stroke-opacity=".45"/>
    <path d="m78 188 85-65 76 24 66-59 58 51" fill="none" stroke="#00d2ff" stroke-width="1.5" stroke-dasharray="4 6" stroke-opacity=".85"/>
    <g fill="#00d2ff"><circle cx="78" cy="188" r="4"/><circle cx="163" cy="123" r="4"/><circle cx="239" cy="147" r="4"/><circle cx="305" cy="88" r="4"/><circle cx="363" cy="139" r="4"/></g>
    <g fill="none" stroke="#00d2ff" stroke-opacity=".35"><circle cx="78" cy="188" r="10"/><circle cx="305" cy="88" r="10"/></g>
  </svg>`;
}

function directoryView() {
  const filtered = filterCountries(state.countries, state.countrySearch, state.countryRegion, state.countryAvailability);
  const page = paginate(filtered, state.countryPage, COUNTRY_PAGE_SIZE);
  const regions = [...new Set(state.countries.map((country) => country.region).filter(Boolean))].sort();
  return `<section class="network-hero">
    <div class="network-hero-copy">
      <p class="eyebrow">CARDIORAMED · GLOBAL UNIVERSITY INTELLIGENCE</p>
      <h1>GLOBAL UNIVERSITY NETWORK</h1>
      <p class="network-lede">Explore medical education opportunities around the world.</p>
      <p class="network-detail">Choose your country to discover configured medical universities and academic programs. Only verified integrations will be shown as available.</p>
      <div class="network-proof"><span class="proof-dot"></span> Country first · Verified university data · Rights-aware by design</div>
    </div>
    <div class="network-visual">${renderGlobe()}<span class="visual-caption">A CONNECTED MEDICAL COMMUNITY</span></div>
  </section>
  <section class="directory-section" aria-labelledby="countryDirectoryTitle">
    <div class="section-heading">
      <div><p class="eyebrow">START WITH YOUR ACADEMIC SYSTEM</p><h2 id="countryDirectoryTitle">Choose a country</h2></div>
      <span class="directory-count">${filtered.length} ${filtered.length === 1 ? 'country' : 'countries'}</span>
    </div>
    ${state.liveDirectoryWarning ? `<p class="notice notice-warning" role="status">${escapeHtml(state.liveDirectoryWarning)}</p>` : ''}
    <div class="directory-controls">
      <label class="search-wrap"><span aria-hidden="true">⌕</span><input id="countrySearch" type="search" autocomplete="off" placeholder="Search by country name" aria-label="Search by country name" value="${escapeHtml(state.countrySearch)}"></label>
      <label class="select-wrap"><span class="sr-only">Filter by region</span><select id="countryRegion"><option value="all">All regions</option>${regions.map((region) => `<option value="${escapeHtml(region)}" ${state.countryRegion === region ? 'selected' : ''}>${escapeHtml(region)}</option>`).join('')}</select></label>
      <label class="select-wrap"><span class="sr-only">Filter by availability</span><select id="countryAvailability"><option value="all" ${state.countryAvailability === 'all' ? 'selected' : ''}>All availability</option><option value="available" ${state.countryAvailability === 'available' ? 'selected' : ''}>Available</option><option value="coming-soon" ${state.countryAvailability === 'coming-soon' ? 'selected' : ''}>Coming soon</option></select></label>
    </div>
    <div class="country-grid">${page.items.length ? page.items.map((country) => `<article class="country-card">
      <div class="country-top"><span class="country-flag" aria-hidden="true">${escapeHtml(country.flag || '🌐')}</span><span class="country-status ${country.supported ? 'is-available' : 'is-future'}">${country.supported ? 'Launch country' : 'Expansion planned'}</span></div>
      <h3>${escapeHtml(country.name)}</h3><p>${escapeHtml(country.region)} <span aria-hidden="true">·</span> ${escapeHtml(country.isoCode)}</p>
      <div class="country-card-bottom"><span>${Number.isInteger(country.availableUniversityCount) ? country.availableUniversityCount : state.universities.filter((university) => university.countryId === country.id && university.status === 'available').length} available</span><a class="text-link" href="${linkToCountry(country.id)}">Explore country <span aria-hidden="true">→</span></a></div>
    </article>`).join('') : '<p class="empty-state">No countries match this search. Try another name or region.</p>'}</div>
    ${page.pageCount > 1 ? `<nav class="pagination" aria-label="Country pages"><button type="button" class="button button-outline" data-action="country-page" data-page="${page.currentPage - 1}" ${page.currentPage <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${page.currentPage} of ${page.pageCount}</span><button type="button" class="button button-outline" data-action="country-page" data-page="${page.currentPage + 1}" ${page.currentPage >= page.pageCount ? 'disabled' : ''}>Next</button></nav>` : ''}
  </section>`;
}

function countryView(country) {
  const pageState = universityPageState(country.id);
  const pageData = pageState.pages[pageState.page];
  const fallbackItems = pageState.page === 1
    ? state.universities.filter((university) => university.countryId === country.id)
    : [];
  const items = pageData?.items || fallbackItems;
  const filtered = filterUniversities(items, state.universitySearch, state.universityAvailability);
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/">University Network</a><span aria-hidden="true">/</span><span>${escapeHtml(country.name)}</span></nav>
  <section class="country-heading">
    <span class="country-flag large-flag" aria-hidden="true">${escapeHtml(country.flag || '🌐')}</span>
    <div><p class="eyebrow">${escapeHtml(country.region)} · ${escapeHtml(country.isoCode)}</p><h1>${escapeHtml(country.name)}</h1><p>${country.supported ? 'Configured launch country' : 'Future expansion option'}</p></div>
  </section>
  ${state.liveDirectoryWarning ? `<p class="notice notice-warning" role="status">${escapeHtml(state.liveDirectoryWarning)}</p>` : ''}
  ${country.supported ? `<section class="directory-section" aria-labelledby="universityDirectoryTitle">
    <div class="section-heading"><div><p class="eyebrow">COUNTRY → UNIVERSITY</p><h2 id="universityDirectoryTitle">Medical universities</h2></div><a class="text-link" href="#/">Change country</a></div>
    <p class="section-intro">University profiles show their current integration state. A listed university does not imply a partnership or an active curriculum integration.</p>
    <div class="directory-controls">
      <label class="search-wrap"><span aria-hidden="true">⌕</span><input id="universitySearch" type="search" autocomplete="off" placeholder="Search displayed universities" aria-label="Search displayed universities" value="${escapeHtml(state.universitySearch)}"></label>
      <label class="select-wrap"><span class="sr-only">Filter universities by status</span><select id="universityAvailability"><option value="all">All statuses</option>${universityStatuses.map((status) => `<option value="${status.id}" ${state.universityAvailability === status.id ? 'selected' : ''}>${status.label}</option>`).join('')}</select></label>
    </div>
    ${pageState.loading ? '<p class="notice notice-info" role="status">Loading university directory…</p>' : ''}
    <div class="university-grid">${filtered.length ? filtered.map((university) => `<article class="university-card">
      <div class="university-card-head"><span class="university-emblem" aria-hidden="true">+</span><span class="status-pill status-${statusClass(university.status)}">${escapeHtml(statusLabel(university.status))}</span></div>
      <p class="eyebrow">${escapeHtml(country.name)} · MEDICAL UNIVERSITY</p><h3>${escapeHtml(university.officialName)}</h3>
      <p>${escapeHtml(university.description || 'University profile details will be added after verification.')}</p>
      <div class="university-card-meta"><span>Curriculum: not yet available</span><a class="text-link" href="${linkToUniversity(country.id, university.id)}">View profile <span aria-hidden="true">→</span></a></div>
    </article>`).join('') : '<p class="empty-state">No university listings match this page and status.</p>'}</div>
    ${pageState.page > 1 || pageData?.hasMore ? `<nav class="pagination" aria-label="University pages"><button type="button" class="button button-outline" data-action="university-page" data-page="${pageState.page - 1}" ${pageState.page <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${pageState.page}</span><button type="button" class="button button-outline" data-action="university-page" data-page="${pageState.page + 1}" ${!pageData?.hasMore ? 'disabled' : ''}>Next</button></nav>` : ''}
  </section>` : `<section class="empty-panel"><span class="empty-icon">◎</span><p class="eyebrow">EXPANSION PLANNED</p><h2>University listings are not available yet</h2><p>We have not configured a university directory or curriculum integration for ${escapeHtml(country.name)}. The network will be updated as verified information becomes available.</p><a class="button button-outline" href="#/">Return to all countries</a></section>`}`;
}

function universityView(country, university) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/">University Network</a><span aria-hidden="true">/</span><a href="${linkToCountry(country.id)}">${escapeHtml(country.name)}</a><span aria-hidden="true">/</span><span>${escapeHtml(university.officialName)}</span></nav>
  <section class="profile-panel">
    <div class="profile-emblem" aria-hidden="true">+</div><div class="profile-copy">
      <p class="eyebrow">${escapeHtml(country.name)} · UNIVERSITY PROFILE</p><h1>${escapeHtml(university.officialName)}</h1><span class="status-pill status-${statusClass(university.status)}">${escapeHtml(statusLabel(university.status))}</span>
      <p class="profile-description">${escapeHtml(university.description || 'University profile details will be added after verification.')}</p>
    </div>
    <aside class="profile-facts"><h2>Integration status</h2><dl><div><dt>Curriculum</dt><dd>Not yet available</dd></div><div><dt>Faculty / programs</dt><dd>${escapeHtml(university.facultyProgramAvailability || 'Not configured')}</dd></div><div><dt>Academic years</dt><dd>${Array.isArray(university.availableAcademicYears) && university.availableAcademicYears.length ? escapeHtml(university.availableAcademicYears.join(', ')) : 'Not configured'}</dd></div><div><dt>Academic system</dt><dd>${escapeHtml(university.academicSystemInfo || 'Not verified')}</dd></div></dl></aside>
  </section>
  <section class="profile-disclaimer"><span aria-hidden="true">ⓘ</span><p><strong>Pilot status:</strong> This listing is not a statement of official university partnership. Verified academic information and permissions are required before curriculum content can be made available.</p></section>
  <section class="profile-actions"><div><p class="eyebrow">NEXT STEP</p><h2>Explore the prepared academic workspace</h2><p>The workspace contains inactive structural modules only. It does not provide university materials, lessons, questions, or AI responses.</p></div><a class="button button-primary" href="${linkToWorkspace(country.id, university.id)}">Open empty workspace <span aria-hidden="true">→</span></a></section>
  <a class="back-link" href="${linkToCountry(country.id)}">← Back to ${escapeHtml(country.name)} universities</a>`;
}

function workspaceView(country, university) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/">University Network</a><span aria-hidden="true">/</span><a href="${linkToCountry(country.id)}">${escapeHtml(country.name)}</a><span aria-hidden="true">/</span><a href="${linkToUniversity(country.id, university.id)}">${escapeHtml(university.officialName)}</a><span aria-hidden="true">/</span><span>Academic workspace</span></nav>
  <header class="workspace-header"><p class="eyebrow">UNIVERSITY INTELLIGENCE · ${escapeHtml(country.name.toUpperCase())}</p><h1>${escapeHtml(university.officialName)}</h1><p>Academic workspace · ${escapeHtml(statusLabel(university.status))}</p></header>
  <section class="curriculum-panel"><div class="section-heading"><div><p class="eyebrow">ACADEMIC STRUCTURE</p><h2>Curriculum Navigator</h2></div><span class="status-pill status-under-development">Not yet available</span></div><div class="curriculum-path"><span>${escapeHtml(country.name)}</span><i>→</i><span>${escapeHtml(university.officialName)}</span><i>→</i><span>Faculty / Program</span><i>→</i><span>Academic Year</span><i>→</i><span>Semester</span><i>→</i><span>Course</span></div><div class="empty-state roomy"><span class="empty-icon">⌕</span><h3>University content is being prepared.</h3><p>No verified faculties, programs, academic years, semesters, courses, modules, topics, or learning objectives have been added.</p></div></section>
  <section class="module-grid" aria-label="University learning modules">${universityModules.map((module) => `<article class="module-card" aria-disabled="true"><div class="module-card-head"><span class="module-symbol" aria-hidden="true">${module.title === 'Curriculum Navigator' ? '≡' : '◇'}</span><span class="module-status">Coming soon</span></div><h2>${escapeHtml(module.title)}</h2><p>${escapeHtml(module.description)}</p><p class="module-empty">${escapeHtml(module.emptyState)}</p></article>`).join('')}</section>
  <aside class="mode-separation"><div><p class="eyebrow">TWO DISTINCT LEARNING ENVIRONMENTS</p><h2>General Medical Education remains independent</h2><p>Q-Bank, AI Tutor, PDF Engine, anatomy, ECG, clinical cases, and other existing tools remain available through the main CardioraMed platform. No duplicate engines are created here.</p></div><a class="button button-outline" href="/">Open General Medical Education</a></aside>`;
}

function render() {
  const route = parseUniversityRoute(location.hash);
  const country = route.countryId && state.countries.find((item) => item.id === route.countryId);
  const university = route.universityId && state.universities.find((item) => item.id === route.universityId);
  if (route.page === 'directory') root.innerHTML = directoryView();
  else if (!country) {
    root.innerHTML = `<section class="empty-panel"><p class="eyebrow">COUNTRY SELECTION REQUIRED</p><h1>Choose a country first</h1><p>University selection follows the required hierarchy: country, university, faculty or program, academic year, semester, and subjects.</p><a class="button button-primary" href="#/">Choose a country</a></section>`;
  } else if (route.page === 'country') root.innerHTML = countryView(country);
  else if (!university || university.countryId !== country.id) {
    root.innerHTML = `<section class="empty-panel"><p class="eyebrow">UNIVERSITY NOT FOUND</p><h1>This university is not listed for ${escapeHtml(country.name)}</h1><p>Choose an available university from the selected country’s directory.</p><a class="button button-outline" href="${linkToCountry(country.id)}">View ${escapeHtml(country.name)} universities</a></section>`;
  } else if (route.page === 'workspace') root.innerHTML = workspaceView(country, university);
  else root.innerHTML = universityView(country, university);
  root.querySelectorAll('a[href^="#/"]').forEach((link) => link.addEventListener('click', () => {
    state.universitySearch = '';
    state.universityAvailability = 'all';
    state.universityPage = 1;
    state.countryPage = 1;
  }));
  root.querySelector('#countrySearch')?.addEventListener('input', (event) => {
    state.countrySearch = event.target.value;
    state.countryPage = 1;
    render();
    const input = root.querySelector('#countrySearch');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  root.querySelector('#countryRegion')?.addEventListener('change', (event) => { state.countryRegion = event.target.value; state.countryPage = 1; render(); });
  root.querySelector('#countryAvailability')?.addEventListener('change', (event) => { state.countryAvailability = event.target.value; state.countryPage = 1; render(); });
  root.querySelector('#universitySearch')?.addEventListener('input', (event) => {
    state.universitySearch = event.target.value;
    render();
    const input = root.querySelector('#universitySearch');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  root.querySelector('#universityAvailability')?.addEventListener('change', (event) => {
    state.universityAvailability = event.target.value;
    state.universitySearch = '';
    const route = parseUniversityRoute(location.hash);
    if (route.countryId) loadUniversityPage(route.countryId, 1);
    else render();
  });
  root.querySelectorAll('[data-action="country-page"]').forEach((button) => button.addEventListener('click', () => {
    state.countryPage = Number(button.dataset.page);
    render();
  }));
  root.querySelectorAll('[data-action="university-page"]').forEach((button) => button.addEventListener('click', () => {
    const route = parseUniversityRoute(location.hash);
    if (route.countryId) loadUniversityPage(route.countryId, Number(button.dataset.page));
  }));
}

async function loadUniversityPage(countryId, page) {
  const pageState = universityPageState(countryId);
  if (!state.firebase) {
    pageState.page = page;
    render();
    return;
  }
  if (pageState.loading) return;
  if (pageState.pages[page]) {
    pageState.page = page;
    render();
    return;
  }
  if (page > 1 && !pageState.cursors[page]) return;

  pageState.loading = true;
  pageState.page = page;
  render();
  try {
    const result = await state.firebase.loadUniversities(
      countryId,
      pageState.cursors[page],
      UNIVERSITY_PAGE_SIZE,
      state.universityAvailability === 'all' ? null : state.universityAvailability
    );
    const pilotSeed = seedUniversities.find((university) => university.countryId === countryId);
    let livePilot = null;
    let pilotLookupFailed = false;
    if (page === 1 && pilotSeed) {
      try {
        livePilot = await state.firebase.getUniversityRecord(pilotSeed.id);
      } catch (error) {
        pilotLookupFailed = true;
        console.error('The configured pilot profile could not be verified.', error);
      }
    }
    const items = page === 1 && !pilotLookupFailed
      ? mergePilotFallback(result.items, pilotSeed, livePilot, state.universityAvailability, UNIVERSITY_PAGE_SIZE)
      : result.items;
    pageState.pages[page] = { items, hasMore: result.hasMore };
    if (result.cursor) pageState.cursors[page + 1] = result.cursor;
    state.universities = mergeDirectoryRecords(state.universities, result.items);
    if (livePilot) state.universities = mergeDirectoryRecords(state.universities, [livePilot]);
  } catch (error) {
    console.error('The country university page could not be loaded.', error);
    state.liveDirectoryWarning = 'Live university listings could not be loaded. Showing configured pilot entries only.';
    const pilotSeed = seedUniversities.find((university) => university.countryId === countryId);
    let pilot = null;
    if (pilotSeed) {
      try {
        pilot = await state.firebase.getUniversityRecord(pilotSeed.id);
      } catch (lookupError) {
        console.error('The configured pilot profile could not be verified.', lookupError);
      }
      if (!pilot && state.universityAvailability === 'all') pilot = pilotSeed;
    }
    if (pilot && pilot.countryId === countryId
      && (state.universityAvailability === 'all' || pilot.status === state.universityAvailability)) {
      state.universities = mergeDirectoryRecords(state.universities, [pilot]);
    }
    pageState.pages[page] = {
      items: page === 1 && pilot && pilot.countryId === countryId
        && (state.universityAvailability === 'all' || pilot.status === state.universityAvailability)
        ? [pilot]
        : [],
      hasMore: false
    };
  } finally {
    pageState.loading = false;
    render();
  }
}

async function loadUniversityProfile(universityId, countryId) {
  if (!state.firebase) return;
  try {
    const university = await state.firebase.getUniversityRecord(universityId);
    if (university?.countryId === countryId) {
      state.universities = mergeDirectoryRecords(state.universities, [university]);
      render();
    }
  } catch (error) {
    console.error('The university profile could not be loaded.', error);
    state.liveDirectoryWarning = 'The live university profile could not be loaded. Academic content remains unavailable.';
    render();
  }
}

function loadRouteData() {
  const route = parseUniversityRoute(location.hash);
  if (route.page === 'country') loadUniversityPage(route.countryId, 1);
  else if (route.universityId) loadUniversityProfile(route.universityId, route.countryId);
}

async function loadDirectory() {
  try {
    state.firebase = await import('./firebase.mjs');
    const remoteCountries = await state.firebase.loadCountryDirectory();
    state.countries = mergeDirectoryRecords(seedCountries, remoteCountries);
  } catch (error) {
    console.error('The live university directory could not be refreshed.', error);
    state.liveDirectoryWarning = 'Live directory updates could not be loaded. Showing the configured pilot directory only; academic content remains unavailable.';
  }
  render();
  loadRouteData();
}

window.addEventListener('hashchange', () => {
  state.universitySearch = '';
  render();
  loadRouteData();
});
render();
loadDirectory();
