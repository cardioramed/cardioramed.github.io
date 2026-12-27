import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  startAt,
  endAt,
  Timestamp,
  runTransaction,
  where
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCGQ4nixcgscibTFfwHoQMHS6jmZic68D8',
  authDomain: 'cardioramed.firebaseapp.com',
  projectId: 'cardioramed',
  storageBucket: 'cardioramed.firebasestorage.app',
  messagingSenderId: '637086377479',
  appId: '1:637086377479:web:6cb2d989f426c240c16ca2',
  measurementId: 'G-BT2BN06YSS'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { collection, doc, getDoc, getDocs, limit, onAuthStateChanged, orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, Timestamp, where };

export function countryCollection() {
  return collection(db, 'countries');
}

export function universityCollection() {
  return collection(db, 'universities');
}

export function academicCollection(universityId) {
  return collection(db, 'universities', universityId, 'academicRecords');
}

export function sourceCollection(universityId) {
  return collection(db, 'universities', universityId, 'contentSources');
}

export async function loadCountryDirectory() {
  const result = await getDocs(query(countryCollection(), orderBy('displayOrder'), limit(300)));
  return result.docs.map((snapshot) => ({ id: snapshot.id, ...snapshot.data() }));
}

export async function loadUniversities(countryId, cursor = null, pageSize = 12, status = null) {
  const constraints = [where('countryId', '==', countryId)];
  if (status) constraints.push(where('status', '==', status));
  constraints.push(orderBy('displayOrder'));
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(pageSize + 1));
  const result = await getDocs(query(universityCollection(), ...constraints));
  return {
    items: result.docs.slice(0, pageSize).map((snapshot) => ({ id: snapshot.id, ...snapshot.data() })),
    hasMore: result.docs.length > pageSize,
    cursor: result.docs[Math.min(result.docs.length, pageSize) - 1] || null
  };
}

export async function getUniversityRecord(universityId) {
  const snapshot = await getDoc(doc(universityCollection(), universityId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function loadUniversityDirectoryPage(cursor = null, pageSize = 25) {
  const constraints = [orderBy('displayOrder'), limit(pageSize + 1)];
  if (cursor) constraints.splice(1, 0, startAfter(cursor));
  const result = await getDocs(query(universityCollection(), ...constraints));
  return {
    items: result.docs.slice(0, pageSize).map((snapshot) => ({ id: snapshot.id, ...snapshot.data() })),
    hasMore: result.docs.length > pageSize,
    cursor: result.docs[Math.min(result.docs.length, pageSize) - 1] || null
  };
}

export async function searchUniversityOptions(searchText, cursor = null, pageSize = 12) {
  const search = String(searchText || '').trim().toLocaleLowerCase('en');
  if (search.length < 2) return { items: [], hasMore: false, cursor: null };
  const constraints = [orderBy('searchName')];
  constraints.push(cursor ? startAfter(cursor) : startAt(search));
  constraints.push(endAt(`${search}\uf8ff`), limit(pageSize + 1));
  const result = await getDocs(query(universityCollection(), ...constraints));
  return {
    items: result.docs.slice(0, pageSize).map((snapshot) => ({ id: snapshot.id, ...snapshot.data() })),
    hasMore: result.docs.length > pageSize,
    cursor: result.docs[Math.min(result.docs.length, pageSize) - 1] || null
  };
}

export async function loadCountryAdminPage(cursor = null, pageSize = 25) {
  const constraints = [orderBy('displayOrder'), limit(pageSize + 1)];
  if (cursor) constraints.splice(1, 0, startAfter(cursor));
  const result = await getDocs(query(countryCollection(), ...constraints));
  return {
    items: result.docs.slice(0, pageSize).map((snapshot) => ({ id: snapshot.id, ...snapshot.data() })),
    hasMore: result.docs.length > pageSize,
    cursor: result.docs[Math.min(result.docs.length, pageSize) - 1] || null
  };
}

export async function saveCountryRecord(id, fields) {
  const countryRef = doc(countryCollection(), id);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(countryRef);
    const availableUniversityCount = snapshot.exists()
      ? Number(snapshot.data().availableUniversityCount) || 0
      : 0;
    transaction.set(countryRef, {
      ...fields,
      id,
      availableUniversityCount,
      updatedAt: serverTimestamp()
    }, { merge: true });
  });
}

export async function saveUniversityProfile(id, countryId, fields) {
  const universityRef = doc(universityCollection(), id);
  const targetCountryRef = doc(countryCollection(), countryId);
  await runTransaction(db, async (transaction) => {
    const universitySnapshot = await transaction.get(universityRef);
    const previousCountryId = universitySnapshot.exists() ? universitySnapshot.data().countryId : null;
    const previousCountryRef = previousCountryId && previousCountryId !== countryId
      ? doc(countryCollection(), previousCountryId)
      : targetCountryRef;
    const targetCountrySnapshot = await transaction.get(targetCountryRef);
    const previousCountrySnapshot = previousCountryRef.path === targetCountryRef.path
      ? targetCountrySnapshot
      : await transaction.get(previousCountryRef);
    if (!targetCountrySnapshot.exists() || !previousCountrySnapshot.exists()) {
      throw new Error('Both the selected country and any previous country must exist before saving a university.');
    }

    const wasAvailable = universitySnapshot.exists() && universitySnapshot.data().status === 'available';
    const isAvailable = fields.status === 'available';
    const targetCount = Number(targetCountrySnapshot.data().availableUniversityCount) || 0;
    const previousCount = Number(previousCountrySnapshot.data().availableUniversityCount) || 0;
    const targetDelta = previousCountryRef.path === targetCountryRef.path
      ? Number(isAvailable) - Number(wasAvailable)
      : Number(isAvailable);

    transaction.set(universityRef, {
      ...fields,
      id,
      searchName: String(fields.officialName || '').trim().toLocaleLowerCase('en'),
      updatedAt: serverTimestamp()
    }, { merge: true });
    transaction.update(targetCountryRef, { availableUniversityCount: Math.max(0, targetCount + targetDelta) });
    if (previousCountryRef.path !== targetCountryRef.path && wasAvailable) {
      transaction.update(previousCountryRef, { availableUniversityCount: Math.max(0, previousCount - 1) });
    }
  });
}

export async function hasRightsApprovedCourse(universityId, courseId) {
  const record = await getAcademicRecord(universityId, courseId);
  if (!record
    || record.entityType !== 'course'
    || record.status !== 'available'
    || record.rightsStatus !== 'approved'
    || record.permissions?.read !== true
    || record.permissions?.redistribution !== true
    || record.distributionPermitted !== true
    || !record.contentSourceId) return false;

  const sourceSnapshot = await getDoc(doc(sourceCollection(universityId), record.contentSourceId));
  if (!sourceSnapshot.exists()) return false;
  const source = sourceSnapshot.data();
  const expired = source.expiresAt && source.expiresAt.toMillis() <= Date.now();
  return source.permissionStatus === 'approved'
    && source.permissions?.read === true
    && source.permissions?.redistribution === true
    && (record.permissions?.aiProcessing !== true || source.permissions?.aiProcessing === true)
    && !expired;
}

export async function loadAcademicRecords(universityId, type, parentId, pageSize = 25) {
  if (typeof parentId !== 'string' || !parentId) {
    throw new Error('A parent record ID is required to load academic records.');
  }
  const constraints = [
    where('entityType', '==', type),
    where('parentId', '==', parentId),
    where('status', '==', 'available'),
    where('rightsStatus', '==', 'approved'),
    where('permissions.read', '==', true),
    where('permissions.redistribution', '==', true),
    where('distributionPermitted', '==', true),
    orderBy('displayOrder'),
    limit(pageSize)
  ];
  const result = await getDocs(query(academicCollection(universityId), ...constraints));
  return result.docs.map((snapshot) => ({ id: snapshot.id, ...snapshot.data() }));
}

export async function loadContentSources(universityId, pageSize = 25) {
  const result = await getDocs(query(sourceCollection(universityId), orderBy('sourceName'), limit(pageSize)));
  return result.docs.map((snapshot) => ({ id: snapshot.id, ...snapshot.data() }));
}

export async function parentRecordExists(universityId, parentId) {
  const snapshot = await getDoc(doc(academicCollection(universityId), parentId));
  return snapshot.exists();
}

export async function getAcademicRecord(universityId, recordId) {
  const snapshot = await getDoc(doc(academicCollection(universityId), recordId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}
