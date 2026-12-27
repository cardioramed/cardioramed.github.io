const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  const directory = await import('../universities/assets/directory.mjs');
  const { escapeHtml } = await import('../universities/admin/escape-html.mjs');
  const catalog = await import('../universities/data/catalog.mjs');
  const adminEntry = fs.readFileSync(path.join(__dirname, '../universities/admin/admin.mjs'), 'utf8');
  const adminAdapter = fs.readFileSync(path.join(__dirname, '../universities/admin/admin-firebase.mjs'), 'utf8');
  const firestoreRules = fs.readFileSync(path.join(__dirname, '../firestore.rules'), 'utf8');
  const firestoreAdapter = fs.readFileSync(path.join(__dirname, '../universities/assets/firebase.mjs'), 'utf8');
  const appEntry = fs.readFileSync(path.join(__dirname, '../universities/assets/app.mjs'), 'utf8');
  assert.ok(fs.existsSync(path.join(__dirname, '../universities/admin/admin-firebase.mjs')));
  assert.match(adminEntry, /from '\.\/admin-firebase\.mjs'/, 'the admin entry imports its Firebase adapter');
  assert.match(adminAdapter, /academicCollection/, 'the admin adapter exports its academic-record collection');
  assert.match(adminEntry, /searchUniversityOptions/, 'admin university selectors search with bounded pages');
  assert.doesNotMatch(firestoreAdapter, /export async function loadUniversityDirectory\(/, 'university selection does not use a fixed-size directory load');
  assert.match(firestoreAdapter, /orderBy\('searchName'\)/, 'university selector search uses the normalized name index');
  assert.match(firestoreAdapter, /searchName: String\(fields\.officialName/, 'university saves maintain normalized search names');
  assert.match(firestoreAdapter, /availableUniversityCount\s*=\s*snapshot\.exists\(\)/, 'country metadata saves preserve the transactionally current count');
  assert.match(appEntry, /state\.firebase\.loadUniversities/, 'country pages use Firestore cursor pagination');
  assert.match(firestoreAdapter, /where\('status', '==', 'available'\)/, 'student academic queries constrain available records');
  assert.match(firestoreAdapter, /where\('rightsStatus', '==', 'approved'\)/, 'student academic queries constrain approved rights');
  assert.match(adminEntry, /permissionStatus !== 'expired'/, 'expired rights can preserve an elapsed expiration date');
  assert.match(firestoreRules, /function universityHasPublishableCourse/);
  assert.match(firestoreRules, /universityHasPublishableCourse\(universityId, request\.resource\.data\.activationCourseId\)/);
  assert.match(firestoreRules, /function validContentSource/);
  assert.match(firestoreRules, /request\.resource\.data\.entityType == resource\.data\.entityType/, 'academic entity types remain immutable');

  const egypt = catalog.seedCountries.find((country) => country.id === 'EG');
  const pilot = catalog.seedUniversities.find((university) => university.id === 'ain-shams');
  assert.equal(egypt.supported, true);
  assert.equal(egypt.availableUniversityCount, 0, 'the pilot is not yet curriculum-available');
  assert.equal(pilot.countryId, egypt.id);
  assert.equal(pilot.status, 'under-development');
  assert.deepEqual(pilot.availableAcademicYears, []);
  assert.deepEqual(
    directory.mergePilotFallback([], pilot, { ...pilot, status: 'under-development' }, 'available', 12),
    [],
    'a live pilot excluded by the current status filter is not reintroduced from the stale seed'
  );
  assert.deepEqual(
    directory.mergePilotFallback([], pilot, null, 'under-development', 12),
    [pilot],
    'the configured pilot appears from static fallback data when no live record exists'
  );

  assert.deepEqual(
    directory.filterCountries(catalog.seedCountries, 'egypt').map((country) => country.id),
    ['EG'],
    'country search is case-insensitive'
  );
  assert.deepEqual(
    directory.filterCountries(catalog.seedCountries, '', 'Asia', 'coming-soon').map((country) => country.id),
    ['JO', 'SA'],
    'region and availability filters combine'
  );
  assert.deepEqual(
    directory.filterUniversities(catalog.seedUniversities, 'ain', 'under-development').map((university) => university.id),
    ['ain-shams']
  );

  assert.deepEqual(directory.parseUniversityRoute('#/'), { page: 'directory' });
  assert.deepEqual(directory.parseUniversityRoute('#/university/ain-shams'), { page: 'directory' });
  assert.deepEqual(directory.parseUniversityRoute('#/country/EG'), { page: 'country', countryId: 'EG' });
  assert.deepEqual(directory.parseUniversityRoute('#/country/EG/university/ain-shams'), {
    page: 'university', countryId: 'EG', universityId: 'ain-shams'
  });
  assert.deepEqual(directory.parseUniversityRoute('#/country/EG/university/ain-shams/workspace'), {
    page: 'workspace', countryId: 'EG', universityId: 'ain-shams'
  });
  assert.deepEqual(directory.parseUniversityRoute('#/country/%'), { page: 'directory' });
  assert.equal(escapeHtml(`<script attr="x">&'`), '&lt;script attr=&quot;x&quot;&gt;&amp;&#39;');

  const merged = directory.mergeDirectoryRecords(catalog.seedCountries, [
    { id: 'EG', name: 'Arab Republic of Egypt', displayOrder: 1 },
    { id: 'JP', name: 'Japan', displayOrder: 6, supported: false }
  ]);
  assert.equal(merged.find((country) => country.id === 'EG').flag, '🇪🇬');
  assert.equal(merged.find((country) => country.id === 'EG').name, 'Arab Republic of Egypt');
  assert.ok(merged.some((country) => country.id === 'JP'));

  assert.deepEqual(directory.paginate(catalog.seedCountries, 2, 2), {
    items: catalog.seedCountries.slice(2, 4), currentPage: 2, pageCount: 3
  });
  console.log('University directory checks passed.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
