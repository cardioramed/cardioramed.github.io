import { universityStatuses } from '../data/catalog.mjs';
import {
  academicCollection,
  auth,
  doc,
  getAcademicRecord,
  getDoc,
  getUniversityRecord,
  hasRightsApprovedCourse,
  loadCountryAdminPage,
  loadCountryDirectory,
  loadUniversityDirectoryPage,
  onAuthStateChanged,
  saveCountryRecord,
  saveUniversityProfile,
  searchUniversityOptions,
  serverTimestamp,
  setDoc,
  sourceCollection,
  Timestamp
} from './admin-firebase.mjs';
import { escapeHtml } from './escape-html.mjs';
import { getIdTokenResult } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

const status = document.getElementById('adminStatus');
const denied = document.getElementById('adminDenied');
const workspace = document.getElementById('adminWorkspace');
const countryForm = document.getElementById('countryForm');
const universityForm = document.getElementById('universityForm');
const academicForm = document.getElementById('academicForm');
const sourceForm = document.getElementById('sourceForm');
const state = {
  isAdmin: false,
  countries: [],
  universities: [],
  countryDirectory: [],
  countryPage: 1,
  universityPage: 1,
  countryCursors: { 1: null },
  universityCursors: { 1: null },
  countryHasNext: false,
  universityHasNext: false
};

function showStatus(message, type = 'info') {
  status.className = `notice notice-${type}`;
  status.textContent = message;
}

function safeId(value) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function selectedChecks(form) {
  return {
    read: form.elements.readPermitted.checked,
    aiProcessing: form.elements.aiProcessingPermitted.checked,
    redistribution: form.elements.redistributionPermitted.checked
  };
}

function loadSelectOptions() {
  const countryOptions = state.countryDirectory.map((country) => `<option value="${escapeHtml(country.id)}">${escapeHtml(country.name)} (${escapeHtml(country.id)})</option>`).join('');
  universityForm.elements.countryId.innerHTML = '<option value="">Choose a country</option>' + countryOptions;
}

const universitySearchStates = new WeakMap();

async function loadUniversitySuggestions(input, append = false) {
  const search = input.value.trim();
  const suggestions = input.parentElement.querySelector('[data-university-suggestions]');
  if (!suggestions || search.length < 2 || safeId(search)) {
    if (suggestions) suggestions.hidden = true;
    return;
  }

  const previous = universitySearchStates.get(input);
  const cursor = append && previous?.search === search ? previous.cursor : null;
  if (append && !cursor) return;
  try {
    const result = await searchUniversityOptions(search, cursor, 12);
    const items = append && previous?.search === search
      ? [...previous.items, ...result.items]
      : result.items;
    universitySearchStates.set(input, {
      search,
      items,
      cursor: result.cursor,
      hasMore: result.hasMore
    });
    suggestions.innerHTML = items.map((university) => `<button class="university-suggestion" type="button" role="option" data-university-option="${escapeHtml(university.id)}"><strong>${escapeHtml(university.officialName)}</strong><small>${escapeHtml(university.id)}</small></button>`).join('')
      + (result.hasMore ? '<button class="university-suggestion-more" type="button" data-university-more>Show more matches</button>' : '')
      || '<span class="university-suggestion-empty">No university matches. Enter its configured ID to continue.</span>';
    suggestions.hidden = false;
  } catch (error) {
    console.error('University search could not be loaded.', error);
    suggestions.innerHTML = '<span class="university-suggestion-empty">University search is unavailable. You can enter a configured university ID.</span>';
    suggestions.hidden = false;
  }
}

document.querySelectorAll('[data-university-search]').forEach((input) => {
  let searchTimer;
  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const suggestions = input.parentElement.querySelector('[data-university-suggestions]');
    if (suggestions) suggestions.hidden = true;
    universitySearchStates.delete(input);
    searchTimer = setTimeout(() => loadUniversitySuggestions(input), 250);
  });
  input.addEventListener('focus', () => loadUniversitySuggestions(input));
  input.parentElement.querySelector('[data-university-suggestions]')?.addEventListener('click', (event) => {
    const option = event.target.closest('[data-university-option]');
    if (option) {
      input.value = option.dataset.universityOption;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.parentElement.querySelector('[data-university-suggestions]').hidden = true;
      return;
    }
    if (event.target.closest('[data-university-more]')) loadUniversitySuggestions(input, true);
  });
});

function setFormValues(form, values) {
  for (const [key, value] of Object.entries(values)) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    if (field.type === 'checkbox') field.checked = value === true;
    else field.value = value == null ? '' : String(value);
  }
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function renderCountryRows() {
  const body = document.getElementById('countryRows');
  body.innerHTML = state.countries.length ? state.countries.map((country) => `<tr><td>${escapeHtml(country.flag || '🌐')} ${escapeHtml(country.name)} <small>${escapeHtml(country.id)}</small></td><td>${country.supported ? 'Launch country' : 'Expansion planned'}</td><td>${escapeHtml(country.region)}</td><td><button class="text-link" type="button" data-edit-country="${escapeHtml(country.id)}">Edit</button></td></tr>`).join('') : '<tr><td colspan="4">No country records on this page.</td></tr>';
  body.querySelectorAll('[data-edit-country]').forEach((button) => button.addEventListener('click', () => {
    const country = state.countries.find((item) => item.id === button.dataset.editCountry);
    if (country) setFormValues(countryForm, { ...country, id: country.id });
  }));
}

function renderUniversityRows() {
  const body = document.getElementById('universityRows');
  body.innerHTML = state.universities.length ? state.universities.map((university) => {
    const country = state.countryDirectory.find((item) => item.id === university.countryId);
    const label = universityStatuses.find((item) => item.id === university.status)?.label || escapeHtml(university.status);
    return `<tr><td>${escapeHtml(university.officialName)}<small>${escapeHtml(university.id)}</small></td><td>${escapeHtml(country?.name || university.countryId)}</td><td>${label}</td><td><button class="text-link" type="button" data-edit-university="${escapeHtml(university.id)}">Edit</button></td></tr>`;
  }).join('') : '<tr><td colspan="4">No university records on this page.</td></tr>';
  body.querySelectorAll('[data-edit-university]').forEach((button) => button.addEventListener('click', () => {
    const university = state.universities.find((item) => item.id === button.dataset.editUniversity);
    if (university) setFormValues(universityForm, { ...university, id: university.id });
  }));
}

async function loadAdminDirectories() {
  const [countryPage, universityPage, allCountries] = await Promise.all([
    loadCountryAdminPage(state.countryCursors[state.countryPage]),
    loadUniversityDirectoryPage(state.universityCursors[state.universityPage]),
    loadCountryDirectory()
  ]);
  state.countries = countryPage.items;
  state.universities = universityPage.items;
  state.countryDirectory = allCountries;
  state.countryHasNext = countryPage.hasMore;
  state.universityHasNext = universityPage.hasMore;
  if (!state.countryDirectory.length) {
    state.countryDirectory = [{ id: 'EG', name: 'Egypt', isoCode: 'EG', flag: '🇪🇬', region: 'Africa', supported: true, displayOrder: 1 }];
  }
  if (state.countryPage === 1 && !state.countries.length) state.countries = state.countryDirectory;
  if (state.universityPage === 1 && !state.universities.length) {
    state.universities = [{
      id: 'ain-shams', countryId: 'EG', officialName: 'Ain Shams University',
      status: 'under-development', description: 'Initial pilot; curriculum not yet available.',
      academicSystemInfo: 'Not configured', facultyProgramAvailability: 'Not configured',
      availableAcademicYears: [], displayOrder: 1
    }];
  }
  if (countryPage.cursor) state.countryCursors[state.countryPage + 1] = countryPage.cursor;
  if (universityPage.cursor) state.universityCursors[state.universityPage + 1] = universityPage.cursor;
  loadSelectOptions();
  renderCountryRows();
  renderUniversityRows();
  document.getElementById('countryPageLabel').textContent = `Page ${state.countryPage}`;
  document.getElementById('universityPageLabel').textContent = `Page ${state.universityPage}`;
  document.getElementById('countryPrev').disabled = state.countryPage <= 1;
  document.getElementById('countryNext').disabled = !state.countryHasNext;
  document.getElementById('universityPrev').disabled = state.universityPage <= 1;
  document.getElementById('universityNext').disabled = !state.universityHasNext;
}

function countryFlag(isoCode) {
  return [...isoCode.toUpperCase()].map((letter) => String.fromCodePoint(letter.charCodeAt(0) + 127397)).join('');
}

countryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.isAdmin) return;
  const values = new FormData(countryForm);
  const id = String(values.get('id') || '').toUpperCase();
  const name = String(values.get('name') || '').trim();
  const region = String(values.get('region') || '').trim();
  if (!/^[A-Z]{2}$/.test(id) || !name || !region) return showStatus('Enter a valid ISO alpha-2 country code, country name, and region.', 'warning');
  const fields = {
    name,
    isoCode: id,
    flag: String(values.get('flag') || '').trim() || countryFlag(id),
    region,
    supported: countryForm.elements.supported.checked,
    displayOrder: Number(values.get('displayOrder'))
  };
  try {
    await saveCountryRecord(id, fields);
    showStatus(`Country ${name} saved.`, 'success');
    state.countryPage = 1;
    state.countryCursors = { 1: null };
    await loadAdminDirectories();
  } catch (error) {
    console.error('Country record could not be saved.', error);
    showStatus('Country record could not be saved. Check your connection and administrator permissions.', 'error');
  }
});

universityForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.isAdmin) return;
  const values = new FormData(universityForm);
  const id = String(values.get('id') || '').trim();
  const countryId = String(values.get('countryId') || '').trim();
  const officialName = String(values.get('officialName') || '').trim();
  if (!safeId(id) || !state.countryDirectory.some((country) => country.id === countryId) || !officialName) {
    return showStatus('Enter a valid university ID, choose a configured country, and provide its official name.', 'warning');
  }
  const statusValue = String(values.get('status') || 'coming-soon');
  const activationCourseId = String(values.get('activationCourseId') || '').trim();
  const fields = {
    countryId,
    officialName,
    status: statusValue,
    integrationStatus: statusValue,
    description: String(values.get('description') || '').trim(),
    academicSystemInfo: String(values.get('academicSystemInfo') || '').trim(),
    facultyProgramAvailability: String(values.get('facultyProgramAvailability') || 'Not configured').trim(),
    availableAcademicYears: String(values.get('availableAcademicYears') || '').split(',').map((item) => item.trim()).filter(Boolean),
    activationCourseId,
    displayOrder: Number(values.get('displayOrder')),
    updatedAt: serverTimestamp()
  };
  try {
    if (statusValue === 'available') {
      if (!fields.availableAcademicYears.length) return showStatus('A university cannot be marked available until verified academic years are configured.', 'warning');
      if (!safeId(activationCourseId) || !await hasRightsApprovedCourse(id, activationCourseId)) {
        return showStatus('Choose an available course with current approved read and distribution rights before enabling this university.', 'warning');
      }
    }
    await saveUniversityProfile(id, countryId, fields);
    showStatus(`University profile ${officialName} saved. This does not imply a partnership or curriculum availability.`, 'success');
    state.universityPage = 1;
    state.universityCursors = { 1: null };
    await loadAdminDirectories();
  } catch (error) {
    console.error('University profile could not be saved.', error);
    showStatus('University profile could not be saved. Check the country selection, connection, and administrator permissions.', 'error');
  }
});

academicForm.elements.entityType.addEventListener('change', () => {
  academicForm.elements.parentId.placeholder = academicForm.elements.entityType.value === 'faculty'
    ? 'For a faculty, use the university ID'
    : 'ID of the immediate parent academic record';
});

academicForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.isAdmin) return;
  const values = new FormData(academicForm);
  const universityId = String(values.get('universityId') || '');
  const recordId = String(values.get('id') || '').trim();
  const entityType = String(values.get('entityType') || '');
  const parentId = String(values.get('parentId') || '').trim();
  if (!safeId(universityId) || !safeId(recordId) || !parentId) return showStatus('Choose a listed university and enter valid record and parent IDs.', 'warning');
  if (entityType === 'faculty' ? parentId !== universityId : !safeId(parentId)) {
    return showStatus(entityType === 'faculty' ? 'A faculty record must use its university ID as its parent.' : 'Enter a valid parent record ID.', 'warning');
  }
  try {
    const university = await getUniversityRecord(universityId);
    if (!university) return showStatus('That university ID is not configured. Choose a search result or create the university profile first.', 'warning');
    let parentRecord = null;
    if (entityType === 'faculty') {
      parentRecord = { id: university.id, entityType: 'university' };
    } else {
      parentRecord = await getAcademicRecord(universityId, parentId);
    }
    const parentTypes = {
      academic_program: 'faculty',
      academic_year: 'academic_program',
      semester: 'academic_year',
      course: 'semester',
      module: 'course',
      topic: 'module',
      learning_objective: 'topic'
    };
    const expectedParentType = entityType === 'faculty' ? 'university' : parentTypes[entityType];
    if (!parentRecord || parentRecord.entityType !== expectedParentType) {
      return showStatus(`The parent ID must refer to an existing ${expectedParentType || 'academic'} record in this university.`, 'warning');
    }
    const rightsStatus = String(values.get('rightsStatus') || 'pending-verification');
    const permissions = selectedChecks(academicForm);
    const contentSourceId = String(values.get('contentSourceId') || '').trim();
    if (contentSourceId && !safeId(contentSourceId)) return showStatus('Rights record ID must use lowercase letters, numbers, and hyphens.', 'warning');
    if (String(values.get('status')) === 'available') {
      if (rightsStatus !== 'approved' || !permissions.read || !permissions.redistribution || !contentSourceId) {
        return showStatus('Publishing requires approved source rights, read permission, redistribution permission, and one rights record.', 'warning');
      }
      const source = await getDoc(doc(sourceCollection(universityId), contentSourceId));
      const sourceData = source.exists() ? source.data() : null;
      const expiryIsPast = sourceData?.expiresAt && sourceData.expiresAt.toMillis() <= Date.now();
      if (!sourceData || sourceData.permissionStatus !== 'approved' || !sourceData.permissions?.read
        || !sourceData.permissions?.redistribution || (permissions.aiProcessing && !sourceData.permissions?.aiProcessing) || expiryIsPast) {
        return showStatus(`Rights record “${contentSourceId}” is not currently approved for the requested permissions. Do not publish this academic record.`, 'warning');
      }
    }
    const record = {
      id: recordId,
      universityId,
      countryId: university.countryId,
      entityType,
      parentId,
      parentType: expectedParentType,
      title: String(values.get('title') || '').trim(),
      status: String(values.get('status') || 'draft'),
      displayOrder: Number(values.get('displayOrder')),
      rightsStatus,
      permissions,
      distributionPermitted: permissions.redistribution,
      contentSourceId,
      attributionRequirements: String(values.get('attributionRequirements') || '').trim(),
      updatedAt: serverTimestamp()
    };
    if (!record.title) return showStatus('Provide a name or title for this academic record.', 'warning');
    await setDoc(doc(academicCollection(universityId), recordId), record, { merge: true });
    showStatus(`Academic ${entityType.replace('_', ' ')} record saved under ${university.officialName}.`, 'success');
    academicForm.reset();
  } catch (error) {
    console.error('Academic record could not be saved.', error);
    showStatus('Academic record could not be saved. Check its parent, rights metadata, and administrator permissions.', 'error');
  }
});

sourceForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.isAdmin) return;
  const values = new FormData(sourceForm);
  const universityId = String(values.get('universityId') || '');
  const id = String(values.get('id') || '').trim();
  if (!safeId(universityId) || !safeId(id)) {
    return showStatus('Choose a listed university and enter a valid source record ID.', 'warning');
  }
  const permissions = selectedChecks(sourceForm);
  const permissionStatus = String(values.get('permissionStatus') || 'pending-verification');
  const expirationDate = String(values.get('expirationDate') || '');
  if (permissionStatus === 'approved' && (!permissions.read || !values.get('licenseType') || !values.get('sourceOwner'))) {
    return showStatus('Approved permission records require read permission, a named owner, and a documented license type.', 'warning');
  }
  if (permissionStatus !== 'expired' && expirationDate && new Date(expirationDate + 'T23:59:59Z').getTime() <= Date.now()) {
    return showStatus('This expiration date has passed. Use the Expired permission status instead.', 'warning');
  }
  if (permissions.redistribution && !String(values.get('permittedUsage') || '').trim()) {
    return showStatus('Document permitted usage before enabling redistribution.', 'warning');
  }
  const record = {
    id,
    sourceName: String(values.get('sourceName') || '').trim(),
    sourceType: String(values.get('sourceType') || '').trim(),
    sourceOwner: String(values.get('sourceOwner') || '').trim(),
    licenseType: String(values.get('licenseType') || '').trim(),
    permissionStatus,
    permittedUsage: String(values.get('permittedUsage') || '').trim(),
    expirationDate,
    expiresAt: expirationDate
      ? Timestamp.fromDate(new Date(expirationDate + 'T23:59:59Z'))
      : null,
    attributionRequirements: String(values.get('attributionRequirements') || '').trim(),
    permissions,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  try {
    if (!await getUniversityRecord(universityId)) {
      return showStatus('That university ID is not configured. Choose a search result or create the university profile first.', 'warning');
    }
    await setDoc(doc(sourceCollection(universityId), id), record, { merge: true });
    showStatus('Content-rights metadata saved. No source file was uploaded, indexed, or processed.', 'success');
    sourceForm.reset();
  } catch (error) {
    console.error('Content-rights record could not be saved.', error);
    showStatus('Content-rights record could not be saved. Check your connection and administrator permissions.', 'error');
  }
});

document.getElementById('countryPrev').addEventListener('click', async () => {
  if (state.countryPage <= 1) return;
  state.countryPage--;
  await refreshCountryPage();
});
document.getElementById('countryNext').addEventListener('click', async () => {
  if (!state.countryHasNext) return;
  await advanceCountryPage();
});
document.getElementById('universityPrev').addEventListener('click', async () => {
  if (state.universityPage <= 1) return;
  state.universityPage--;
  await refreshUniversityPage();
});
document.getElementById('universityNext').addEventListener('click', async () => {
  if (!state.universityHasNext) return;
  await advanceUniversityPage();
});

async function refreshCountryPage() {
  await loadAdminDirectories();
}
async function advanceCountryPage() {
  const previousPage = state.countryPage;
  state.countryPage++;
  try { await refreshCountryPage(); }
  catch (error) {
    state.countryPage = previousPage;
    console.error('Country page could not be loaded.', error);
    showStatus('Could not load the next country page.', 'error');
  }
}
async function refreshUniversityPage() {
  await loadAdminDirectories();
}
async function advanceUniversityPage() {
  const previousPage = state.universityPage;
  state.universityPage++;
  try { await refreshUniversityPage(); }
  catch (error) {
    state.universityPage = previousPage;
    console.error('University page could not be loaded.', error);
    showStatus('Could not load the next university page.', 'error');
  }
}

onAuthStateChanged(auth, async (user) => {
  workspace.hidden = true;
  denied.hidden = true;
  state.isAdmin = false;
  if (!user || !(user.emailVerified || user.providerData.some((provider) => provider.providerId === 'google.com'))) {
    showStatus('Sign in to CardioraMed with a verified account, then return to this page.', 'warning');
    denied.hidden = false;
    return;
  }
  try {
    const token = await getIdTokenResult(user, true);
    if (token.claims.universityAdmin !== true) {
      showStatus('Signed in, but this account does not carry the universityAdmin custom claim. Access remains restricted.', 'warning');
      denied.hidden = false;
      return;
    }
    state.isAdmin = true;
    workspace.hidden = false;
    showStatus('Administrator access confirmed. Writes are still checked by Firestore security rules.', 'success');
    await loadAdminDirectories();
  } catch (error) {
    console.error('Administrator authorization could not be verified.', error);
    state.isAdmin = false;
    workspace.hidden = true;
    showStatus('Administrator data could not be loaded. Management operations are unavailable.', 'error');
    denied.hidden = false;
  }
});
