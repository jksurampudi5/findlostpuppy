import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadModule } from './test_harness.mjs';

function makeStorageMock(initial = {}) {
  const store = new Map([
    ['findlostpuppy_master_photo_reset_v5', 'true'],
    ...Object.entries(initial).map(([k, v]) => [k, String(v)]),
  ]);
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, val) {
      store.set(key, String(val));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    _dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

function loadValidator() {
  const phoneValidator = loadModule('src/utils/phoneValidator.ts');
  return loadModule('src/utils/indianRegionValidator.ts', {
    mocks: {
      './phoneValidator': phoneValidator,
    },
  });
}

function loadAuthModule({ localStorageMock } = {}) {
  const validator = loadValidator();
  const phoneValidator = loadModule('src/utils/phoneValidator.ts');
  const firebaseAuthMocks = {
    onAuthStateChanged: () => () => {},
    GoogleAuthProvider: class {
      setCustomParameters() {}
      static credential(idToken) { return { idToken }; }
    },
    browserLocalPersistence: {},
    signInWithPopup: async () => ({}),
    signInWithCredential: async () => ({}),
    setPersistence: async () => {},
    signOut: async () => {},
    updateProfile: async () => {},
  };

  return loadModule('src/services/authService.ts', {
    mocks: {
      'firebase/auth': firebaseAuthMocks,
      '@capacitor/core': { Capacitor: { isNativePlatform: () => false } },
      '@capacitor-firebase/authentication': { FirebaseAuthentication: {} },
      './firebaseConfig': { auth: null, isFirebaseConfigured: () => false },
      './firebaseSyncService': { firebaseSyncService: { syncUserProfile: async () => {} } },
      '../utils/phoneValidator': phoneValidator,
      '../utils/indianRegionValidator': validator,
      './activityAuditService': { activityAuditService: { logActivity: () => {} } },
    },
    globals: {
      localStorage: localStorageMock ?? makeStorageMock(),
      window: { dispatchEvent: () => {} },
      CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    },
  });
}

function loadStorageService({ localStorageMock, activeUser = null, isReviewer = false, env = {} } = {}) {
  const validator = loadValidator();
  const phoneValidator = loadModule('src/utils/phoneValidator.ts');
  const ls = localStorageMock ?? makeStorageMock();
  return loadModule('src/services/storageService.ts', {
    env,
    mocks: {
      './consentService': { consentService: { hasAcceptedCurrentConsent: () => true } },
      './firebaseConfig': { isFirebaseConfigured: () => false },
      './authService': {
        authService: {
          getCurrentUser: () => activeUser,
          isReviewer: () => isReviewer,
          isAdmin: () => Boolean(activeUser?.isAdmin),
        },
      },
      './firebaseSyncService': {
        firebaseSyncService: {
          isConfigured: () => false,
          deleteUserAsAdmin: async () => true,
          syncUserProfile: async () => {},
          syncOwnerProfile: async () => {},
        },
      },
      './cloudinaryService': { cloudinaryService: {} },
      './storageBucketService': {
        storageBucketService: {},
        isUploadablePhoto: () => false,
        isCloudinaryUrl: (url) => Boolean(url && url.includes('cloudinary.com')),
      },
      './activityAuditService': { activityAuditService: { logActivity: () => {} } },
      '../utils/dogPhotoHelper': {
        resolveGenericMediaUrl: (u) => u || '',
        isPetPhotoUrl: () => false,
        isValidOwnerPhoto: (url) => Boolean(url && url.includes('cloudinary.com')),
      },
      '../utils/privacyUtils': {
        sanitizeText: (s) => s || '',
        sanitizeProfileLanguage: (p) => p,
        isValidOwnerPhoto: (url) => Boolean(url && url.includes('cloudinary.com')),
      },
      '../utils/indianRegionValidator': validator,
      '../utils/phoneValidator': phoneValidator,
      '../assets/abullu.jpg': 'abullu.jpg',
      '../assets/sonu.jpg': 'sonu.jpg',
    },
    globals: {
      localStorage: ls,
      setInterval: () => 0,
      clearInterval: () => {},
      setTimeout: () => 0,
      clearTimeout: () => {},
      window: {
        dispatchEvent: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    },
  });
}

test('1. Normal Indian user passes residency validation', () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'ind-1',
    email: 'indian.parent@gmail.com',
    name: 'Ravi Kumar',
    phone: '9848012399',
    state: 'Andhra Pradesh',
    district: 'Krishna',
    city: 'Vijayawada',
    latitude: 16.5062,
    longitude: 80.648,
  });
  assert.equal(res.isNonIndian, false, res.reason);
});

test('2. Normal foreign user is flagged as foreign_location', () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'for-1',
    email: 'visitor@gmail.com',
    name: 'John Doe',
    phone: '4155551234',
    state: 'California',
    city: 'Mountain View',
    latitude: 37.3861,
    longitude: -122.0839,
  });
  assert.equal(res.isNonIndian, true);
  assert.equal(res.category, 'foreign_location');
});

test('3. Reviewer outside India passes residency & Firebase custom-claim compliance', async () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'rev-1',
    email: 'appreview@gmail.com',
    name: 'Play Reviewer',
    state: 'California',
    city: 'Mountain View',
    latitude: 37.3861,
    longitude: -122.0839,
    isReviewer: true,
  });
  assert.equal(res.isNonIndian, false, res.reason);
  assert.equal(res.reason, 'Verified App Reviewer');

  const { resolveReviewerClaim, checkIndianCompliance, mapFirebaseUser } = loadAuthModule();
  const fakeFbReviewer = {
    uid: 'rev-uid-1',
    email: 'appreview@gmail.com',
    displayName: 'Play Reviewer',
    metadata: {},
    getIdTokenResult: async () => ({ claims: { reviewer: true } }),
  };
  const hasClaim = await resolveReviewerClaim(fakeFbReviewer);
  assert.equal(hasClaim, true);
  assert.equal(checkIndianCompliance(fakeFbReviewer, hasClaim).compliant, true);

  const mapped = mapFirebaseUser(fakeFbReviewer, undefined, { isReviewer: hasClaim });
  assert.equal(mapped.isReviewer, true);
  assert.equal(mapped.isAdmin, false);
});

test('4. Reviewer without an Indian phone number passes residency and owner onboarding check', () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'rev-2',
    email: 'reviewer.test@gmail.com',
    phone: '',
    isReviewer: true,
  });
  assert.equal(res.isNonIndian, false, res.reason);

  const ls = makeStorageMock({
    findlostpuppy_profiles_v1: JSON.stringify([
      {
        id: 'rev-2',
        userId: 'rev-2',
        fullName: 'Google Reviewer',
        phone: '',
        email: 'reviewer.test@gmail.com',
        photo: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
      },
    ]),
  });
  const { storageService } = loadStorageService({ localStorageMock: ls, isReviewer: true });
  const prof = storageService.getOwnerProfileByUserId('rev-2', 'reviewer.test@gmail.com');
  assert.equal(storageService.hasCompletedOwnerProfile('rev-2', 'reviewer.test@gmail.com', true), true, JSON.stringify(prof));
  assert.equal(storageService.hasCompletedOwnerProfile('rev-2', 'reviewer.test@gmail.com', false), false);
  assert.equal(storageService.hasCompletedLocation('rev-2', 'reviewer.test@gmail.com', true), true);
});

test('5. Administrator is exempt from residency blocks and cannot be escalated from localStorage', () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'admin-1',
    email: 'jksurampudi5@gmail.com',
    isAdmin: true,
  });
  assert.equal(res.isNonIndian, false, res.reason);

  // Tampered localStorage with isReviewer: true must NOT grant reviewer access
  const ls = makeStorageMock({
    findlostpuppy_active_user: JSON.stringify({
      id: 'attacker-1',
      email: 'attacker@gmail.com',
      name: 'Attacker',
      isReviewer: true,
      isAdmin: false,
    }),
  });
  const { authService } = loadAuthModule({ localStorageMock: ls });
  assert.equal(authService.isReviewer(), false);
  assert.equal(authService.isAdmin(), false);
});

test('6. Unverified account is flagged unverified, NOT blocked on auth compliance, and excluded from purge', () => {
  const { evaluateUserIndianResidency } = loadValidator();
  const res = evaluateUserIndianResidency({
    id: 'unv-1',
    email: 'newuser@gmail.com',
    phone: '',
    state: '',
    city: '',
  });
  assert.equal(res.isNonIndian, true);
  assert.equal(res.category, 'unverified');

  const ls = makeStorageMock({
    findlostpuppy_users_v1: JSON.stringify([
      { id: 'unv-1', email: 'newuser@gmail.com', name: 'New User', createdAt: '2026-12-21T00:00:00Z' },
    ]),
    findlostpuppy_owner_profiles_v1: JSON.stringify([
      { id: 'unv-1', userId: 'unv-1', fullName: 'New User', phone: '', email: 'newuser@gmail.com' },
    ]),
  });
  const { checkIndianCompliance } = loadAuthModule({ localStorageMock: ls });
  assert.equal(
    checkIndianCompliance({ uid: 'unv-1', email: 'newuser@gmail.com', displayName: 'New User' }, false).compliant,
    true
  );

  const { storageService } = loadStorageService({
    localStorageMock: ls,
    env: { VITE_REVIEWER_EMAIL: 'reviewer@gmail.com' },
  });
  const purge = storageService.purgeNonIndianUsers();
  assert.equal(purge.purgedCount, 0);
  assert.deepEqual(purge.purgedEmails, []);
});

test('7. Known test-bot email is blocked for normal users but exempted for verified reviewer', () => {
  const { isKnownTestBotAccount } = loadValidator();
  assert.equal(isKnownTestBotAccount('playtest1@gmail.com', 'Test'), true);
  assert.equal(isKnownTestBotAccount('appreview@gmail.com', 'Reviewer', false), true);
  assert.equal(isKnownTestBotAccount('appreview@gmail.com', 'Reviewer', true), false);
});

test('8, 9, 10. Purge maps each ID to its own email, protects reviewer/admin/unverified, and creates exact tombstones', () => {
  const ls = makeStorageMock({
    findlostpuppy_registered_users_v1: JSON.stringify([
      { id: 'admin-uid', email: 'jksurampudi5@gmail.com', name: 'Admin', isAdmin: true, createdAt: '2026-01-01T00:00:00Z' },
      { id: 'rev-uid', email: 'reviewer@gmail.com', name: 'Reviewer', isReviewer: true, createdAt: '2026-01-01T00:00:00Z' },
      { id: 'ind-uid', email: 'indian@gmail.com', name: 'Indian User', phone: '9848012399', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'unv-uid', email: 'unverified@gmail.com', name: 'Unverified User', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'for-1', email: 'foreign1@gmail.com', name: 'Foreign One', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'for-2', email: 'foreign2@gmail.com', name: 'Foreign Two', createdAt: '2026-01-01T00:00:00Z' },
    ]),
    findlostpuppy_profiles_v1: JSON.stringify([
      { id: 'rev-uid', userId: 'rev-uid', fullName: 'Reviewer', email: 'reviewer@gmail.com', state: 'California', city: 'Mountain View', latitude: 37.38, longitude: -122.08 },
      { id: 'ind-uid', userId: 'ind-uid', fullName: 'Indian User', email: 'indian@gmail.com', phone: '9848012399', state: 'Andhra Pradesh', district: 'Krishna', city: 'Vijayawada', latitude: 16.5, longitude: 80.6 },
      { id: 'unv-uid', userId: 'unv-uid', fullName: 'Unverified User', email: 'unverified@gmail.com', phone: '' },
      { id: 'for-1', userId: 'for-1', fullName: 'Foreign One', email: 'foreign1@gmail.com', state: 'California', city: 'San Jose', latitude: 37.33, longitude: -121.88 },
      { id: 'for-2', userId: 'for-2', fullName: 'Foreign Two', email: 'foreign2@gmail.com', state: 'Texas', city: 'Austin', latitude: 30.26, longitude: -97.74 },
    ]),
  });

  const { storageService } = loadStorageService({
    localStorageMock: ls,
    env: { VITE_REVIEWER_EMAIL: 'reviewer@gmail.com' },
  });
  const deleteCalls = [];
  const originalDelete = storageService.deleteUserAsAdmin.bind(storageService);
  storageService.deleteUserAsAdmin = (id, email) => {
    deleteCalls.push({ id, email });
    return originalDelete(id, email);
  };

  const result = storageService.purgeNonIndianUsers();
  assert.equal(result.purgedCount, 2, JSON.stringify({ result, deleteCalls }));
  assert.deepEqual(result.purgedEmails.sort(), ['foreign1@gmail.com', 'foreign2@gmail.com']);

  // Verify each ID was paired strictly with its own email (never shared first-email lookup)
  assert.deepEqual(deleteCalls, [
    { id: 'for-1', email: 'foreign1@gmail.com' },
    { id: 'for-2', email: 'foreign2@gmail.com' },
  ]);

  // Verify tombstones only contain foreign1 and foreign2
  const deletedEmails = JSON.parse(ls.getItem('findlostpuppy_deleted_user_emails_v1') || '[]');
  assert.deepEqual(deletedEmails.sort(), ['foreign1@gmail.com', 'foreign2@gmail.com']);
  assert.equal(deletedEmails.includes('reviewer@gmail.com'), false);
  assert.equal(deletedEmails.includes('jksurampudi5@gmail.com'), false);
  assert.equal(deletedEmails.includes('indian@gmail.com'), false);
  assert.equal(deletedEmails.includes('unverified@gmail.com'), false);

  // Verify remaining profiles in findlostpuppy_profiles_v1
  const remainingProfiles = JSON.parse(ls.getItem('findlostpuppy_profiles_v1') || '[]').map((p) => p.id);
  assert.deepEqual(remainingProfiles.sort(), ['ind-uid', 'rev-uid', 'unv-uid']);

  // Verify second purge is idempotent (no duplicate deletions)
  const second = storageService.purgeNonIndianUsers();
  assert.equal(second.purgedCount, 0);
});
