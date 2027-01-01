import type {
  User,
  LostReport,
  OwnerProfile,
  Sighting,
  ReportStatus,
  DogProfile,
  ListingReport,
  UserReport,
  BlockedUserRecord,
  ListingReportCategory,
  UserReportCategory,
  AppSuggestion,
  AdoptionPet,
} from '../types';
import { consentService } from './consentService';
import { isFirebaseConfigured } from './firebaseConfig';
import { authService } from './authService';
import { resolveGenericMediaUrl, isPetPhotoUrl, isValidOwnerPhoto } from '../utils/dogPhotoHelper';
import { storageBucketService, isUploadablePhoto, isCloudinaryUrl } from './storageBucketService';
import { normalizeToEnglishText, hasNonLatinScript } from '../utils/indicTransliteration';
import {
  evaluateUserIndianResidency,
  isCoordinatesInsideIndia,
  isKnownNonIndianLocation,
  isVerifiedIndianState,
} from '../utils/indianRegionValidator';


const REPORTS_KEY = 'findlostpuppy_reports_v1';
const SIGHTINGS_KEY = 'findlostpuppy_sightings_v1';
const PROFILES_KEY = 'findlostpuppy_profiles_v1';
const PETS_KEY = 'findlostpuppy_pets_v1';
const ADOPTION_PETS_KEY = 'findlostpuppy_adoption_pets_v1';
const SKIPPED_PET_KEY = 'findlostpuppy_skipped_pets_v1';
const SKIPPED_REPORT_KEY = 'findlostpuppy_skipped_reports_v1';
const LISTING_REPORTS_KEY = 'findlostpuppy_listing_reports_v1';
const USER_REPORTS_KEY = 'findlostpuppy_user_reports_v1';
const BLOCKED_USERS_KEY = 'findlostpuppy_blocked_users_v1';
const USERS_KEY = 'findlostpuppy_registered_users_v1';
const SESSION_KEY = 'findlostpuppy_session_v1';
const DELETED_REPORTS_KEY = 'findlostpuppy_deleted_reports_v1';
const DELETED_PETS_KEY = 'findlostpuppy_deleted_pets_v1';
const DELETED_USERS_KEY = 'findlostpuppy_deleted_users_v1';
const DELETED_USER_EMAILS_KEY = 'findlostpuppy_deleted_user_emails_v1';
const DELETED_SIGHTINGS_KEY = 'findlostpuppy_deleted_sightings_v1';
const SUGGESTIONS_KEY = 'findlostpuppy_suggestions_v1';

const firebaseSyncService = {
  isConfigured: () => isFirebaseConfigured(),
  clearSyncError: async () =>
    (await import('./firebaseSyncService')).firebaseSyncService.clearSyncError(),
  syncUserProfile: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncUserProfile>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncUserProfile(...args),
  syncOwnerProfile: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncOwnerProfile>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncOwnerProfile(...args),
  syncPet: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncPet>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncPet(...args),
  syncLostReport: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncLostReport>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncLostReport(...args),
  syncSighting: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncSighting>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncSighting(...args),
  getStatus: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.getStatus>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.getStatus(...args),
  fetchAllCloudData: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.fetchAllCloudData>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.fetchAllCloudData(...args),
  deleteUserAsAdmin: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deleteUserAsAdmin>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deleteUserAsAdmin(...args),
  deleteSightingAsAdmin: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deleteSightingAsAdmin>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deleteSightingAsAdmin(...args),
  deletePetAsAdmin: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deletePetAsAdmin>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deletePetAsAdmin(...args),
  updatePetSafetyStatus: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.updatePetSafetyStatus>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.updatePetSafetyStatus(...args),
  deleteLostReport: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deleteLostReport>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deleteLostReport(...args),
  deleteUserDataByEmail: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deleteUserDataByEmail>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deleteUserDataByEmail(...args),
  syncSuggestion: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncSuggestion>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncSuggestion(...args),
  syncAdoptionPet: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.syncAdoptionPet>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.syncAdoptionPet(...args),
  deleteAdoptionPet: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.deleteAdoptionPet>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.deleteAdoptionPet(...args),
  fetchAllAdoptionPets: async (...args: Parameters<typeof import('./firebaseSyncService').firebaseSyncService.fetchAllAdoptionPets>) =>
    (await import('./firebaseSyncService')).firebaseSyncService.fetchAllAdoptionPets(...args),
  hardResetAllFirestoreData: async () =>
    (await import('./firebaseSyncService')).firebaseSyncService.hardResetAllFirestoreData(),
};

export const COMMUNITY_BASELINE_ADOPTION_PETS: AdoptionPet[] = [];

export const COMMUNITY_BASELINE_REPORTS: LostReport[] = [];

// Helper to normalize and canonicalize report IDs (e.g. '1788807276098' -> 'lost-1788807276098')
export function normalizeReportId(id: string): string {
  if (!id) return '';
  const clean = id.trim().toLowerCase();
  return clean.startsWith('lost-') ? clean : `lost-${clean}`;
}

// Helper to extract and canonicalize the unique owner email for single-pet deduplication
export function extractReportOwnerEmail(report: LostReport, profiles: OwnerProfile[] = []): string {
  if (!report) return '';
  if (report.contactMechanism?.safeContactEmail && report.contactMechanism.safeContactEmail.includes('@')) {
    return report.contactMechanism.safeContactEmail.toLowerCase().trim();
  }
  if ((report as any)?.ownerEmail && typeof (report as any).ownerEmail === 'string' && (report as any).ownerEmail.includes('@')) {
    return (report as any).ownerEmail.toLowerCase().trim();
  }
  if ((report as any)?.contactEmail && typeof (report as any).contactEmail === 'string' && (report as any).contactEmail.includes('@')) {
    return (report as any).contactEmail.toLowerCase().trim();
  }
  const cleanOwnerId = (report.ownerId || '').replace(/^owner-/, '').toLowerCase().trim();
  if (cleanOwnerId.includes('@')) {
    return cleanOwnerId;
  }
  const matchedProfile = profiles.find(
    (p) =>
      p.userId === report.ownerId ||
      p.userId === cleanOwnerId ||
      p.id === report.ownerId ||
      p.id === `owner-${cleanOwnerId}` ||
      p.id === cleanOwnerId
  );
  if (matchedProfile?.email && matchedProfile.email.includes('@')) {
    return matchedProfile.email.toLowerCase().trim();
  }
  return cleanOwnerId || 'unknown-owner';
}

function sanitizeProfileLanguage(profile: OwnerProfile): OwnerProfile {
  if (!profile) return profile;
  if (profile.streetOrLocality && hasNonLatinScript(profile.streetOrLocality)) {
    profile.streetOrLocality = normalizeToEnglishText(profile.streetOrLocality);
  }
  if ((profile as any).street && hasNonLatinScript((profile as any).street)) {
    (profile as any).street = normalizeToEnglishText((profile as any).street);
  }
  if (profile.city && hasNonLatinScript(profile.city)) {
    profile.city = normalizeToEnglishText(profile.city);
  }
  if (profile.mandalOrMunicipality && hasNonLatinScript(profile.mandalOrMunicipality)) {
    profile.mandalOrMunicipality = normalizeToEnglishText(profile.mandalOrMunicipality);
  }
  if (profile.district && hasNonLatinScript(profile.district)) {
    profile.district = normalizeToEnglishText(profile.district);
  }
  if (profile.state && hasNonLatinScript(profile.state)) {
    profile.state = normalizeToEnglishText(profile.state);
  }
  return profile;
}

class StorageService {
  private reports: LostReport[] = [];
  private sightings: Sighting[] = [];
  private profiles: OwnerProfile[] = [];
  private pets: DogProfile[] = [];
  private skippedPetUserIds: string[] = [];
  private skippedReportUserIds: string[] = [];
  private listingReports: ListingReport[] = [];
  private userReports: UserReport[] = [];
  private blockedUsers: BlockedUserRecord[] = [];
  private deletedReportIds: string[] = [];
  private deletedPetIds: string[] = [];
  private deletedUserIds: string[] = [];
  private deletedUserEmails: string[] = [];
  private deletedSightingIds: string[] = [];
  private suggestions: AppSuggestion[] = [];
  private adoptionPets: AdoptionPet[] = [];
  private isTransactionActive: boolean = false;

  constructor() {
    this.init();
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key && e.key.startsWith('findlostpuppy_')) {
          this.init();
          this.notifyUpdate();
        }
      });

      // Firebase is authoritative at startup. Do not automatically push stale
      // device snapshots back to the cloud after a deletion or reset.
      this.pullFromFirebase().catch(() => {});

      // Periodic cloud background sync (every 20s)
      setInterval(() => {
        if (navigator.onLine) {
          this.pullFromFirebase().catch(() => {});
        }
      }, 20000);
    }
  }

  /**
   * ACID TRANSACTION ENGINE:
   * Executes multi-table mutations atomically. If any assertion or step fails,
   * it automatically rolls back all memory and localStorage snapshots.
   */
  executeTransaction<T>(action: () => T): T {
    if (this.isTransactionActive) {
      // Re-entrant transaction within same execution context
      return action();
    }

    this.isTransactionActive = true;
    const snapshot = {
      reports: JSON.stringify(this.reports),
      sightings: JSON.stringify(this.sightings),
      profiles: JSON.stringify(this.profiles),
      pets: JSON.stringify(this.pets),
      adoptionPets: JSON.stringify(this.adoptionPets),
      skippedPetUserIds: JSON.stringify(this.skippedPetUserIds),
      skippedReportUserIds: JSON.stringify(this.skippedReportUserIds),
      listingReports: JSON.stringify(this.listingReports),
      userReports: JSON.stringify(this.userReports),
      blockedUsers: JSON.stringify(this.blockedUsers),
      deletedReportIds: JSON.stringify(this.deletedReportIds),
      deletedPetIds: JSON.stringify(this.deletedPetIds),
      deletedSightingIds: JSON.stringify(this.deletedSightingIds),
      deletedUserIds: JSON.stringify(this.deletedUserIds),
      deletedUserEmails: JSON.stringify(this.deletedUserEmails),
      suggestions: JSON.stringify(this.suggestions),
    };

    try {
      const result = action();
      // ACID Invariant checks:
      this.enforceIntegrityInvariants();
      // Atomic flush to durable localStorage:
      this.commitAllStorage();
      this.notifyUpdate();
      return result;
    } catch (err) {
      console.error('ACID Transaction Rolled Back due to error:', err);
      // Rollback memory state:
      this.reports = JSON.parse(snapshot.reports);
      this.sightings = JSON.parse(snapshot.sightings);
      this.profiles = JSON.parse(snapshot.profiles);
      this.pets = JSON.parse(snapshot.pets);
      if ((snapshot as any).adoptionPets) this.adoptionPets = JSON.parse((snapshot as any).adoptionPets);
      this.skippedPetUserIds = JSON.parse(snapshot.skippedPetUserIds);
      this.skippedReportUserIds = JSON.parse(snapshot.skippedReportUserIds);
      this.listingReports = JSON.parse(snapshot.listingReports);
      this.userReports = JSON.parse(snapshot.userReports);
      this.blockedUsers = JSON.parse(snapshot.blockedUsers);
      this.deletedReportIds = JSON.parse(snapshot.deletedReportIds);
      this.deletedPetIds = JSON.parse(snapshot.deletedPetIds);
      this.deletedSightingIds = JSON.parse(snapshot.deletedSightingIds);
      if (snapshot.deletedUserIds) this.deletedUserIds = JSON.parse(snapshot.deletedUserIds);
      if ((snapshot as any).deletedUserEmails) this.deletedUserEmails = JSON.parse((snapshot as any).deletedUserEmails);
      this.suggestions = JSON.parse(snapshot.suggestions);
      throw err;
    } finally {
      this.isTransactionActive = false;
    }
  }

  private enforceIntegrityInvariants(): void {
    // Invariant 1: Deduplicate reports so:
    // a) Each unique owner email has at most 1 active pet report
    // b) Pet state is strictly mutually exclusive: LOST vs SAFE (normalizing legacy REUNITED to SAFE)
    // c) The most recently updated/created report is preserved as the single canonical representation
    const seenOwnerIds = new Set<string>();
    const seenEmails = new Set<string>();
    const seenDogIds = new Set<string>();
    const seenReportIds = new Set<string>();
    const deduplicatedReports: LostReport[] = [];

    // Sort reports by newest update/creation first
    const sortedReports = [...this.reports].sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    for (const r of sortedReports) {
      if ((r.status as any) === 'REUNITED') {
        r.status = 'SAFE';
      }
      const canonicalId = normalizeReportId(r.id);
      const rawOwnerId = (r.ownerId || '').replace(/^(owner-)+/, '').toLowerCase().trim();
      const ownerEmail = extractReportOwnerEmail(r, this.profiles);
      const dogId = (r.dogId || r.dog?.id || '').toLowerCase().replace(/^(pet-|dog-)/, '').trim();

      const matchesOwnerId = Boolean(rawOwnerId && rawOwnerId !== 'unknown-owner' && seenOwnerIds.has(rawOwnerId));
      const matchesEmail = Boolean(ownerEmail && ownerEmail.includes('@') && seenEmails.has(ownerEmail));
      const matchesDogId = Boolean(dogId && seenDogIds.has(dogId));
      const matchesReportId = seenReportIds.has(canonicalId);

      if (matchesOwnerId || matchesEmail || matchesDogId || matchesReportId) {
        // Find existing canonical report to merge richer photo/info if needed
        const existing = deduplicatedReports.find(
          (ex) =>
            (rawOwnerId && (ex.ownerId || '').replace(/^(owner-)+/, '').toLowerCase().trim() === rawOwnerId) ||
            (ownerEmail && ownerEmail.includes('@') && extractReportOwnerEmail(ex, this.profiles) === ownerEmail) ||
            (dogId && (ex.dogId || ex.dog?.id || '').toLowerCase().trim() === dogId) ||
            normalizeReportId(ex.id) === canonicalId
        );
        if (existing) {
          if ((!existing.dog.primaryPhoto || existing.dog.primaryPhoto.length < 5) && r.dog.primaryPhoto) {
            existing.dog.primaryPhoto = r.dog.primaryPhoto;
          }
          if ((!existing.dog.photos || existing.dog.photos.length === 0) && r.dog.photos?.length) {
            existing.dog.photos = r.dog.photos;
          }
          if (!existing.ownerApproximateLocation && r.ownerApproximateLocation) existing.ownerApproximateLocation = r.ownerApproximateLocation;
          if (!existing.lastKnownLocation && r.lastKnownLocation) existing.lastKnownLocation = r.lastKnownLocation;
          if (!existing.contactMechanism?.safeContactEmail && r.contactMechanism?.safeContactEmail) {
            existing.contactMechanism = { ...existing.contactMechanism, ...r.contactMechanism } as any;
          }
        }
        continue;
      }

      if (rawOwnerId && rawOwnerId !== 'unknown-owner') seenOwnerIds.add(rawOwnerId);
      if (ownerEmail && ownerEmail.includes('@')) seenEmails.add(ownerEmail);
      if (dogId) seenDogIds.add(dogId);
      seenReportIds.add(canonicalId);
      deduplicatedReports.push(r);
    }

    this.reports = deduplicatedReports;

    // Invariant 2: Ensure all reports have valid photo references (never forcing abulluImg for empty/deleted photos)
    for (const r of this.reports) {
      const ownerClean = (r.ownerId || '').replace(/^owner-/, '');
      const registered = this.pets.find(
        (p) => p.ownerId === r.ownerId || p.ownerId === `owner-${ownerClean}` || p.ownerId === ownerClean
      );
      if (!r.dog.primaryPhoto && registered?.primaryPhoto) {
        r.dog.primaryPhoto = registered.primaryPhoto;
      }
      if (!r.dog.photos || r.dog.photos.length === 0) {
        r.dog.photos = r.dog.primaryPhoto ? [r.dog.primaryPhoto] : [];
      }
    }

    // Invariant 3: Ensure report.sightingCount accurately reflects current active sightings (isCurrent !== false)
    for (const r of this.reports) {
      const canonicalId = normalizeReportId(r.id);
      const activeCount = this.sightings.filter(
        (s) =>
          (normalizeReportId(s.reportId) === canonicalId || s.reportId.toLowerCase() === r.id.toLowerCase()) &&
          s.isCurrent !== false
      ).length;
      r.sightingCount = activeCount;
    }

    // Invariant 4: Normalize dog names (e.g. 'brunoo' -> 'Bruno', 'My Pup' -> 'Bruno')
    for (const r of this.reports) {
      if (r.dog?.name) {
        const cleanName = r.dog.name.trim();
        const lower = cleanName.toLowerCase();
        if (lower === 'brunoo' || lower === 'my pup' || lower === 'safe puppy') {
          r.dog.name = 'Bruno';
        }
      }
    }
    for (const p of this.pets) {
      if (p.name) {
        const cleanName = p.name.trim();
        const lower = cleanName.toLowerCase();
        if (lower === 'brunoo' || lower === 'my pup' || lower === 'safe puppy') {
          p.name = 'Bruno';
        }
      }
    }
  }

  private commitAllStorage(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        // Ensure no offline media queue or base64 images are stored in localStorage
        localStorage.removeItem('findlostpuppy_media_queue_v1');
        localStorage.removeItem(LISTING_REPORTS_KEY);
        localStorage.removeItem(USER_REPORTS_KEY);
        localStorage.removeItem(USERS_KEY);

        // Save lightweight clean pets ensuring ZERO base64 strings
        const cleanPets = this.pets.map((p) => ({
          ...p,
          primaryPhoto: p.primaryPhoto && !p.primaryPhoto.startsWith('data:image/') ? p.primaryPhoto : '',
          photos: (p.photos || []).filter((ph) => ph && !ph.startsWith('data:image/')),
        }));
        localStorage.setItem(PETS_KEY, JSON.stringify(cleanPets));

        // Save clean profiles ensuring ZERO base64 strings
        const cleanProfiles = this.profiles.map((pr) => ({
          ...pr,
          photo: pr.photo && !pr.photo.startsWith('data:image/') ? pr.photo : undefined,
        }));
        localStorage.setItem(PROFILES_KEY, JSON.stringify(cleanProfiles));

        // Save clean reports ensuring ZERO base64 strings
        const cleanReports = this.reports.map((r) => ({
          ...r,
          dog: {
            ...r.dog,
            primaryPhoto: r.dog.primaryPhoto && !r.dog.primaryPhoto.startsWith('data:image/') ? r.dog.primaryPhoto : '',
            photos: (r.dog.photos || []).filter((ph) => ph && !ph.startsWith('data:image/')),
          },
        }));
        localStorage.setItem(REPORTS_KEY, JSON.stringify(cleanReports));

        // Save clean sightings ensuring ZERO base64 strings
        const cleanSightings = this.sightings.map((s) => ({
          ...s,
          photo: s.photo && !s.photo.startsWith('data:image/') ? s.photo : undefined,
          photos: (s.photos || []).filter((ph) => ph && !ph.startsWith('data:image/')),
        }));
        localStorage.setItem(SIGHTINGS_KEY, JSON.stringify(cleanSightings));

        // Save clean adoption pets
        localStorage.setItem(ADOPTION_PETS_KEY, JSON.stringify(this.adoptionPets));

        // Persist minimal deleted tombstones and skipped states
        localStorage.setItem(DELETED_REPORTS_KEY, JSON.stringify(this.deletedReportIds));
        localStorage.setItem(DELETED_PETS_KEY, JSON.stringify(this.deletedPetIds));
        localStorage.setItem(DELETED_SIGHTINGS_KEY, JSON.stringify(this.deletedSightingIds));
        localStorage.setItem(DELETED_USERS_KEY, JSON.stringify(this.deletedUserIds));
        localStorage.setItem(DELETED_USER_EMAILS_KEY, JSON.stringify(this.deletedUserEmails));
        localStorage.setItem(SKIPPED_PET_KEY, JSON.stringify(this.skippedPetUserIds));
        localStorage.setItem(SKIPPED_REPORT_KEY, JSON.stringify(this.skippedReportUserIds));
      } catch {}
    }
  }

  private isReportOrPetDeleted(reportId?: string, dogId?: string, petId?: string): boolean {
    if (typeof localStorage !== 'undefined') {
      const rawDeletedReports = localStorage.getItem(DELETED_REPORTS_KEY);
      if (rawDeletedReports) {
        try {
          const parsed = JSON.parse(rawDeletedReports);
          if (Array.isArray(parsed)) {
            this.deletedReportIds = Array.from(new Set([...this.deletedReportIds, ...parsed]));
          }
        } catch {}
      }
      const rawDeletedPets = localStorage.getItem(DELETED_PETS_KEY);
      if (rawDeletedPets) {
        try {
          const parsed = JSON.parse(rawDeletedPets);
          if (Array.isArray(parsed)) {
            this.deletedPetIds = Array.from(new Set([...this.deletedPetIds, ...parsed]));
          }
        } catch {}
      }

      const rawDeletedSightings = localStorage.getItem(DELETED_SIGHTINGS_KEY);
      if (rawDeletedSightings) {
        try {
          const parsed = JSON.parse(rawDeletedSightings);
          if (Array.isArray(parsed)) {
            this.deletedSightingIds = Array.from(new Set([...this.deletedSightingIds, ...parsed]));
          }
        } catch {}
      }

      const rawDeletedUsers = localStorage.getItem(DELETED_USERS_KEY);
      if (rawDeletedUsers) {
        try {
          const parsed = JSON.parse(rawDeletedUsers);
          if (Array.isArray(parsed)) {
            this.deletedUserIds = Array.from(new Set([...this.deletedUserIds, ...parsed]));
          }
        } catch {}
      }
    }

    const checkId = (idToCheck?: string): boolean => {
      if (!idToCheck || typeof idToCheck !== 'string') return false;
      const raw = idToCheck.trim();
      if (!raw) return false;
      const lower = raw.toLowerCase();
      const canon = normalizeReportId(raw);
      const noLost = lower.replace(/^lost-/, '');
      const upper = raw.toUpperCase();

      const inReportList = this.deletedReportIds.some((d) => {
        if (!d) return false;
        const dLower = d.toLowerCase();
        return (
          d === raw ||
          dLower === lower ||
          normalizeReportId(d) === canon ||
          dLower.replace(/^lost-/, '') === noLost ||
          d.toUpperCase() === upper
        );
      });

      if (inReportList) return true;

      const inPetList = this.deletedPetIds.some((p) => {
        if (!p) return false;
        const pLower = p.toLowerCase();
        return p === raw || pLower === lower || p.toUpperCase() === upper;
      });

      return inPetList;
    };

    if (reportId && checkId(reportId)) return true;
    if (dogId && checkId(dogId)) return true;
    if (petId && checkId(petId)) return true;
    return false;
  }

  isUserDeleted(userIdOrEmail: string): boolean {
    if (!userIdOrEmail) return false;
    const clean = userIdOrEmail.replace(/^owner-/, '').trim().toLowerCase();
    // Check IDs
    if (this.deletedUserIds.some((id) => {
      if (!id) return false;
      return id.replace(/^owner-/, '').trim().toLowerCase() === clean;
    })) return true;
    // Check emails (also works when passed an email directly)
    if (clean.includes('@') && this.deletedUserEmails.some((em) => em.toLowerCase().trim() === clean)) return true;
    // Also check stored emails in localStorage directly in case this instance is stale
    try {
      const raw = localStorage.getItem(DELETED_USER_EMAILS_KEY);
      if (raw) {
        const emails: string[] = JSON.parse(raw);
        if (emails.some((em) => em.toLowerCase().trim() === clean)) return true;
      }
    } catch {}
    return false;
  }

  isSightingDeleted(sightingId: string): boolean {
    return this.deletedSightingIds.includes(sightingId);
  }

  private init() {
    try {
      if (typeof localStorage !== 'undefined') {
        const PURGE_FLAG_KEY = 'findlostpuppy_master_photo_reset_v5';
        if (localStorage.getItem(PURGE_FLAG_KEY) !== 'true') {
          this.clearAllLocalStorageImages();
          localStorage.setItem(PURGE_FLAG_KEY, 'true');
        }
      }

      const storedDeletedReports = localStorage.getItem(DELETED_REPORTS_KEY);
      this.deletedReportIds = storedDeletedReports ? JSON.parse(storedDeletedReports) : [];

      const storedDeletedPets = localStorage.getItem(DELETED_PETS_KEY);
      this.deletedPetIds = storedDeletedPets ? JSON.parse(storedDeletedPets) : [];

      const storedDeletedSightings = localStorage.getItem(DELETED_SIGHTINGS_KEY);
      this.deletedSightingIds = storedDeletedSightings ? JSON.parse(storedDeletedSightings) : [];

      const storedDeletedUsers = localStorage.getItem(DELETED_USERS_KEY);
      this.deletedUserIds = storedDeletedUsers ? JSON.parse(storedDeletedUsers) : [];

      const storedDeletedEmails = localStorage.getItem(DELETED_USER_EMAILS_KEY);
      this.deletedUserEmails = storedDeletedEmails ? JSON.parse(storedDeletedEmails) : [];

      const storedReports = localStorage.getItem(REPORTS_KEY);
      if (storedReports !== null) {
        const rawReports: LostReport[] = JSON.parse(storedReports);
        
        // Filter out old legacy random seed IDs, unwanted test duplicates, and deleted tombstones
        this.reports = rawReports.filter(
          (r) =>
            !r.id.startsWith('LOST-849201') &&
            !r.id.startsWith('LOST-732910') &&
            !r.id.startsWith('LOST-621804') &&
            !r.id.startsWith('LOST-510492') &&
            !r.id.startsWith('LOST-BELLA-') &&
            !r.id.startsWith('LOST-MILO-') &&
            !r.id.startsWith('LOST-LUNA-') &&
            !r.id.startsWith('LOST-ROCKY-') &&
            !r.id.startsWith('LOST-SIMBA-') &&
            !r.id.startsWith('LOST-LEO-') &&
            !r.id.includes('1788863155592') &&
            r.id !== 'LOST-CHARLIE-SIGHTED' &&
            !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
        );
      } else {
        // First run initialization: seed with baseline community reports
        this.reports = COMMUNITY_BASELINE_REPORTS.filter(
          (r) => !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
        );
      }

      for (const rep of this.reports) {
        if ((rep.status as any) === 'REUNITED') {
          rep.status = 'SAFE';
        }
        rep.dog.primaryPhoto = resolveGenericMediaUrl(rep.dog.primaryPhoto);
        if (!rep.dog.photos || rep.dog.photos.length === 0) {
          rep.dog.photos = rep.dog.primaryPhoto ? [rep.dog.primaryPhoto] : [];
        } else {
          rep.dog.photos = rep.dog.photos.map((ph) => resolveGenericMediaUrl(ph)).filter(Boolean);
        }
      }

      const storedSightings = localStorage.getItem(SIGHTINGS_KEY);
      const rawSightings: Sighting[] = storedSightings ? JSON.parse(storedSightings) : [];
      this.sightings = rawSightings.filter((s) => !this.isReportOrPetDeleted(s.reportId));

      const storedProfiles = localStorage.getItem(PROFILES_KEY);
      this.profiles = storedProfiles ? JSON.parse(storedProfiles) : [];
      // Clean up confirmed orphaned mock legacy user user-1788801094228 from memory
      if (this.profiles.some((p) => p.id === 'user-1788801094228' || p.userId === 'user-1788801094228')) {
        this.profiles = this.profiles.filter((p) => p.id !== 'user-1788801094228' && p.userId !== 'user-1788801094228');
      }

      const storedPets = localStorage.getItem(PETS_KEY);
      if (storedPets !== null) {
        const rawPets: DogProfile[] = JSON.parse(storedPets);
        this.pets = rawPets.filter((p) => !this.isReportOrPetDeleted(undefined, p.id, p.id));
      } else {
        this.pets = this.reports
          .map((r) => r.dog)
          .filter((p) => !this.isReportOrPetDeleted(undefined, p.id, p.id));
      }

      const storedSkipped = localStorage.getItem(SKIPPED_PET_KEY);
      this.skippedPetUserIds = storedSkipped ? JSON.parse(storedSkipped) : [];

      const storedSkippedReports = localStorage.getItem(SKIPPED_REPORT_KEY);
      this.skippedReportUserIds = storedSkippedReports ? JSON.parse(storedSkippedReports) : [];

      const storedListingReports = localStorage.getItem(LISTING_REPORTS_KEY);
      this.listingReports = storedListingReports ? JSON.parse(storedListingReports) : [];

      const storedUserReports = localStorage.getItem(USER_REPORTS_KEY);
      this.userReports = storedUserReports ? JSON.parse(storedUserReports) : [];

      const storedBlocked = localStorage.getItem(BLOCKED_USERS_KEY);
      this.blockedUsers = storedBlocked ? JSON.parse(storedBlocked) : [];

      const storedSuggestions = localStorage.getItem(SUGGESTIONS_KEY);
      this.suggestions = storedSuggestions ? JSON.parse(storedSuggestions) : [];

      const storedAdoption = localStorage.getItem(ADOPTION_PETS_KEY);
      if (storedAdoption !== null) {
        try {
          this.adoptionPets = JSON.parse(storedAdoption);
        } catch {
          this.adoptionPets = [];
        }
      } else {
        this.adoptionPets = [];
      }
      // Purge any legacy example pets (ADOPT-1001, ADOPT-1002, Chintu, Bella)
      this.adoptionPets = (this.adoptionPets || []).filter(
        (p) => p && p.id !== 'ADOPT-1001' && p.id !== 'ADOPT-1002' && p.petName !== 'Chintu' && p.petName !== 'Bella'
      );

      this.enforceIntegrityInvariants();
      this.commitAllStorage();
    } catch {
      this.reports = COMMUNITY_BASELINE_REPORTS.filter(
        (r) => !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
      );
      this.sightings = [];
      this.profiles = [];
      this.pets = this.reports.map((r) => r.dog);
      this.adoptionPets = [...COMMUNITY_BASELINE_ADOPTION_PETS];
      this.skippedPetUserIds = [];
      this.skippedReportUserIds = [];
      this.listingReports = [];
      this.userReports = [];
      this.blockedUsers = [];
    }
  }
 
  /**
   * Clears all cached/legacy/mock images in localStorage across owner profiles,
   * pet profiles, reports, and sightings so all users can freshly upload their
   * real owner and pet photos to Cloudinary.
   */
  clearAllLocalStorageImages(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      // 1. Purge media queues and tokens
      localStorage.removeItem('findlostpuppy_cloudinary_tokens_v1');
      localStorage.removeItem('findlostpuppy_media_queue_v1');

      // 2. Clear owner profiles photos & reset monthly change limit
      const storedProfiles = localStorage.getItem(PROFILES_KEY);
      if (storedProfiles) {
        try {
          const profiles: OwnerProfile[] = JSON.parse(storedProfiles);
          const sanitizedProfiles = profiles.map((p) => ({
            ...p,
            photo: undefined,
            photoChangeCount: 0,
            photoChangeMonth: undefined,
            photoChangeApprovalRequired: false,
            photoLastChangedAt: undefined,
          }));
          localStorage.setItem(PROFILES_KEY, JSON.stringify(sanitizedProfiles));
          this.profiles = sanitizedProfiles;
        } catch {}
      }

      // 3. Clear pet profiles photos
      const storedPets = localStorage.getItem(PETS_KEY);
      if (storedPets) {
        try {
          const pets: DogProfile[] = JSON.parse(storedPets);
          const sanitizedPets = pets.map((p) => ({
            ...p,
            primaryPhoto: '',
            photos: [],
          }));
          localStorage.setItem(PETS_KEY, JSON.stringify(sanitizedPets));
          this.pets = sanitizedPets;
        } catch {}
      }

      // 4. Clear reports dog photos
      const storedReports = localStorage.getItem(REPORTS_KEY);
      if (storedReports) {
        try {
          const reports: LostReport[] = JSON.parse(storedReports);
          const sanitizedReports = reports.map((r) => ({
            ...r,
            dog: {
              ...r.dog,
              primaryPhoto: '',
              photos: [],
            },
          }));
          localStorage.setItem(REPORTS_KEY, JSON.stringify(sanitizedReports));
          this.reports = sanitizedReports;
        } catch {}
      }

      // 5. Clear sightings photos
      const storedSightings = localStorage.getItem(SIGHTINGS_KEY);
      if (storedSightings) {
        try {
          const sightings: Sighting[] = JSON.parse(storedSightings);
          const sanitizedSightings = sightings.map((s) => ({
            ...s,
            photo: undefined,
            photos: [],
          }));
          localStorage.setItem(SIGHTINGS_KEY, JSON.stringify(sanitizedSightings));
          this.sightings = sanitizedSightings;
        } catch {}
      }

      // 6. Clear active user avatar in session storage
      try {
        const rawActive = localStorage.getItem('findlostpuppy_active_user');
        if (rawActive) {
          const activeUser = JSON.parse(rawActive);
          if (activeUser && activeUser.avatar) {
            delete activeUser.avatar;
            localStorage.setItem('findlostpuppy_active_user', JSON.stringify(activeUser));
          }
        }
      } catch {}

      // 7. Clear current user avatar
      try {
        const rawCurrent = localStorage.getItem('findlostpuppy_current_user');
        if (rawCurrent) {
          const currentUser = JSON.parse(rawCurrent);
          if (currentUser && currentUser.avatar) {
            delete currentUser.avatar;
            localStorage.setItem('findlostpuppy_current_user', JSON.stringify(currentUser));
          }
        }
      } catch {}

      // 8. Clear avatars in registered users
      const storedUsers = localStorage.getItem(USERS_KEY);
      if (storedUsers) {
        try {
          const users: User[] = JSON.parse(storedUsers);
          const sanitizedUsers = users.map((u) => ({
            ...u,
            avatar: undefined,
          }));
          localStorage.setItem(USERS_KEY, JSON.stringify(sanitizedUsers));
        } catch {}
      }

      this.notifyUpdate();
    } catch (e) {
      console.warn('[storageService] clearAllLocalStorageImages notice:', e);
    }
  }

  private notifyUpdate() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('findlostpuppy_reports_updated'));
    }
  }

  // PUBLIC SAFE RETRIEVAL:
  private loadReports() {
    // If reports are already in memory, preserve in-memory state without resetting to baseline
    if (this.reports && this.reports.length > 0) {
      this.enforceIntegrityInvariants();
      return;
    }
    try {
      const storedReports = typeof localStorage !== 'undefined' ? localStorage.getItem(REPORTS_KEY) : null;
      if (storedReports !== null) {
        const parsed: LostReport[] = JSON.parse(storedReports);

        const filteredParsed = parsed.filter(
          (r) =>
            !r.id.startsWith('LOST-849201') &&
            !r.id.startsWith('LOST-732910') &&
            !r.id.startsWith('LOST-621804') &&
            !r.id.startsWith('LOST-510492') &&
            !r.id.startsWith('LOST-BELLA-') &&
            !r.id.startsWith('LOST-MILO-') &&
            !r.id.startsWith('LOST-LUNA-') &&
            !r.id.startsWith('LOST-ROCKY-') &&
            !r.id.startsWith('LOST-SIMBA-') &&
            !r.id.startsWith('LOST-LEO-') &&
            !r.id.includes('1788863155592') &&
            r.id !== 'LOST-CHARLIE-SIGHTED' &&
            !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
        );

        for (const r of filteredParsed) {
          const rawId = r.ownerId ? r.ownerId.replace(/^owner-/, '') : '';
          const registeredPet = this.pets.find(
            (p) => p.ownerId === r.ownerId || p.ownerId === `owner-${rawId}` || p.ownerId === rawId
          );
          if (registeredPet) {
            if (registeredPet.name && (!r.dog.name || r.dog.name === 'My Dog')) {
              r.dog.name = registeredPet.name;
            }
            if (registeredPet.primaryPhoto && (!r.dog.primaryPhoto || r.dog.primaryPhoto.length < 5)) {
              r.dog.primaryPhoto = registeredPet.primaryPhoto;
            }
          }
          r.dog.primaryPhoto = resolveGenericMediaUrl(r.dog.primaryPhoto);
          if (!r.dog.photos || r.dog.photos.length === 0) {
            r.dog.photos = [r.dog.primaryPhoto];
          } else {
            r.dog.photos = r.dog.photos.map((ph) => resolveGenericMediaUrl(ph));
          }
        }
        this.reports = filteredParsed;
        this.enforceIntegrityInvariants();
      } else {
        this.reports = COMMUNITY_BASELINE_REPORTS.filter(
          (r) => !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
        );
        this.enforceIntegrityInvariants();
      }
    } catch (e) {
      console.warn('Failed to load reports:', e);
      this.reports = COMMUNITY_BASELINE_REPORTS.filter(
        (r) => !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
      );
      this.enforceIntegrityInvariants();
    }
  }

  getAllReports(): LostReport[] {
    this.loadReports();
    return [...this.reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getAllPets(): DogProfile[] {
    if (!this.pets || this.pets.length === 0) {
      try {
        const storedPets = typeof localStorage !== 'undefined' ? localStorage.getItem(PETS_KEY) : null;
        if (storedPets) {
          const rawPets: DogProfile[] = JSON.parse(storedPets);
          this.pets = rawPets.filter((p) => !this.isReportOrPetDeleted(undefined, p.id, p.id));
        }
      } catch {}
    }
    return [...this.pets]
      .filter((p) => !this.isReportOrPetDeleted(undefined, p.id, p.id))
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  getReportById(id: string): LostReport | undefined {
    this.loadReports();
    if (!id) return undefined;
    if (this.isReportOrPetDeleted(id)) return undefined;
    const cleanId = id.trim().toLowerCase();
    const canonicalId = normalizeReportId(cleanId);
    const withoutPrefix = cleanId.replace(/^lost-/, '');

    return (
      this.reports.find((r) => normalizeReportId(r.id) === canonicalId) ||
      this.reports.find((r) => r.id.toLowerCase() === cleanId) ||
      this.reports.find((r) => normalizeReportId(r.id).replace(/^lost-/, '') === withoutPrefix) ||
      this.reports.find((r) => (r.dog?.name || '').toLowerCase() === withoutPrefix) ||
      this.reports.find((r) => r.id.toLowerCase().includes(withoutPrefix))
    );
  }

  getReportsByOwner(ownerId: string): LostReport[] {
    this.loadReports();
    const cleanOwner = (ownerId || '').replace(/^owner-/, '');
    return this.reports.filter(
      (r) =>
        (r.ownerId === ownerId || r.ownerId === `owner-${cleanOwner}` || r.ownerId === cleanOwner) &&
        !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
    );
  }

  createReport(report: LostReport): LostReport {
    return this.saveReport(report);
  }

  deleteReport(reportId: string): boolean {
    return this.executeTransaction(() => {
      const canonicalId = normalizeReportId(reportId);
      const cleanLower = reportId.toLowerCase().trim();
      const rawNoPrefix = cleanLower.replace(/^lost-/, '');

      // Find the target report before removing
      const targetReport = this.reports.find(
        (r) =>
          normalizeReportId(r.id) === canonicalId ||
          r.id === reportId ||
          r.id.toLowerCase() === cleanLower ||
          r.id.toLowerCase().replace(/^lost-/, '') === rawNoPrefix
      );

      const targetPetId = targetReport?.dogId || targetReport?.dog?.id;
      const targetOwnerId = targetReport?.ownerId;
      const rawOwnerId = targetOwnerId ? targetOwnerId.replace(/^owner-/, '') : '';

      // Record tombstone IDs in all variations so reloads/sync NEVER resurrect this report or pet
      const idsToTombstone = [
        reportId,
        canonicalId,
        cleanLower,
        canonicalId.toLowerCase(),
        reportId.toUpperCase(),
        canonicalId.toUpperCase(),
        rawNoPrefix,
        targetReport?.id,
        targetPetId,
      ].filter(Boolean) as string[];

      for (const id of idsToTombstone) {
        if (!this.deletedReportIds.includes(id)) {
          this.deletedReportIds.push(id);
        }
      }

      if (targetPetId) {
        const petIdsToTombstone = [
          targetPetId,
          targetPetId.toLowerCase(),
          targetPetId.toUpperCase(),
        ];
        for (const pid of petIdsToTombstone) {
          if (!this.deletedPetIds.includes(pid)) {
            this.deletedPetIds.push(pid);
          }
        }
      }

      // 1. Remove from reports list
      this.reports = this.reports.filter(
        (r) =>
          r.id !== reportId &&
          r.id.toLowerCase() !== cleanLower &&
          normalizeReportId(r.id) !== canonicalId &&
          r.id.toLowerCase().replace(/^lost-/, '') !== rawNoPrefix &&
          !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
      );

      // 2. Remove all associated sightings
      this.sightings = this.sightings.filter(
        (s) =>
          s.reportId !== reportId &&
          s.reportId.toLowerCase() !== cleanLower &&
          normalizeReportId(s.reportId) !== canonicalId &&
          s.reportId.toLowerCase().replace(/^lost-/, '') !== rawNoPrefix &&
          !this.isReportOrPetDeleted(s.reportId)
      );

      // 3. Remove associated pet profile and any pet profile linked to this owner
      if (targetPetId) {
        this.pets = this.pets.filter(
          (p) =>
            p.id !== targetPetId &&
            p.id.toLowerCase() !== targetPetId.toLowerCase() &&
            p.id !== targetReport?.id &&
            !this.isReportOrPetDeleted(undefined, p.id, p.id)
        );
      }

      if (targetOwnerId || rawOwnerId) {
        const ownerPets = this.pets.filter(
          (p) =>
            p.ownerId === targetOwnerId ||
            p.ownerId === rawOwnerId ||
            p.ownerId === `owner-${rawOwnerId}` ||
            (p.ownerId && p.ownerId.replace(/^owner-/, '') === rawOwnerId)
        );
        for (const op of ownerPets) {
          if (!this.deletedPetIds.includes(op.id)) {
            this.deletedPetIds.push(op.id);
          }
          if (!this.deletedPetIds.includes(op.id.toLowerCase())) {
            this.deletedPetIds.push(op.id.toLowerCase());
          }
        }
        this.pets = this.pets.filter(
          (p) =>
            p.ownerId !== targetOwnerId &&
            p.ownerId !== rawOwnerId &&
            p.ownerId !== `owner-${rawOwnerId}` &&
            !(p.ownerId && p.ownerId.replace(/^owner-/, '') === rawOwnerId)
        );
      }

      // 4. Remove from skipped list
      if (targetOwnerId) {
        this.skippedReportUserIds = this.skippedReportUserIds.filter(
          (id) => id !== targetOwnerId && id !== `owner-${rawOwnerId}` && id !== rawOwnerId
        );
      }

      // 5. Cloud synchronization to Firebase database
      firebaseSyncService
        .deleteLostReport(reportId, targetPetId)
        .catch((e) => console.warn('[Firebase Sync Delete Report Notice]:', e));

      return true;
    });
  }

  /** Removes a single Paw Memory record locally and tombstones its ID without affecting other pets. */
  removePawMemoryLocal(memoryId: string): boolean {
    return this.executeTransaction(() => {
      const target = memoryId.trim();
      if (!target) return false;
      if (!this.deletedPetIds.includes(target)) {
        this.deletedPetIds.push(target);
      }
      this.pets = this.pets.filter((p) => p.id !== target);
      return true;
    });
  }

  deletePetProfile(petId: string, ownerId?: string): boolean {
    return this.executeTransaction(() => {
      const canonicalPetId = petId.toLowerCase().trim();
      const rawPetId = canonicalPetId.replace(/^pet-/, '').replace(/^dog-/, '');
      const rawOwnerId = ownerId ? ownerId.replace(/^owner-/, '').toLowerCase().trim() : '';

      // 0. Find target pet to harvest photo URLs for Cloudinary cleanup
      const targetPet = this.pets.find((p) => {
        const pLower = p.id.toLowerCase();
        const pRaw = pLower.replace(/^pet-/, '').replace(/^dog-/, '');
        const pOwnerRaw = (p.ownerId || '').replace(/^owner-/, '').toLowerCase().trim();
        const matchPet = p.id === petId || pLower === canonicalPetId || pRaw === rawPetId;
        const matchOwner = rawOwnerId && (p.ownerId === ownerId || pOwnerRaw === rawOwnerId || p.ownerId === `owner-${rawOwnerId}`);
        return matchPet || matchOwner;
      });

      const petPhotos: string[] = [
        targetPet?.primaryPhoto,
        ...(targetPet?.photos || []),
      ].filter(Boolean) as string[];

      // 1. Tombstone pet IDs
      const petIdsToTombstone = [
        petId,
        canonicalPetId,
        rawPetId,
        `pet-${rawPetId}`,
        `dog-${rawPetId}`,
      ];
      for (const pid of petIdsToTombstone) {
        if (!this.deletedPetIds.includes(pid)) {
          this.deletedPetIds.push(pid);
        }
      }

      // 2. Remove pet from this.pets (enforce removal of any pet belonging to this owner)
      this.pets = this.pets.filter((p) => {
        const pLower = p.id.toLowerCase();
        const pRaw = pLower.replace(/^pet-/, '').replace(/^dog-/, '');
        const pOwnerRaw = (p.ownerId || '').replace(/^owner-/, '').toLowerCase().trim();
        const matchPet = p.id === petId || pLower === canonicalPetId || pRaw === rawPetId;
        const matchOwner = rawOwnerId && (p.ownerId === ownerId || pOwnerRaw === rawOwnerId || p.ownerId === `owner-${rawOwnerId}`);
        return !matchPet && !matchOwner;
      });

      // 3. Remove and tombstone all linked reports
      const linkedReports = this.reports.filter((r) => {
        const rDogId = (r.dogId || r.dog?.id || '').toLowerCase();
        const rDogRaw = rDogId.replace(/^pet-/, '').replace(/^dog-/, '');
        const rOwnerRaw = (r.ownerId || '').replace(/^owner-/, '').toLowerCase().trim();
        const matchDog = rDogId === canonicalPetId || rDogRaw === rawPetId || r.dogId === petId;
        const matchOwner = rawOwnerId && (r.ownerId === ownerId || rOwnerRaw === rawOwnerId || r.ownerId === `owner-${rawOwnerId}`);
        return matchDog || matchOwner;
      });

      linkedReports.forEach((r) => {
        if (r.dog?.primaryPhoto) petPhotos.push(r.dog.primaryPhoto);
        if (r.dog?.photos) petPhotos.push(...r.dog.photos);
        const cId = normalizeReportId(r.id);
        [r.id, cId, r.id.toLowerCase(), cId.toLowerCase()].forEach((id) => {
          if (!this.deletedReportIds.includes(id)) this.deletedReportIds.push(id);
        });
      });

      this.reports = this.reports.filter((r) => !linkedReports.some((lr) => lr.id === r.id));

      // 4. Remove linked sightings
      this.sightings = this.sightings.filter((s) => {
        return !linkedReports.some((lr) => lr.id === s.reportId || normalizeReportId(lr.id) === normalizeReportId(s.reportId));
      });

      // 5. Reset skipped states so user can start clean if needed
      if (rawOwnerId) {
        this.skippedPetUserIds = this.skippedPetUserIds.filter(
          (id) => id !== ownerId && id !== rawOwnerId && id !== `owner-${rawOwnerId}`
        );
        this.skippedReportUserIds = this.skippedReportUserIds.filter(
          (id) => id !== ownerId && id !== rawOwnerId && id !== `owner-${rawOwnerId}`
        );
      }

      // 6. Cloud synchronization to Firebase database and Cloudinary image cleanup
      firebaseSyncService
        .deletePetAsAdmin(petId, ownerId, petPhotos)
        .catch((e) => console.warn('[Firebase Delete Pet Notice]:', e));

      return true;
    });

  }

  deleteUserDataByEmail(email: string): boolean {
    return this.executeTransaction(() => {
      const targetEmail = email.toLowerCase().trim();

      // Find all report IDs and pet IDs belonging to this email
      const matchedReports = this.reports.filter((r) => {
        const ownerEmail = extractReportOwnerEmail(r, this.profiles);
        return ownerEmail === targetEmail;
      });

      const matchedOwnerIds = new Set<string>();
      matchedReports.forEach((r) => {
        const cId = normalizeReportId(r.id);
        [r.id, cId, r.id.toLowerCase(), cId.toLowerCase()].forEach((id) => {
          if (!this.deletedReportIds.includes(id)) this.deletedReportIds.push(id);
        });
        const pId = r.dogId || r.dog?.id;
        if (pId && !this.deletedPetIds.includes(pId)) {
          this.deletedPetIds.push(pId);
        }
        if (r.ownerId) {
          matchedOwnerIds.add(r.ownerId);
          matchedOwnerIds.add(r.ownerId.replace(/^owner-/, ''));
        }
      });

      // Find profiles matching this email
      const matchedProfiles = this.profiles.filter(
        (p) => p.email && p.email.toLowerCase().trim() === targetEmail
      );
      matchedProfiles.forEach((p) => {
        if (p.userId) matchedOwnerIds.add(p.userId);
        if (p.id) matchedOwnerIds.add(p.id);
      });

      // 1. Remove reports
      this.reports = this.reports.filter((r) => {
        const ownerEmail = extractReportOwnerEmail(r, this.profiles);
        return ownerEmail !== targetEmail && !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id);
      });

      // 2. Remove sightings for those reports or reported by this email
      this.sightings = this.sightings.filter((s) => {
        const isTargetReporter = s.reporterEmail && s.reporterEmail.toLowerCase().trim() === targetEmail;
        const isTargetReport = matchedReports.some(
          (r) => normalizeReportId(r.id) === normalizeReportId(s.reportId) || r.id === s.reportId
        );
        return !isTargetReporter && !isTargetReport && !this.isReportOrPetDeleted(s.reportId);
      });

      // 3. Remove pets
      this.pets = this.pets.filter((p) => {
        const rawOwner = p.ownerId ? p.ownerId.replace(/^owner-/, '') : '';
        return (
          !matchedOwnerIds.has(p.ownerId) &&
          !matchedOwnerIds.has(rawOwner) &&
          !this.isReportOrPetDeleted(undefined, p.id, p.id) &&
          p.id !== 'dog-abullu-01' // preserve community baseline if not explicitly deleted
        );
      });

      // 4. Remove profiles
      this.profiles = this.profiles.filter(
        (p) => !p.email || p.email.toLowerCase().trim() !== targetEmail
      );

      // 5. Clear skipped lists
      matchedOwnerIds.forEach((id) => {
        this.skippedPetUserIds = this.skippedPetUserIds.filter((x) => x !== id);
        this.skippedReportUserIds = this.skippedReportUserIds.filter((x) => x !== id);
      });

      // 6. Cloud synchronization to Firebase
      firebaseSyncService
        .deleteUserDataByEmail(targetEmail)
        .catch((e) => console.warn('[Firebase Sync Delete User Data Notice]:', e));

      return true;
    });
  }

  updateReportStatus(reportId: string, status: ReportStatus): boolean {
    return this.executeTransaction(() => {
      const canonicalId = normalizeReportId(reportId);
      const normalizedStatus: ReportStatus = (status as any) === 'REUNITED' ? 'SAFE' : status;
      const report = this.reports.find((r) => normalizeReportId(r.id) === canonicalId || r.id === reportId);
      if (!report) return false;

      report.status = normalizedStatus;
      report.updatedAt = new Date().toISOString();

      const rawOwner = (report.ownerId || '').replace(/^owner-/, '');
      if (normalizedStatus === 'SAFE') {
        if (!this.skippedReportUserIds.includes(report.ownerId) && !this.skippedReportUserIds.includes(rawOwner)) {
          this.skippedReportUserIds.push(report.ownerId);
        }
      } else if (normalizedStatus === 'LOST') {
        this.skippedReportUserIds = this.skippedReportUserIds.filter(
          (id) => id !== report.ownerId && id !== `owner-${rawOwner}` && id !== rawOwner
        );
      }

      // Background sync to Firebase
      firebaseSyncService.syncLostReport(report).catch(() => {});
      firebaseSyncService.updatePetSafetyStatus(
        report.dogId || report.dog?.id || report.id,
        normalizedStatus === 'LOST'
      ).catch(() => {});

      return true;
    });
  }

  // SIGHTINGS (SCD Type 2 Historical Tracking):
  getSightingsForReport(reportId: string, currentOnly: boolean = false): Sighting[] {
    const canonicalId = normalizeReportId(reportId);
    return this.sightings
      .filter((s) => {
        const matches =
          normalizeReportId(s.reportId) === canonicalId || s.reportId.toLowerCase() === reportId.toLowerCase();
        if (!matches) return false;
        if (currentOnly) return s.isCurrent !== false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getActiveSightingsForReport(reportId: string): Sighting[] {
    return this.getSightingsForReport(reportId, true);
  }

  getHistoricalSightingsForReport(reportId: string): Sighting[] {
    const canonicalId = normalizeReportId(reportId);
    return this.sightings
      .filter(
        (s) =>
          (normalizeReportId(s.reportId) === canonicalId || s.reportId.toLowerCase() === reportId.toLowerCase()) &&
          s.isCurrent === false
      )
      .sort((a, b) => new Date(b.validTo || b.createdAt).getTime() - new Date(a.validTo || a.createdAt).getTime());
  }

  addSighting(sighting: Sighting): Sighting {
    return this.executeTransaction(() => {
      const now = new Date().toISOString();
      const canonicalReportId = normalizeReportId(sighting.reportId);

      // Unique reporter identity: email > userId > phone > sightingId
      const reporterEmail = (sighting.reporterEmail || '').toLowerCase().trim();
      const reporterPhone = (sighting.reporterPhone || '').replace(/\D/g, '');
      const reporterUserId = (sighting.reporterUserId || '').trim();

      // Find prior active sighting by this reporter on this report
      let existingActiveSighting: Sighting | undefined;
      for (const s of this.sightings) {
        if (
          normalizeReportId(s.reportId) !== canonicalReportId &&
          s.reportId.toLowerCase() !== sighting.reportId.toLowerCase()
        ) {
          continue;
        }
        if (s.isCurrent === false) continue; // Already archived/historical

        const sEmail = (s.reporterEmail || '').toLowerCase().trim();
        const sPhone = (s.reporterPhone || '').replace(/\D/g, '');
        const sUserId = (s.reporterUserId || '').trim();

        if (
          (reporterEmail.includes('@') && sEmail === reporterEmail) ||
          (reporterUserId && sUserId === reporterUserId) ||
          (reporterPhone && sPhone.length >= 7 && sPhone === reporterPhone)
        ) {
          existingActiveSighting = s;
          break;
        }
      }

      let version = 1;
      if (existingActiveSighting) {
        // SCD Type 2: Close out prior active sighting
        existingActiveSighting.isCurrent = false;
        existingActiveSighting.validTo = now;
        existingActiveSighting.supersededBy = sighting.id;
        version = (existingActiveSighting.version || 1) + 1;
      }

      // Create new current active sighting
      const currentSighting: Sighting = {
        ...sighting,
        isCurrent: true,
        validFrom: now,
        validTo: null,
        version,
        createdAt: sighting.createdAt || now,
      };

      this.sightings.unshift(currentSighting);

      // Increment / update sighting count on report
      const report = this.reports.find(
        (r) => normalizeReportId(r.id) === canonicalReportId || r.id === sighting.reportId
      );
      if (report) {
        const activeCount = this.sightings.filter(
          (s) =>
            (normalizeReportId(s.reportId) === canonicalReportId ||
              s.reportId.toLowerCase() === sighting.reportId.toLowerCase()) &&
            s.isCurrent !== false
        ).length;
        report.sightingCount = activeCount;
        if (report.status !== 'SAFE' && (report.status as any) !== 'REUNITED') {
          report.status = 'LOST';
        }
        report.updatedAt = now;
      }

      // Background sync to Firebase
      firebaseSyncService.syncSighting(currentSighting).catch((e) => console.warn('[Firebase Sync Sighting Notice]:', e));

      return currentSighting;
    });
  }

  /** Returns a sighting by its ID, or undefined if not found. */
  getSighting(id: string): Sighting | undefined {
    return this.sightings.find((s) => s.id === id);
  }

  /** Merges a partial update into an existing sighting and persists to localStorage. */
  updateSighting(id: string, updates: Partial<Sighting>): boolean {
    return this.executeTransaction(() => {
      const idx = this.sightings.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      this.sightings[idx] = { ...this.sightings[idx], ...updates };
      return true;
    });
  }

  loadProfiles(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(PROFILES_KEY);
        if (stored) {
          const parsed: OwnerProfile[] = JSON.parse(stored);
          this.profiles = Array.isArray(parsed) ? parsed.map(sanitizeProfileLanguage) : [];
        }
      } catch {}
    }
  }

  loadPets(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(PETS_KEY);
        if (stored) {
          const rawPets: DogProfile[] = JSON.parse(stored);
          this.pets = rawPets.filter((p) => !this.isReportOrPetDeleted(undefined, p.id, p.id));
        }
      } catch {}
    }
  }

  getOwnerProfileByUserId(userId: string, email?: string): OwnerProfile | undefined {
    this.loadProfiles();
    if (!userId && !email) return undefined;
    const rawUserId = (userId || '').replace(/^owner-/, '');
    const cleanEmail = email?.trim().toLowerCase();

    // 1. Direct ID match
    let match: OwnerProfile | undefined;
    if (userId) {
      match = this.profiles.find(
        (p) =>
          p.userId === userId ||
          p.userId === rawUserId ||
          p.id === userId ||
          p.id === `owner-${userId}` ||
          p.id === `owner-${rawUserId}`
      );
    }

    // 2. Email match
    if (!match && cleanEmail) {
      match = this.profiles.find((p) => p.email && p.email.trim().toLowerCase() === cleanEmail);
    }

    if (match) {
      // Validate photo: Only genuine Cloudinary photos are valid. No letter avatars, no auto-healing.
      if (match.photo && !isValidOwnerPhoto(match.photo)) {
        match.photo = undefined;
      }
      return match;
    }

    return undefined;
  }

  getOwnerProfileByEmail(email: string): OwnerProfile | undefined {
    this.loadProfiles();
    if (!email) return undefined;
    const clean = email.trim().toLowerCase();
    const match = this.profiles.find((p) => p.email && p.email.trim().toLowerCase() === clean);
    if (match) {
      if (match.photo && !isValidOwnerPhoto(match.photo)) {
        match.photo = undefined;
      }
      return match;
    }
    return undefined;
  }

  hasCompletedOwnerProfile(userId: string, email?: string, isReviewer = false): boolean {
    const profile = this.getOwnerProfileByUserId(userId, email);
    if (!profile) return false;
    const hasValidName = Boolean(profile.fullName && profile.fullName.trim().length >= 2);
    const cleanPhone = (profile.phone || '').replace(/\D/g, '');
    const hasValidPhone = isReviewer ? true : Boolean(cleanPhone && cleanPhone.length === 10);
    const hasCloudinaryPhoto = Boolean(profile.photo && isValidOwnerPhoto(profile.photo));
    return hasValidName && hasValidPhone && hasCloudinaryPhoto;
  }

  hasCompletedLocation(userId: string, email?: string, isReviewer = false): boolean {
    if (isReviewer) return true;
    const profile = this.getOwnerProfileByUserId(userId, email);
    if (!profile) return false;
    const hasState = Boolean(profile.state?.trim());
    const hasDistrict = Boolean(profile.district?.trim());
    const hasMandal = Boolean(profile.mandalOrMunicipality?.trim());
    const hasCity = Boolean(
      profile.city?.trim() &&
      profile.city.trim().toLowerCase() !== (profile.mandalOrMunicipality || '').trim().toLowerCase()
    );
    return hasState && hasDistrict && hasMandal && hasCity;
  }

  // PET PROFILES:
  getPetProfileByUserId(userId: string, email?: string): DogProfile | undefined {
    this.loadPets();
    this.loadReports();
    if (!userId && !email) return undefined;
    const rawUserId = (userId || '').replace(/^owner-/, '');

    // 1. Match in pets collection
    if (userId) {
      const directPet = this.pets.find(
        (p) =>
          p.ownerId === `owner-${userId}` ||
          p.ownerId === userId ||
          p.ownerId === `owner-${rawUserId}` ||
          p.ownerId === rawUserId
      );
      if (directPet) return directPet;
    }

    // 2. Match in reports collection (by userId or by email)
    const cleanEmail = email?.trim().toLowerCase();
    const rep = this.reports.find(
      (r) =>
        ((userId && (r.ownerId === `owner-${userId}` || r.ownerId === userId || r.ownerId === `owner-${rawUserId}` || r.ownerId === rawUserId)) ||
          (cleanEmail && r.contactMechanism?.safeContactEmail?.trim().toLowerCase() === cleanEmail)) &&
        !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)
    );
    if (rep && rep.dog) {
      return rep.dog;
    }

    return undefined;
  }

  /**
   * Safe migration helper: Associates any local unauthenticated or legacy records
   * with the newly verified Firebase authenticated user (auth.uid()).
   */
  migrateUserDataToAuthenticatedUser(authUid: string, email: string): void {
    if (!authUid || !email) return;
    this.executeTransaction(() => {
      const cleanEmail = email.toLowerCase().trim();

      // 1. Migrate owner profile matching this email
      for (const p of this.profiles) {
        if (p.email?.toLowerCase().trim() === cleanEmail) {
          p.userId = authUid;
          p.id = authUid;
          p.updatedAt = new Date().toISOString();
        }
      }

      // 2. Migrate pet profiles
      for (const pet of this.pets) {
        const ownerProfile = this.profiles.find((p) => p.userId === authUid);
        if (
          pet.ownerId.toLowerCase().includes(cleanEmail) ||
          (ownerProfile && (pet.ownerId === ownerProfile.id || pet.ownerId.replace(/^owner-/, '') === ownerProfile.userId))
        ) {
          pet.ownerId = authUid;
        }
      }

      // 3. Migrate lost reports
      for (const r of this.reports) {
        const rEmail = r.contactMechanism?.safeContactEmail?.toLowerCase().trim() || '';
        if (rEmail === cleanEmail || r.ownerId.toLowerCase().includes(cleanEmail)) {
          r.ownerId = authUid;
          r.updatedAt = new Date().toISOString();
        }
      }

      // 4. Migrate sightings
      for (const s of this.sightings) {
        if (s.reporterEmail?.toLowerCase().trim() === cleanEmail) {
          s.reporterUserId = authUid;
        }
      }
    });
  }

  savePetProfile(pet: DogProfile): DogProfile {
    return this.executeTransaction(() => {
      const rawUserId = pet.ownerId.replace(/^owner-/, '');
      pet.ownerId = rawUserId;
      this.skippedPetUserIds = this.skippedPetUserIds.filter(
        (id) => id !== pet.ownerId && id !== `owner-${rawUserId}` && id !== rawUserId
      );

      const isMemory = pet.destination === 'PAW_MEMORIES' || String(pet.id || '').startsWith('memory-');

      if (isMemory) {
        // Allow multiple Paw Memories per owner — match strictly by id so saving never overwrites another memory or Safe Pet.
        const existingMemoryIndex = this.pets.findIndex((p) => p.id === pet.id);
        const canonicalMemory: DogProfile = {
          ...pet,
          ownerId: rawUserId,
          destination: 'PAW_MEMORIES',
        };
        if (existingMemoryIndex >= 0) {
          this.pets[existingMemoryIndex] = canonicalMemory;
        } else {
          this.pets.push(canonicalMemory);
        }
        return canonicalMemory;
      }

      // Invariant: Exactly one Safe Pet profile per owner (never overwrite Paw Memories).
      const isSafePetRecord = (p: DogProfile) =>
        p.destination !== 'PAW_MEMORIES' && !String(p.id || '').startsWith('memory-');
      const existingPetIndex = this.pets.findIndex(
        (p) =>
          isSafePetRecord(p) &&
          (p.id === pet.id || p.ownerId === pet.ownerId || p.ownerId === `owner-${rawUserId}` || p.ownerId === rawUserId)
      );
      const targetPetId = existingPetIndex >= 0 ? this.pets[existingPetIndex].id : pet.id;
      const canonicalPet: DogProfile = {
        ...pet,
        id: targetPetId,
        ownerId: rawUserId,
      };

      // Filter out any other Safe Pet entries for this owner while preserving all Paw Memories
      this.pets = this.pets.filter(
        (p) =>
          !isSafePetRecord(p) ||
          (p.id !== targetPetId &&
            p.ownerId !== pet.ownerId &&
            p.ownerId !== `owner-${rawUserId}` &&
            p.ownerId !== rawUserId)
      );
      this.pets.push(canonicalPet);

      // Fetch owner profile for location and contact details
      const ownerProfile = this.getOwnerProfileByUserId(canonicalPet.ownerId);
      const approxLoc =
        ownerProfile?.approximateArea ||
        [ownerProfile?.city, ownerProfile?.district, ownerProfile?.state].filter(Boolean).join(', ') ||
        'Local Neighborhood';

      // Find existing report for this owner or pet
      let existingReport = this.reports.find(
        (r) =>
          r.dogId === targetPetId ||
          r.dog?.id === targetPetId ||
          r.dogId === pet.id ||
          r.dog?.id === pet.id ||
          r.ownerId === canonicalPet.ownerId ||
          r.ownerId === `owner-${rawUserId}` ||
          r.ownerId === rawUserId
      );

      if (existingReport) {
        existingReport.dogId = targetPetId;
        existingReport.dog = {
          ...existingReport.dog,
          id: targetPetId,
          ownerId: rawUserId,
          name: canonicalPet.name,
          breed: canonicalPet.breed,
          gender: canonicalPet.gender,
          age: canonicalPet.age,
          size: canonicalPet.size,
          color: canonicalPet.color,
          distinguishingMarks: canonicalPet.distinguishingMarks,
          collarInfo: canonicalPet.collarInfo,
          primaryPhoto: canonicalPet.primaryPhoto !== undefined ? canonicalPet.primaryPhoto : (existingReport.dog.primaryPhoto || ''),
          photos: canonicalPet.photos !== undefined ? canonicalPet.photos : (existingReport.dog.photos || []),
        };
        if (!existingReport.ownerApproximateLocation || existingReport.ownerApproximateLocation === 'Local Neighborhood') {
          existingReport.ownerApproximateLocation = approxLoc;
          existingReport.lastKnownLocation = existingReport.lastKnownLocation || approxLoc;
        }
        existingReport.updatedAt = new Date().toISOString();
      } else if (canonicalPet.destination !== 'PAW_MEMORIES') {
        // Auto-create a synchronized Safe at Home report so the newly registered pet immediately appears in the community dashboard
        const reportId = `LOST-${targetPetId.replace(/^pet-/, '').replace(/^dog-/, '')}`;
        if (!this.isReportOrPetDeleted(reportId, targetPetId)) {
          const newReport: LostReport = {
            id: reportId,
            dogId: targetPetId,
            ownerId: rawUserId,
            dog: {
              ...canonicalPet,
              primaryPhoto: canonicalPet.primaryPhoto || '',
              photos: canonicalPet.photos?.length ? canonicalPet.photos : (canonicalPet.primaryPhoto ? [canonicalPet.primaryPhoto] : []),
            },
            ownerApproximateLocation: approxLoc,
            lastKnownLocation: approxLoc,
            lastKnownLatitude: ownerProfile?.latitude,
            lastKnownLongitude: ownerProfile?.longitude,
            dateLost: new Date().toISOString().split('T')[0],
            timeLost: '12:00 PM',
            additionalNotes: '',
            status: 'SAFE',
            contactMechanism: {
              showPhone: true,
              showEmail: true,
              safeContactPhone: ownerProfile?.phone || '',
              safeContactEmail: ownerProfile?.email || '',
              contactNote: 'Safe at home with loving family.',
            },
            sightingCount: 0,
            createdAt: canonicalPet.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          this.reports.unshift(newReport);
          existingReport = newReport;
        }
      }

      // Enforce strictly 1 report for this owner
      this.reports = this.reports.filter(
        (r) =>
          r === existingReport ||
          (r.ownerId !== canonicalPet.ownerId &&
            r.ownerId !== `owner-${rawUserId}` &&
            r.ownerId !== rawUserId &&
            r.dogId !== targetPetId &&
            r.dog?.id !== targetPetId)
      );

      // Background sync pet profile and community report to Firebase Firestore
      firebaseSyncService.syncPet(canonicalPet).catch((e) => console.warn('[Firebase Sync Pet Notice]:', e));
      if (existingReport) {
        firebaseSyncService.syncLostReport(existingReport).catch((e) => console.warn('[Firebase Sync Lost Report Notice]:', e));
      }

      return canonicalPet;
    });
  }

  skipPetProfile(userId: string): void {
    this.executeTransaction(() => {
      const rawUserId = userId.replace(/^owner-/, '');
      if (!this.skippedPetUserIds.includes(userId) && !this.skippedPetUserIds.includes(rawUserId)) {
        this.skippedPetUserIds.push(userId);
      }
    });
  }

  hasSkippedPetProfile(userId: string): boolean {
    const rawUserId = userId.replace(/^owner-/, '');
    return this.skippedPetUserIds.includes(userId) || this.skippedPetUserIds.includes(rawUserId);
  }

  hasCompletedPetProfile(userId: string, email?: string): boolean {
    return !!this.getPetProfileByUserId(userId, email) || this.hasSkippedPetProfile(userId);
  }

  hasCompletedDogProfile(userId: string, email?: string): boolean {
    return this.hasCompletedPetProfile(userId, email);
  }

  // LOST DOG REPORT MANAGEMENT:
  getLatestReportByUserId(userId: string, email?: string): LostReport | undefined {
    this.loadReports();
    if (!userId && !email) return undefined;
    const rawUserId = (userId || '').replace(/^owner-/, '');
    const cleanEmail = email?.trim().toLowerCase();

    return this.reports.find((r) => {
      if (this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)) return false;
      if (userId && (r.ownerId === `owner-${userId}` || r.ownerId === userId || r.ownerId === `owner-${rawUserId}` || r.ownerId === rawUserId)) {
        return true;
      }
      if (cleanEmail && r.contactMechanism?.safeContactEmail?.trim().toLowerCase() === cleanEmail) {
        return true;
      }
      return false;
    });
  }

  saveReport(report: LostReport): LostReport {
    return this.executeTransaction(() => {
      const rawUserId = (report.ownerId || '').replace(/^(owner-)+/, '');
      report.ownerId = rawUserId;
      const ownerEmail = extractReportOwnerEmail(report, this.profiles);

      if ((report.status as any) === 'REUNITED') {
        report.status = 'SAFE';
      }

      if (report.status === 'LOST') {
        this.skippedReportUserIds = this.skippedReportUserIds.filter((id) => {
          const clean = id.replace(/^(owner-)+/, '');
          if (clean === rawUserId || id === report.ownerId || id === `owner-${rawUserId}`) return false;
          if (ownerEmail && id.toLowerCase() === ownerEmail.toLowerCase()) return false;
          return true;
        });
      } else if (report.status === 'SAFE') {
        if (!this.skippedReportUserIds.includes(report.ownerId) && !this.skippedReportUserIds.includes(rawUserId)) {
          this.skippedReportUserIds.push(report.ownerId);
        }
      }

      const canonicalId = normalizeReportId(report.id);

      // Find existing report by canonical ID OR by owner unique email OR by owner ID
      const existingIdx = this.reports.findIndex((r) => {
        if (normalizeReportId(r.id) === canonicalId) return true;
        const rEmail = extractReportOwnerEmail(r, this.profiles);
        if (ownerEmail.includes('@') && rEmail === ownerEmail) return true;
        if (r.ownerId === report.ownerId || r.ownerId === `owner-${rawUserId}` || r.ownerId === rawUserId) return true;
        return false;
      });

      if (existingIdx >= 0) {
        // Atomic in-place update (prevents duplicate rows for the same unique email)
        this.reports[existingIdx] = {
          ...this.reports[existingIdx],
          ...report,
          id: this.reports[existingIdx].id, // Preserve established ID
          status: report.status, // Explicitly use the new status
          updatedAt: new Date().toISOString(),
        };
      } else {
        this.reports.unshift(report);
      }

      this.enforceIntegrityInvariants();

      // Background sync to Firebase
      firebaseSyncService.syncLostReport(report).catch((e) => console.warn('[Firebase Sync Report Notice]:', e));

      firebaseSyncService.updatePetSafetyStatus(
        report.dogId || report.dog?.id || report.id,
        report.status === 'LOST'
      ).catch((e) => console.warn('[Firebase Update Safety Notice]:', e));

      return report;
    });
  }

  skipReport(userId: string): void {
    this.executeTransaction(() => {
      const rawUserId = userId.replace(/^owner-/, '');
      if (!this.skippedReportUserIds.includes(userId) && !this.skippedReportUserIds.includes(rawUserId)) {
        this.skippedReportUserIds.push(userId);
      }
    });
  }

  markPetSafe(userId: string, email?: string): void {
    this.executeTransaction(() => {
      const rawUserId = userId.replace(/^owner-/, '');
      const cleanEmail = email?.trim().toLowerCase();
      if (!this.skippedReportUserIds.includes(userId) && !this.skippedReportUserIds.includes(rawUserId)) {
        this.skippedReportUserIds.push(userId);
      }

      // Atomically resolve active reports for this owner
      let matched = false;
      for (const r of this.reports) {
        if (
          r.ownerId === `owner-${userId}` ||
          r.ownerId === userId ||
          r.ownerId === `owner-${rawUserId}` ||
          r.ownerId === rawUserId ||
          (cleanEmail && r.contactMechanism?.safeContactEmail?.trim().toLowerCase() === cleanEmail)
        ) {
          r.status = 'SAFE';
          r.updatedAt = new Date().toISOString();
          matched = true;
        }
      }

      // If no report exists yet but a pet profile is registered, auto-create the Safe at Home report
      if (!matched) {
        const pet = this.getPetProfileByUserId(userId, email);
        const ownerProfile = this.getOwnerProfileByUserId(userId, email);
        if (pet) {
          const approxLoc =
            ownerProfile?.approximateArea ||
            [ownerProfile?.city, ownerProfile?.district, ownerProfile?.state].filter(Boolean).join(', ') ||
            'Local Neighborhood';
          const reportId = `LOST-${pet.id.replace(/^pet-/, '').replace(/^dog-/, '')}`;
          if (!this.isReportOrPetDeleted(reportId, pet.id)) {
            const newReport: LostReport = {
              id: reportId,
              dogId: pet.id,
              ownerId: `owner-${rawUserId}`,
              dog: { ...pet, primaryPhoto: pet.primaryPhoto || '', photos: pet.photos?.length ? pet.photos : [] },
              ownerApproximateLocation: approxLoc,
              lastKnownLocation: approxLoc,
              lastKnownLatitude: ownerProfile?.latitude,
              lastKnownLongitude: ownerProfile?.longitude,
              dateLost: new Date().toISOString().split('T')[0],
              timeLost: '12:00 PM',
              additionalNotes: '',
              status: 'SAFE',
              contactMechanism: {
                showPhone: true,
                showEmail: true,
                safeContactPhone: ownerProfile?.phone || '',
                safeContactEmail: ownerProfile?.email || '',
                contactNote: 'Safe at home with loving family.',
              },
              sightingCount: 0,
              createdAt: pet.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            this.reports.unshift(newReport);
          }
        }
      }
    });
  }

  markPetLost(userId: string, email?: string): void {
    this.executeTransaction(() => {
      const rawUserId = userId.replace(/^(owner-)+/, '');
      const cleanEmail = email?.trim().toLowerCase();
      this.skippedReportUserIds = this.skippedReportUserIds.filter((id) => {
        const cleanId = id.replace(/^(owner-)+/, '');
        if (cleanId === rawUserId || id === userId || id === `owner-${rawUserId}`) return false;
        if (cleanEmail && id.toLowerCase() === cleanEmail) return false;
        return true;
      });

      // Atomically mark reports as LOST for this owner
      let matched = false;
      for (const r of this.reports) {
        if (
          r.ownerId === `owner-${userId}` ||
          r.ownerId === userId ||
          r.ownerId === `owner-${rawUserId}` ||
          r.ownerId === rawUserId ||
          (cleanEmail && r.contactMechanism?.safeContactEmail?.trim().toLowerCase() === cleanEmail)
        ) {
          r.status = 'LOST';
          r.updatedAt = new Date().toISOString();
          matched = true;
        }
      }

      // If no report exists yet, auto-create the missing alert report
      if (!matched) {
        const pet = this.getPetProfileByUserId(userId, email);
        const ownerProfile = this.getOwnerProfileByUserId(userId, email);
        const approxLoc =
          ownerProfile?.approximateArea ||
          [ownerProfile?.city, ownerProfile?.district, ownerProfile?.state].filter(Boolean).join(', ') ||
          'Local Neighborhood';
        const dogId = pet?.id || `pet-${rawUserId}`;
        const reportId = `LOST-${dogId.replace(/^pet-/, '').replace(/^dog-/, '')}`;
        if (!this.isReportOrPetDeleted(reportId, dogId)) {
          const newReport: LostReport = {
            id: reportId,
            dogId: dogId,
            ownerId: `owner-${rawUserId}`,
            dog: pet
              ? { ...pet, primaryPhoto: pet.primaryPhoto || '', photos: pet.photos?.length ? pet.photos : [] }
              : {
                  id: dogId,
                  ownerId: `owner-${rawUserId}`,
                  name: 'My Dog',
                  breed: 'Companion Pet',
                  gender: 'Male',
                  age: '2 years',
                  size: 'Medium (10-25kg)',
                  color: 'Not specified',
                  distinguishingMarks: '',
                  primaryPhoto: '',
                  photos: [],
                  createdAt: new Date().toISOString(),
                },
            ownerApproximateLocation: approxLoc,
            lastKnownLocation: approxLoc,
            lastKnownLatitude: ownerProfile?.latitude,
            lastKnownLongitude: ownerProfile?.longitude,
            dateLost: new Date().toISOString().split('T')[0],
            timeLost: '12:00 PM',
            additionalNotes: '',
            status: 'LOST',
            contactMechanism: {
              showPhone: true,
              showEmail: true,
              safeContactPhone: ownerProfile?.phone || '',
              safeContactEmail: ownerProfile?.email || cleanEmail || '',
              contactNote: 'Please reach out immediately if spotted!',
            },
            sightingCount: 0,
            createdAt: pet?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          this.reports.unshift(newReport);
        }
      }
    });
  }

  clearPetSafe(userId: string): void {
    this.executeTransaction(() => {
      const rawUserId = userId.replace(/^(owner-)+/, '');
      this.skippedReportUserIds = this.skippedReportUserIds.filter(
        (id) => id.replace(/^(owner-)+/, '') !== rawUserId && id !== userId && id !== `owner-${rawUserId}`
      );
    });
  }

  getPetSafetyStatus(userId: string, email?: string): 'SAFE' | 'LOST' | 'UNDECIDED' {
    if (!userId && !email) return 'UNDECIDED';
    const pet = this.getPetProfileByUserId(userId, email);
    if (pet && (pet.destination === 'PAW_MEMORIES' || String(pet.id || '').startsWith('memory-'))) {
      return 'UNDECIDED';
    }
    const rep = this.getLatestReportByUserId(userId, email);
    if (rep) {
      if (rep.status === 'LOST') return 'LOST';
      if (rep.status === 'SAFE' || (rep.status as any) === 'REUNITED') return 'SAFE';
    }
    if (this.hasSkippedReport(userId)) return 'SAFE';
    return 'UNDECIDED';
  }

  isPetSafe(userId: string, email?: string): boolean {
    if (!userId && !email) return false;
    const pet = this.getPetProfileByUserId(userId, email);
    if (pet && (pet.destination === 'PAW_MEMORIES' || String(pet.id || '').startsWith('memory-'))) {
      return false;
    }
    const rep = this.getLatestReportByUserId(userId, email);
    if (rep) {
      if (rep.status === 'LOST') return false;
      if (rep.status === 'SAFE' || (rep.status as any) === 'REUNITED') return true;
    }
    return this.hasSkippedReport(userId);
  }

  hasSkippedReport(userId: string): boolean {
    const rawUserId = userId.replace(/^(owner-)+/, '');
    return this.skippedReportUserIds.some((id) => {
      const clean = id.replace(/^(owner-)+/, '');
      return clean === rawUserId || id === userId || id === `owner-${rawUserId}`;
    });
  }

  hasCompletedReport(userId: string, email?: string): boolean {
    return !!this.getLatestReportByUserId(userId, email) || this.hasSkippedReport(userId);
  }

  saveOwnerProfile(profile: OwnerProfile, forceRemovePhoto = false): OwnerProfile {
    return this.executeTransaction(() => {
      const cleanEmail = profile.email?.trim().toLowerCase();
      const rawUserId = (profile.userId || profile.id || '').replace(/^owner-/, '');
      profile.userId = rawUserId;
      profile.id = rawUserId;

      const index = this.profiles.findIndex(
        (p) =>
          p.id === profile.id ||
          p.userId === profile.userId ||
          p.id === `owner-${rawUserId}` ||
          p.userId === rawUserId ||
          (cleanEmail && p.email && p.email.trim().toLowerCase() === cleanEmail)
      );

      // Cleanse any pet photo from owner profile
      if (isPetPhotoUrl(profile.photo)) {
        profile.photo = undefined;
      }

      let finalPhoto: string | undefined;
      if (forceRemovePhoto || profile.photo === '' || profile.photo === null) {
        finalPhoto = undefined;
      } else if (profile.photo && isValidOwnerPhoto(profile.photo)) {
        finalPhoto = profile.photo.trim();
      } else if (profile.photo === undefined && index >= 0 && this.profiles[index]?.photo && isValidOwnerPhoto(this.profiles[index].photo)) {
        // Retain existing valid Cloudinary photo only when photo is left untouched during metadata updates
        finalPhoto = this.profiles[index].photo;
      } else {
        finalPhoto = undefined;
      }

      if (!finalPhoto) {
        const activeUser = authService.getCurrentUser();
        if (activeUser?.avatar) {
          authService.updateCurrentUser({ avatar: undefined });
        }
      }

      sanitizeProfileLanguage(profile);
      const resolvedStreet = (profile as any).street || profile.streetOrLocality || '';
      profile.street = resolvedStreet;
      profile.streetOrLocality = resolvedStreet;

      // Enforce India-only territorial policy for standard users; verified reviewers keep their actual region
      const allowOutsideIndia = authService.isReviewer();
      if (!allowOutsideIndia) {
        if (profile.latitude != null && profile.longitude != null && (profile.latitude !== 0 || profile.longitude !== 0)) {
          if (!isCoordinatesInsideIndia(profile.latitude, profile.longitude)) {
            console.warn('[storageService] Stripping foreign coordinates from profile:', profile.latitude, profile.longitude);
            profile.latitude = undefined;
            profile.longitude = undefined;
          }
        }
        if (profile.state && !isVerifiedIndianState(profile.state)) {
          profile.state = 'Andhra Pradesh';
        }
        if (profile.district && isKnownNonIndianLocation(profile.district)) {
          profile.district = 'Krishna';
        }
        if (profile.approximateArea && isKnownNonIndianLocation(profile.approximateArea)) {
          profile.approximateArea = undefined;
        }
      }

      if (index >= 0) {
        this.profiles[index] = {
          ...this.profiles[index],
          ...profile,
          photo: finalPhoto,
          updatedAt: new Date().toISOString(),
        };
      } else {
        this.profiles.push({
          ...profile,
          photo: finalPhoto,
          updatedAt: new Date().toISOString(),
        });
      }

      const approxLoc =
        profile.approximateArea ||
        [profile.city, profile.district, profile.state].filter(Boolean).join(', ') ||
        'Local Neighborhood';

      // Update location and contact details on any existing reports for this owner
      let hasReport = false;
      for (const r of this.reports) {
        if (
          r.ownerId === profile.id ||
          r.ownerId === profile.userId ||
          r.ownerId === `owner-${rawUserId}` ||
          r.ownerId === rawUserId ||
          (profile.email && r.contactMechanism?.safeContactEmail?.trim().toLowerCase() === profile.email.trim().toLowerCase())
        ) {
          r.ownerApproximateLocation = approxLoc;
          if (!r.lastKnownLocation || r.lastKnownLocation === 'Local Neighborhood') {
            r.lastKnownLocation = approxLoc;
          }
          if (profile.latitude) r.lastKnownLatitude = profile.latitude;
          if (profile.longitude) r.lastKnownLongitude = profile.longitude;
          if (profile.phone && r.contactMechanism) r.contactMechanism.safeContactPhone = profile.phone;
          if (profile.email && r.contactMechanism) r.contactMechanism.safeContactEmail = profile.email;
          r.updatedAt = new Date().toISOString();
          hasReport = true;
        }
      }

      // If owner has a registered pet profile but no report yet, auto-create the Safe at Home report with the newly saved location
      if (!hasReport) {
        const pet = this.getPetProfileByUserId(profile.userId || profile.id, profile.email);
        if (pet) {
          const reportId = `LOST-${pet.id.replace(/^pet-/, '').replace(/^dog-/, '')}`;
          if (!this.isReportOrPetDeleted(reportId, pet.id)) {
            const newReport: LostReport = {
              id: reportId,
              dogId: pet.id,
              ownerId: rawUserId,
              dog: { ...pet, primaryPhoto: pet.primaryPhoto || '', photos: pet.photos?.length ? pet.photos : [] },
              ownerApproximateLocation: approxLoc,
              lastKnownLocation: approxLoc,
              lastKnownLatitude: profile.latitude,
              lastKnownLongitude: profile.longitude,
              dateLost: new Date().toISOString().split('T')[0],
              timeLost: '12:00 PM',
              additionalNotes: '',
              status: 'SAFE',
              contactMechanism: {
                showPhone: true,
                showEmail: true,
                safeContactPhone: profile.phone || '',
                safeContactEmail: profile.email || '',
                contactNote: 'Safe at home with loving family.',
              },
              sightingCount: 0,
              createdAt: pet.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            this.reports.unshift(newReport);
          }
        }
      }

      // Background sync to Firebase and Firebase
      firebaseSyncService
        .syncOwnerProfile(profile, profile.userId || profile.id)
        .catch((e) => console.warn('[Firebase Sync Owner Notice]:', e));
      if (firebaseSyncService.isConfigured()) {
        firebaseSyncService
          .syncOwnerProfile(profile, profile.userId || profile.id)
          .catch((e) => console.warn('[Firebase Sync Owner Notice]:', e));
      }

      return profile;
    });
  }

  // PRIVACY HELPER: Computes safe public approximate location
  formatPublicApproximateLocation(district: string, state: string, locality?: string): string {
    const loc = locality ? locality.replace(/house\s*#?\d+|flat\s*#?\d+|door\s*#?\d+/gi, '').trim() : '';
    if (loc && loc.length > 2) {
      return `Near ${loc}, ${district}`;
    }
    return `${district}, ${state}`;
  }


  // LISTING REPORTING
  submitListingReport(
    reportId: string,
    dogName: string,
    category: ListingReportCategory,
    details?: string,
    reporterUserId?: string
  ): ListingReport {
    return this.executeTransaction(() => {
      const report: ListingReport = {
        id: `rep-listing-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reportId,
        dogName,
        category,
        details: details?.trim() || undefined,
        reporterUserId: reporterUserId || undefined,
        createdAt: new Date().toISOString(),
        status: 'PENDING',
      };
      this.listingReports.unshift(report);
      return report;
    });
  }

  getListingReports(): ListingReport[] {
    return [...this.listingReports];
  }

  // USER REPORTING
  submitUserReport(
    targetUserId: string,
    targetUserName: string | undefined,
    category: UserReportCategory,
    details?: string,
    reporterUserId?: string
  ): UserReport {
    return this.executeTransaction(() => {
      const report: UserReport = {
        id: `rep-user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        targetUserId,
        targetUserName,
        category,
        details: details?.trim() || undefined,
        reporterUserId: reporterUserId || undefined,
        createdAt: new Date().toISOString(),
        status: 'PENDING',
      };
      this.userReports.unshift(report);
      return report;
    });
  }

  getUserReports(): UserReport[] {
    return [...this.userReports];
  }

  // USER BLOCKING
  blockUser(userId: string, userName?: string): void {
    this.executeTransaction(() => {
      if (!this.isUserBlocked(userId)) {
        this.blockedUsers.push({
          blockedUserId: userId,
          blockedUserName: userName,
          blockedAt: new Date().toISOString(),
        });
      }
    });
  }

  unblockUser(userId: string): void {
    this.executeTransaction(() => {
      this.blockedUsers = this.blockedUsers.filter((b) => b.blockedUserId !== userId);
    });
  }

  getBlockedUsers(): BlockedUserRecord[] {
    return [...this.blockedUsers];
  }

  getBlockedUserIds(): string[] {
    return this.blockedUsers.map((b) => b.blockedUserId);
  }

  isUserBlocked(userId: string): boolean {
    return this.blockedUsers.some((b) => b.blockedUserId === userId);
  }

  // ==========================================
  // ADMIN & COMMUNITY DATA MANAGEMENT METHODS
  // ==========================================

  getAllRegisteredUsers(): User[] {
    const userMap = new Map<string, User>();

    // 1. From Registered Users Storage
    try {
      const storedUsers = localStorage.getItem(USERS_KEY);
      const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
      users.forEach((u) => {
        if (u && u.email) userMap.set(u.email.toLowerCase().trim(), u);
      });
    } catch {}

    // 2. From Active Firebase Session
    try {
      const activeUser = authService.getCurrentUser();
      if (activeUser && activeUser.email && !userMap.has(activeUser.email.toLowerCase().trim())) {
        userMap.set(activeUser.email.toLowerCase().trim(), activeUser);
      }
    } catch {}

    // 3. Inferred from Owner Profiles
    try {
      this.profiles.forEach((p) => {
        if (p.email && p.email.includes('@')) {
          const emailKey = p.email.toLowerCase().trim();
          if (!userMap.has(emailKey)) {
            userMap.set(emailKey, {
              id: p.userId || p.id || `user-${Date.now()}`,
              name: p.fullName || emailKey.split('@')[0],
              email: p.email,
              phone: p.phone,
              isAdmin: emailKey === 'jksurampudi5@gmail.com',
              createdAt: p.updatedAt || new Date().toISOString(),
            });
          }
        }
      });
    } catch {}

    // 4. Inferred from Lost Reports
    try {
      this.reports.forEach((r) => {
        const contactEmail = r.contactMechanism?.safeContactEmail;
        if (contactEmail && contactEmail.includes('@')) {
          const emailKey = contactEmail.toLowerCase().trim();
          if (!userMap.has(emailKey)) {
            const rawOwner = (r.ownerId || '').replace(/^owner-/, '');
            userMap.set(emailKey, {
              id: rawOwner || `user-${Date.now()}`,
              name: rawOwner ? rawOwner.charAt(0).toUpperCase() + rawOwner.slice(1) : 'Pet Parent',
              email: contactEmail,
              phone: r.contactMechanism?.safeContactPhone,
              isAdmin: emailKey === 'jksurampudi5@gmail.com',
              createdAt: r.createdAt || new Date().toISOString(),
            });
          }
        }
      });
    } catch {}

    return Array.from(userMap.values())
      .filter((u) => {
        if (this.isUserDeleted(u.id)) return false;
        if (u.email && this.isUserDeleted(u.email)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  getAllOwnerProfiles(): OwnerProfile[] {
    try {
      const storedProfiles = localStorage.getItem(PROFILES_KEY);
      if (storedProfiles) {
        this.profiles = JSON.parse(storedProfiles);
      }
    } catch {}
    return [...this.profiles];
  }

  getAllSightings(): Sighting[] {
    try {
      const storedSightings = localStorage.getItem(SIGHTINGS_KEY);
      if (storedSightings) {
        this.sightings = JSON.parse(storedSightings);
      }
    } catch {}
    return [...this.sightings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  /**
   * Determines if two adoption pet records represent the exact same pet
   * based on pet ID, caretaker ID, normalized pet name, phone, email, or flyer.
   */
  isSameAdoptionPet(a: AdoptionPet, b: AdoptionPet): boolean {
    if (a.id && b.id && a.id === b.id) return true;

    // Do not collapse baseline demo pets against each other unless explicit IDs match
    const isBaselineA = a.id === 'ADOPT-1001' || a.id === 'ADOPT-1002';
    const isBaselineB = b.id === 'ADOPT-1001' || b.id === 'ADOPT-1002';
    if (isBaselineA || isBaselineB) return a.id === b.id;

    const nameA = a.petName?.trim().toLowerCase();
    const nameB = b.petName?.trim().toLowerCase();
    if (!nameA || !nameB || nameA !== nameB) return false;

    // Same User ID
    if (a.userId && b.userId) {
      const uA = a.userId.replace(/^owner-/, '');
      const uB = b.userId.replace(/^owner-/, '');
      if (uA === uB) return true;
    }

    // Same caretaker phone (matching last 10 digits)
    const phoneA = (a.rawContactPhone || a.contactPhone || '').replace(/\D/g, '');
    const phoneB = (b.rawContactPhone || b.contactPhone || '').replace(/\D/g, '');
    if (phoneA.length >= 10 && phoneB.length >= 10 && phoneA.slice(-10) === phoneB.slice(-10)) {
      return true;
    }

    // Same caretaker email
    const emailA = (a.rawContactEmail || a.contactEmail || '').trim().toLowerCase();
    const emailB = (b.rawContactEmail || b.contactEmail || '').trim().toLowerCase();
    if (emailA && emailB && emailA === emailB && !emailA.includes('•') && !emailB.includes('•')) {
      return true;
    }

    // Same listingGroupId
    if (a.listingGroupId && b.listingGroupId && a.listingGroupId === b.listingGroupId) {
      return true;
    }

    // Same flyer poster image
    if (a.flyerPhoto && b.flyerPhoto && a.flyerPhoto === b.flyerPhoto) {
      return true;
    }

    return false;
  }

  /**
   * Finds an existing adoption pet matching the query to update instead of creating duplicates.
   */
  findMatchingAdoptionPet(query: Partial<AdoptionPet>): AdoptionPet | undefined {
    const all = this.getAllAdoptionPets();
    if (query.id) {
      const byId = all.find((p) => p.id === query.id);
      if (byId) return byId;
    }

    const queryName = query.petName?.trim().toLowerCase();
    if (!queryName) return undefined;

    return all.find((p) => {
      if (p.id === 'ADOPT-1001' || p.id === 'ADOPT-1002') return false;
      const pName = p.petName?.trim().toLowerCase();
      if (pName !== queryName) return false;

      // Match user ID
      if (query.userId && p.userId) {
        const uA = query.userId.replace(/^owner-/, '');
        const uB = p.userId.replace(/^owner-/, '');
        if (uA === uB) return true;
      }

      // Match phone digits
      const qPhone = (query.rawContactPhone || query.contactPhone || '').replace(/\D/g, '');
      const pPhone = (p.rawContactPhone || p.contactPhone || '').replace(/\D/g, '');
      if (qPhone.length >= 10 && pPhone.length >= 10 && qPhone.slice(-10) === pPhone.slice(-10)) {
        return true;
      }

      // Match email
      const qEmail = (query.rawContactEmail || query.contactEmail || '').trim().toLowerCase();
      const pEmail = (p.rawContactEmail || p.contactEmail || '').trim().toLowerCase();
      if (qEmail && pEmail && qEmail === pEmail && !qEmail.includes('•') && !pEmail.includes('•')) {
        return true;
      }

      // Match listingGroupId
      if (query.listingGroupId && p.listingGroupId && query.listingGroupId === p.listingGroupId) {
        return true;
      }

      // Match flyerPhoto
      if (query.flyerPhoto && p.flyerPhoto && query.flyerPhoto === p.flyerPhoto) {
        return true;
      }

      return false;
    });
  }

  getAllAdoptionPets(): AdoptionPet[] {
    try {
      const stored = localStorage.getItem(ADOPTION_PETS_KEY);
      if (stored) {
        this.adoptionPets = JSON.parse(stored);
      }
    } catch {}
    this.adoptionPets = (this.adoptionPets || []).filter(
      (p) => p && p.id !== 'ADOPT-1001' && p.id !== 'ADOPT-1002' && p.petName !== 'Chintu' && p.petName !== 'Bella'
    );

    // Automatic deduplication to guarantee no duplicate listings ever exist
    const deduplicated: AdoptionPet[] = [];
    for (const pet of this.adoptionPets) {
      const existingIdx = deduplicated.findIndex((existing) => this.isSameAdoptionPet(existing, pet));
      if (existingIdx === -1) {
        deduplicated.push(pet);
      } else {
        const existing = deduplicated[existingIdx];
        const petTime = new Date(pet.updatedAt || pet.createdAt || 0).getTime();
        const existingTime = new Date(existing.updatedAt || existing.createdAt || 0).getTime();
        if (petTime >= existingTime) {
          deduplicated[existingIdx] = { ...existing, ...pet, id: existing.id || pet.id };
        }
      }
    }

    if (deduplicated.length !== this.adoptionPets.length) {
      this.adoptionPets = deduplicated;
      this.commitAllStorage();
    }

    return [...this.adoptionPets].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getAdoptionPetById(id: string): AdoptionPet | undefined {
    return this.getAllAdoptionPets().find((p) => p.id === id);
  }

  getAdoptionPetsByUserId(userId?: string, email?: string, phone?: string): AdoptionPet[] {
    const all = this.getAllAdoptionPets();
    if (!userId && !email && !phone) return [];
    const cleanEmail = email?.trim().toLowerCase();
    const rawUserId = (userId || '').replace(/^owner-/, '');
    const cleanPhone = (phone || '').replace(/\D/g, '');

    return all.filter((p) => {
      // Exclude community baseline demo pets from user-created list
      if (p.id === 'ADOPT-1001' || p.id === 'ADOPT-1002') return false;
      if (userId && (p.userId === userId || p.userId === `owner-${userId}` || p.userId === rawUserId)) return true;
      if (cleanEmail && p.contactEmail && p.contactEmail.trim().toLowerCase() === cleanEmail) return true;
      if (cleanPhone && cleanPhone.length >= 10 && p.contactPhone && p.contactPhone.replace(/\D/g, '') === cleanPhone) return true;
      return false;
    });
  }

  getAdoptionPetByUserId(userId?: string, email?: string, phone?: string): AdoptionPet | undefined {
    const list = this.getAdoptionPetsByUserId(userId, email, phone);
    return list.length > 0 ? list[0] : undefined;
  }

  addAdoptionPet(pet: AdoptionPet): AdoptionPet {
    return this.executeTransaction(() => {
      const now = new Date().toISOString();
      const existing = this.findMatchingAdoptionPet(pet);
      const targetId = existing?.id || pet.id || `ADOPT-${Date.now().toString().slice(-6)}`;

      const savedPet: AdoptionPet = {
        ...(existing || {}),
        ...pet,
        id: targetId,
        status: pet.status || existing?.status || 'AVAILABLE',
        createdAt: existing?.createdAt || pet.createdAt || now,
        updatedAt: now,
      };

      // Remove any existing records that match this pet to enforce strict uniqueness (no duplicates)
      this.adoptionPets = [
        savedPet,
        ...this.adoptionPets.filter((p) => p.id !== targetId && !this.isSameAdoptionPet(p, savedPet))
      ];

      this.commitAllStorage();
      this.notifyUpdate();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findlostpuppy_adoption_pets_updated', { detail: savedPet }));
      }
      firebaseSyncService.syncAdoptionPet(savedPet).catch((e) => console.warn('[Firebase Sync Adoption Notice]:', e));
      return savedPet;
    });
  }

  updateAdoptionPet(id: string, updates: Partial<AdoptionPet>): AdoptionPet | null {
    return this.executeTransaction(() => {
      const index = this.adoptionPets.findIndex((p) => p.id === id);
      if (index === -1) return null;
      const updated: AdoptionPet = {
        ...this.adoptionPets[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.adoptionPets[index] = updated;
      this.commitAllStorage();
      this.notifyUpdate();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findlostpuppy_adoption_pets_updated', { detail: updated }));
      }
      firebaseSyncService.syncAdoptionPet(updated).catch((e) => console.warn('[Firebase Sync Adoption Notice]:', e));
      return updated;
    });
  }

  deleteAdoptionPet(id: string): boolean {
    return this.executeTransaction(() => {
      const petToDelete = this.adoptionPets.find((p) => p.id === id);
      if (petToDelete) {
        if (petToDelete.photo && isCloudinaryUrl(petToDelete.photo)) {
          storageBucketService.deleteMedia(petToDelete.photo).catch(() => {});
        }
        if (petToDelete.flyerPhoto && isCloudinaryUrl(petToDelete.flyerPhoto)) {
          storageBucketService.deleteMedia(petToDelete.flyerPhoto).catch(() => {});
        }
      }
      this.adoptionPets = this.adoptionPets.filter((p) => p.id !== id);
      this.commitAllStorage();
      this.notifyUpdate();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findlostpuppy_adoption_pets_updated', { detail: { id, deleted: true } }));
      }
      firebaseSyncService.deleteAdoptionPet(id).catch((e) => console.warn('[Firebase Delete Adoption Notice]:', e));
      return true;
    });
  }

  deleteUserAsAdmin(userId: string, email?: string): boolean {
    const userEmail = email?.toLowerCase().trim() ||
      this.profiles.find((p) => p.userId === userId || p.id === userId || p.id === userId.replace(/^owner-/, ''))?.email?.toLowerCase().trim() ||
      this.getAllRegisteredUsers().find((u) => u.id === userId || u.id === userId.replace(/^owner-/, ''))?.email?.toLowerCase().trim();

    return this.executeTransaction(() => {
      this.deleteUserAccount(userId, userEmail);
      const rawId = userId.replace(/^owner-/, '');
      this.deletedUserIds = Array.from(new Set([...this.deletedUserIds, userId, rawId, `owner-${rawId}`]));
      localStorage.setItem(DELETED_USERS_KEY, JSON.stringify(this.deletedUserIds));

      if (userEmail) {
        this.deletedUserEmails = Array.from(new Set([...this.deletedUserEmails, userEmail]));
        localStorage.setItem(DELETED_USER_EMAILS_KEY, JSON.stringify(this.deletedUserEmails));
      }

      firebaseSyncService.deleteUserAsAdmin(userId, userEmail).catch((e) => console.warn('[Firebase Delete User Notice]:', e));
      return true;
    });
  }

  deletePetAsAdmin(petId: string): boolean {
    return this.deletePetProfile(petId);
  }

  deleteAdoptionPetAsAdmin(petId: string): boolean {
    return this.deleteAdoptionPet(petId);
  }

  deleteSightingAsAdmin(sightingId: string): boolean {
    return this.executeTransaction(() => {
      const target = this.sightings.find((s) => s.id === sightingId);
      if (target) {
        const canonicalRepId = normalizeReportId(target.reportId);
        const report = this.reports.find(
          (r) => normalizeReportId(r.id) === canonicalRepId || r.id === target.reportId
        );
        if (report && report.sightingCount > 0) {
          report.sightingCount -= 1;
        }
      }
      this.sightings = this.sightings.filter((s) => s.id !== sightingId);
      this.deletedSightingIds = Array.from(new Set([...this.deletedSightingIds, sightingId]));
      localStorage.setItem(DELETED_SIGHTINGS_KEY, JSON.stringify(this.deletedSightingIds));
      firebaseSyncService.deleteSightingAsAdmin(sightingId).catch((e) => console.warn('[Firebase Delete Sighting Notice]:', e));
      return true;
    });
  }

  exportFullDatabaseJSON(): string {
    const payload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      users: this.getAllRegisteredUsers(),
      profiles: this.getAllOwnerProfiles(),
      pets: this.getAllPets(),
      reports: this.getAllReports(),
      sightings: this.getAllSightings(),
      adoptionPets: this.getAllAdoptionPets(),
      listingReports: this.getListingReports(),
      userReports: this.getUserReports(),
      blockedUsers: this.getBlockedUsers(),
    };
    return JSON.stringify(payload, null, 2);
  }

  importFullDatabaseJSON(jsonStr: string): { success: boolean; error?: string; importedCounts?: any } {
    try {
      const data = JSON.parse(jsonStr);
      if (!data || typeof data !== 'object') {
        return { success: false, error: 'Invalid JSON payload format.' };
      }

      return this.executeTransaction(() => {
        let addedUsers = 0;
        let addedProfiles = 0;
        let addedPets = 0;
        let addedReports = 0;
        let addedSightings = 0;

        if (Array.isArray(data.users)) {
          const currentUsers = this.getAllRegisteredUsers();
          const userMap = new Map<string, User>();
          currentUsers.forEach((u) => userMap.set(u.email.toLowerCase(), u));
          data.users.forEach((u: User) => {
            if (u && u.email && !userMap.has(u.email.toLowerCase())) {
              userMap.set(u.email.toLowerCase(), u);
              addedUsers++;
            }
          });
          localStorage.setItem(USERS_KEY, JSON.stringify(Array.from(userMap.values())));
        }

        if (Array.isArray(data.profiles)) {
          const prMap = new Map<string, OwnerProfile>();
          this.profiles.forEach((pr) => prMap.set(pr.userId || pr.id, pr));
          data.profiles.forEach((pr: OwnerProfile) => {
            if (pr && (pr.userId || pr.id)) {
              const key = pr.userId || pr.id;
              if (!prMap.has(key)) {
                prMap.set(key, pr);
                addedProfiles++;
              } else {
                const existing = prMap.get(key)!;
                const cloudStreet = (pr as any).street || pr.streetOrLocality || '';
                const existingStreet = (existing as any).street || existing.streetOrLocality || '';
                const finalStreet = cloudStreet || existingStreet;
                prMap.set(key, {
                  ...existing,
                  ...pr,
                  street: finalStreet,
                  streetOrLocality: finalStreet,
                  city: pr.city || existing.city || '',
                  mandalOrMunicipality: pr.mandalOrMunicipality || existing.mandalOrMunicipality || '',
                  district: pr.district || existing.district || '',
                  state: pr.state || existing.state || '',
                  pinCode: pr.pinCode || existing.pinCode || '',
                  photo: (!isPetPhotoUrl(pr.photo) ? pr.photo : undefined) || (!isPetPhotoUrl(existing.photo) ? existing.photo : undefined),
                });
              }
            }
          });
          this.profiles = Array.from(prMap.values());
        }

        if (Array.isArray(data.pets)) {
          const pMap = new Map<string, DogProfile>();
          this.pets.forEach((p) => pMap.set(p.id, p));
          data.pets.forEach((p: DogProfile) => {
            if (p && p.id && !this.isReportOrPetDeleted(undefined, p.id, p.id)) {
              const existing = pMap.get(p.id);
              if (!existing) {
                pMap.set(p.id, p);
                addedPets++;
              } else {
                pMap.set(p.id, {
                  ...existing,
                  ...p,
                  primaryPhoto: p.primaryPhoto !== undefined ? p.primaryPhoto : existing.primaryPhoto,
                  photos: p.photos !== undefined ? p.photos : existing.photos,
                  updatedAt: p.updatedAt || new Date().toISOString(),
                });
              }
            }
          });
          this.pets = Array.from(pMap.values());
        }

        if (Array.isArray(data.reports)) {
          const repMap = new Map<string, LostReport>();
          this.reports.forEach((r) => repMap.set(normalizeReportId(r.id), r));
          data.reports.forEach((r: LostReport) => {
            if (r && r.id && !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)) {
              const canon = normalizeReportId(r.id);
              const existing = repMap.get(canon);
              if (!existing) {
                repMap.set(canon, r);
                addedReports++;
              } else {
                repMap.set(canon, {
                  ...existing,
                  ...r,
                  dog: {
                    ...existing.dog,
                    ...r.dog,
                    primaryPhoto: r.dog?.primaryPhoto !== undefined ? r.dog.primaryPhoto : existing.dog?.primaryPhoto,
                    photos: r.dog?.photos !== undefined ? r.dog.photos : existing.dog?.photos,
                  },
                  updatedAt: r.updatedAt || new Date().toISOString(),
                });
              }
            }
          });
          this.reports = Array.from(repMap.values());
        }

        if (Array.isArray(data.sightings)) {
          const sMap = new Map<string, Sighting>();
          this.sightings.forEach((s) => sMap.set(s.id, s));
          data.sightings.forEach((s: Sighting) => {
            if (s && s.id && !sMap.has(s.id) && !this.isReportOrPetDeleted(s.reportId) && !this.isSightingDeleted(s.id)) {
              sMap.set(s.id, s);
              addedSightings++;
            }
          });
          this.sightings = Array.from(sMap.values());
        }

        return {
          success: true,
          importedCounts: {
            users: addedUsers,
            profiles: addedProfiles,
            pets: addedPets,
            reports: addedReports,
            sightings: addedSightings,
          },
        };
      });
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to parse backup JSON.' };
    }
  }

  mergeCommunityData(remoteData: any): void {
    if (!remoteData || typeof remoteData !== 'object') return;
    try {
      this.executeTransaction(() => {
        if (Array.isArray(remoteData.reports) && remoteData.reports.length > 0) {
          const repMap = new Map<string, LostReport>();
          // Cloud reports from Firebase are the single source of truth
          for (const r of remoteData.reports) {
            if (r && r.id) {
              const canon = normalizeReportId(r.id);
              if (this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)) {
                continue;
              }
              repMap.set(canon, r);
            }
          }

          // Retain only local reports that were freshly created by the user and haven't synced yet
          for (const r of this.reports) {
            const canon = normalizeReportId(r.id);
            if (!repMap.has(canon) && !this.isReportOrPetDeleted(r.id, r.dogId, r.dog?.id)) {
              const rawOwnerId = (r.ownerId || '').replace(/^owner-/, '');
              const isLocalUserReport = rawOwnerId.startsWith('user-') || rawOwnerId.startsWith('parent-');
              if (isLocalUserReport) {
                repMap.set(canon, r);
              }
            }
          }
          this.reports = Array.from(repMap.values());
        }

        if (Array.isArray(remoteData.sightings)) {
          const sMap = new Map<string, Sighting>();
          for (const s of remoteData.sightings) {
            if (s && s.id && !this.isReportOrPetDeleted(s.reportId) && !this.isSightingDeleted(s.id)) {
              sMap.set(s.id, s);
            }
          }
          for (const s of this.sightings) {
            if (!sMap.has(s.id) && !this.isReportOrPetDeleted(s.reportId) && !this.isSightingDeleted(s.id)) {
              sMap.set(s.id, s);
            }
          }
          this.sightings = Array.from(sMap.values());
        }

        if (Array.isArray(remoteData.pets) && remoteData.pets.length > 0) {
          const pMap = new Map<string, DogProfile>();
          for (const p of remoteData.pets) {
            if (p && p.id && !this.isReportOrPetDeleted(undefined, p.id, p.id)) {
              pMap.set(p.id, p);
            }
          }
          // Retain un-synced local pets (especially freshly saved Paw Memories for Firebase UIDs)
          for (const p of this.pets) {
            if (!pMap.has(p.id) && !this.isReportOrPetDeleted(undefined, p.id, p.id)) {
              const cleanOwner = (p.ownerId || '').replace(/^owner-/, '');
              const isLocalPrefix = cleanOwner.startsWith('user-') || cleanOwner.startsWith('parent-');
              const isMemory = p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-');
              if (isLocalPrefix || isMemory) {
                pMap.set(p.id, p);
              }
            }
          }
          this.pets = Array.from(pMap.values());
        }

        if (Array.isArray(remoteData.profiles) && remoteData.profiles.length > 0) {
          const prMap = new Map<string, OwnerProfile>();
          // Deep non-destructive merge: retain local rich structured location data
          for (const localPr of this.profiles) {
            const key = localPr.userId || localPr.id;
            if (key) prMap.set(key, { ...localPr });
          }
          for (const pr of remoteData.profiles) {
            if (pr && (pr.userId || pr.id)) {
              const key = pr.userId || pr.id;
              const existing = prMap.get(key);
              if (existing) {
                prMap.set(key, {
                  ...existing,
                  ...pr,
                  fullName: pr.fullName?.trim() || existing.fullName,
                  phone: pr.phone?.trim() || existing.phone,
                  state: existing.state || pr.state,
                  district: existing.district || pr.district,
                  mandalOrMunicipality: existing.mandalOrMunicipality || pr.mandalOrMunicipality,
                  city: existing.city || pr.city,
                  pinCode: existing.pinCode || pr.pinCode,
                  stateCode: existing.stateCode || pr.stateCode,
                  districtCode: existing.districtCode || pr.districtCode,
                  subDistrictCode: existing.subDistrictCode || pr.subDistrictCode,
                  latitude: existing.latitude || pr.latitude,
                  longitude: existing.longitude || pr.longitude,
                  approximateArea: existing.approximateArea || pr.approximateArea,
                  photo: (pr.photo && isValidOwnerPhoto(pr.photo))
                    ? pr.photo
                    : (existing.photo && isValidOwnerPhoto(existing.photo))
                      ? existing.photo
                      : undefined,
                });
              } else {
                prMap.set(key, {
                  ...pr,
                  photo: (pr.photo && isValidOwnerPhoto(pr.photo)) ? pr.photo : undefined,
                });
              }
            }
          }
          this.profiles = Array.from(prMap.values());
        }

        if (Array.isArray(remoteData.users)) {
          const currentUsers = this.getAllRegisteredUsers();
          const userMap = new Map<string, User>();
          for (const u of remoteData.users) {
            if (u && u.email) {
              userMap.set(u.email.toLowerCase(), u);
            }
          }
          for (const u of currentUsers) {
            if (u && u.email && !userMap.has(u.email.toLowerCase())) {
              userMap.set(u.email.toLowerCase(), u);
            }
          }
          localStorage.setItem(USERS_KEY, JSON.stringify(Array.from(userMap.values())));
        }
      });
    } catch (e) {
      console.warn('Community sync merge failed:', e);
    }
  }

  /** Merges accessible Firebase records into local storage and signals synchronization success or failure; returns a success flag. */
  async pullFromFirebase(force: boolean = false): Promise<boolean> {
    try {
      if (!isFirebaseConfigured()) return true;
      if (force) {
        firebaseSyncService.clearSyncError();
      }
      const data = await firebaseSyncService.fetchAllCloudData();
      if (!data) {
        const syncStatus = await firebaseSyncService.getStatus();
        if (!syncStatus.errorMessage) {
          // Normal unauthenticated or initial resolving state; do not trigger error banner
          return true;
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('findlostpuppy_cloud_sync_failed'));
        }
        return false;
      }

      const { profiles, pets, reports, sightings, suggestions } = data;

      // Map Firebase profiles to OwnerProfile and User (Sanitizing any raw UUID strings)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const sanitizeName = (rawName?: string, email?: string): string => {
        if (!rawName || uuidRegex.test(rawName.trim())) {
          if (email?.toLowerCase().includes('jksurampudi5')) return 'Jaya Krishna';
          if (email && email.includes('@')) {
            const prefix = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim();
            return prefix ? prefix.charAt(0).toUpperCase() + prefix.slice(1) : 'Pet Parent';
          }
          return 'Pet Parent';
        }
        return rawName.trim();
      };

      const mappedProfiles: OwnerProfile[] = (profiles || [])
        .filter((p: any) => !this.isUserDeleted(p.id))
        .map((p: any) => {
          const resolvedStreet = p.street || p.streetOrLocality || '';
          const existingLocal = this.getOwnerProfileByUserId(p.id, p.email);

          // 1. Resolve Phone: from Firestore doc, fallback to user's reports, fallback to local
          let resolvedPhone = (p.phone || '').trim();
          if (!resolvedPhone) {
            const userReport = (reports || []).find(
              (r: any) =>
                (r.ownerId === p.id || r.user_id === p.id || r.id === p.id) &&
                (r.contactMechanism?.safeContactPhone || r.contact_phone)
            );
            if (userReport) {
              resolvedPhone = (userReport.contactMechanism?.safeContactPhone || userReport.contact_phone || '').trim();
            }
          }
          if (!resolvedPhone && existingLocal?.phone) {
            resolvedPhone = existingLocal.phone.trim();
          }

          // 2. Resolve Photo: from Firestore doc, fallback to existing local valid photo
          let resolvedPhoto = isValidOwnerPhoto(p.photo || p.avatar_url) ? (p.photo || p.avatar_url).trim() : undefined;
          if (!resolvedPhoto && existingLocal?.photo && isValidOwnerPhoto(existingLocal.photo)) {
            resolvedPhoto = existingLocal.photo.trim();
          }

          return {
            id: p.id,
            userId: p.id,
            fullName: sanitizeName(p.fullName || p.name, p.email),
            email: p.email,
            phone: resolvedPhone,
            address: p.address || existingLocal?.address || '',
            photo: resolvedPhoto,
            preferredContact: p.preferredContact || existingLocal?.preferredContact || 'phone',
            state: p.state || existingLocal?.state || '',
            district: p.district || existingLocal?.district || '',
            mandalOrMunicipality: p.mandalOrMunicipality || existingLocal?.mandalOrMunicipality || '',
            city: p.city || existingLocal?.city || '',
            street: resolvedStreet || existingLocal?.street || '',
            streetOrLocality: resolvedStreet || existingLocal?.streetOrLocality || '',
            pinCode: p.pinCode || existingLocal?.pinCode || '',
            stateCode: p.stateCode ?? existingLocal?.stateCode ?? null,
            districtCode: p.districtCode ?? existingLocal?.districtCode ?? null,
            subDistrictCode: p.subDistrictCode ?? existingLocal?.subDistrictCode ?? null,
            localityCode: p.localityCode ?? existingLocal?.localityCode ?? null,
            latitude: p.latitude !== undefined && p.latitude !== null ? Number(p.latitude) : existingLocal?.latitude,
            longitude: p.longitude !== undefined && p.longitude !== null ? Number(p.longitude) : existingLocal?.longitude,
            approximateArea: p.approximateArea || existingLocal?.approximateArea || '',
            hasLocationConsent: true,
            updatedAt: p.updatedAt || p.createdAt || new Date().toISOString(),
          };
        });

      const mappedUsers: User[] = (profiles || [])
        .filter((p: any) => !this.isUserDeleted(p.id))
        .map((p: any) => {
          const matchedProfile = mappedProfiles.find((mp) => mp.id === p.id || mp.userId === p.id);
          return {
            id: p.id,
            name: sanitizeName(p.fullName || p.name, p.email),
            email: p.email,
            phone: matchedProfile?.phone || p.phone,
            avatar: matchedProfile?.photo || (isValidOwnerPhoto(p.photo || p.avatar_url) ? (p.photo || p.avatar_url) : undefined),
            isAdmin: p.email?.toLowerCase().trim() === 'jksurampudi5@gmail.com',
            createdAt: p.createdAt || p.updatedAt || new Date().toISOString(),
          };
        });

      // Map Firebase pets to DogProfile
      const mappedPets: DogProfile[] = (pets || []).map((p: any) => {
        const photo = resolveGenericMediaUrl(p.primaryPhoto || p.photo_url);
        const remoteOwnerId = p.ownerId || p.user_id;
        const existingLocal = this.pets.find(
          (lp) =>
            lp.id === p.id ||
            (p.petId && lp.id === p.petId) ||
            (remoteOwnerId && lp.ownerId === remoteOwnerId),
        );
        return {
          id: p.id,
          ownerId: remoteOwnerId,
          name: p.name,
          breed: p.breed || 'Companion Pet',
          gender: p.gender || 'Male',
          age: p.age || existingLocal?.age || '2 years',
          size: p.size || existingLocal?.size || 'Medium (10-25kg)',
          color: p.color || '',
          distinguishingMarks: p.distinguishingMarks || p.markings || '',
          collarInfo: p.collarInfo || '',
          primaryPhoto: photo,
          photos: p.photos && p.photos.length > 0 ? p.photos : (photo ? [photo] : []),
          destination:
            p.destination ||
            existingLocal?.destination ||
            (String(p.petId || p.id || '').startsWith('memory-') ? 'PAW_MEMORIES' : 'SAFE_PETS'),
          memoryStory: p.memoryStory ?? existingLocal?.memoryStory,
          createdAt: p.createdAt || p.created_at || new Date().toISOString(),
        };
      });

      // Map Firebase missing_reports to LostReport
      const mappedReports: LostReport[] = (reports || []).map((r: any) => {
        const petInfo = (pets || []).find((p: any) => p.id === r.dogId || p.id === r.pet_id || p.ownerId === r.ownerId);
        const photo = resolveGenericMediaUrl(r.petPhoto || r.pet_photo || petInfo?.primaryPhoto || petInfo?.photo_url);
        const derivedOwnerId = r.ownerId || r.user_id || petInfo?.ownerId || petInfo?.user_id || '';
        return {
          id: r.reportId || r.id,
          dogId: r.dogId || r.pet_id,
          ownerId: derivedOwnerId,
          dog: {
            id: r.dogId || r.pet_id,
            ownerId: derivedOwnerId,
            name: r.petName || r.pet_name || petInfo?.name || 'Pet',
            breed: petInfo?.breed || 'Companion Dog',
            gender: petInfo?.gender || 'Male',
            age: '2 years',
            size: 'Medium (10-25kg)',
            color: petInfo?.color || '',
            distinguishingMarks: petInfo?.distinguishingMarks || petInfo?.markings || '',
            collarInfo: petInfo?.collarInfo || '',
            primaryPhoto: photo,
            photos: photo ? [photo] : [],
            createdAt: r.createdAt || r.created_at || new Date().toISOString(),
          },
          ownerApproximateLocation: r.ownerApproximateLocation || r.district || 'West Godavari',
          lastKnownLocation: r.lastKnownLocation || r.landmark || 'Nearby',
          dateLost: r.dateLost || (r.createdAt || r.created_at ? (r.createdAt || r.created_at).split('T')[0] : new Date().toISOString().split('T')[0]),
          timeLost: r.timeLost || '12:00 PM',
          status: r.status || (r.is_resolved ? 'SAFE' : 'LOST'),
          contactMechanism: {
            showPhone: true,
            showEmail: true,
            safeContactPhone: r.contactMechanism?.safeContactPhone || r.contact_phone || '',
            safeContactEmail: r.contactMechanism?.safeContactEmail || r.contact_email || '',
            contactNote: 'Please contact immediately if spotted.',
          },
          sightingCount: r.sightingCount || (sightings || []).filter((s: any) => s.reportId === r.id || s.report_id === r.id || s.pet_id === r.pet_id).length,
          createdAt: r.createdAt || r.created_at || new Date().toISOString(),
          updatedAt: r.updatedAt || new Date().toISOString(),
        };
      });

      // Map Firebase sightings to Sighting
      const mappedSightings: Sighting[] = (sightings || []).map((s: any) => ({
        id: s.id,
        reportId: s.reportId || s.report_id,
        dogName: s.dogName || s.reporter_name || 'Lost Dog',
        date: s.date || (s.createdAt || s.created_at ? (s.createdAt || s.created_at).split('T')[0] : new Date().toISOString().split('T')[0]),
        time: s.time || '12:00 PM',
        location: s.location || s.landmark || 'Seen nearby',
        description: s.description || s.notes || '',
        photo: s.photo || s.photo_url || undefined,
        photos: s.photos || (s.photo ? [s.photo] : []),
        reporterName: s.reporter_name || 'Anonymous',
        reporterPhone: s.reporter_phone || undefined,
        state: s.state || '',
        district: s.district || '',
        mandal: s.mandal || '',
        village: s.village || '',
        pinCode: s.pinCode || '',
        createdAt: s.createdAt || s.created_at || new Date().toISOString(),
      })).filter((s: Sighting) => !this.isSightingDeleted(s.id));

      this.mergeCommunityData({
        users: mappedUsers,
        profiles: mappedProfiles,
        pets: mappedPets,
        reports: mappedReports,
        sightings: mappedSightings,
      });

      if (Array.isArray(suggestions) && suggestions.length > 0) {
        const sugMap = new Map<string, AppSuggestion>();
        for (const s of this.suggestions) {
          if (s && s.id) sugMap.set(s.id, s);
        }
        for (const s of suggestions) {
          if (s && s.id) {
            sugMap.set(s.id, { ...sugMap.get(s.id), ...s });
          }
        }
        this.suggestions = Array.from(sugMap.values()).sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(this.suggestions));
          } catch {}
        }
      }

      // Update active user session with resolved phone and photo
      const activeUser = authService.getCurrentUser();
      if (activeUser) {
        const myProfile = this.getOwnerProfileByUserId(activeUser.id, activeUser.email);
        if (myProfile) {
          const userUpdates: Partial<User> = {};
          if (myProfile.phone && myProfile.phone !== activeUser.phone) {
            userUpdates.phone = myProfile.phone;
          }
          if (myProfile.photo && isValidOwnerPhoto(myProfile.photo) && myProfile.photo !== activeUser.avatar) {
            userUpdates.avatar = myProfile.photo;
          }
          if (Object.keys(userUpdates).length > 0) {
            authService.updateCurrentUser(userUpdates);
          }

          // If myProfile is still missing a valid photo, proactively query Cloudinary directly via worker!
          if (!myProfile.photo || !isValidOwnerPhoto(myProfile.photo)) {
            storageBucketService.getUserProfileAvatarFromCloudinary(activeUser.id).then((cloudPhoto) => {
              if (cloudPhoto && isValidOwnerPhoto(cloudPhoto)) {
                const refreshed = { ...myProfile, photo: cloudPhoto, updatedAt: new Date().toISOString() };
                this.saveOwnerProfile(refreshed);
                authService.updateCurrentUser({ avatar: cloudPhoto });
                firebaseSyncService.syncOwnerProfile(refreshed, activeUser.id).catch(() => {});
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('findlostpuppy_session_updated', { detail: null }));
                  window.dispatchEvent(new CustomEvent('findlostpuppy_data_synced', { detail: null }));
                }
              }
            }).catch(() => {});
          }
        }
      }

      // Pull adoption pets from Firestore
      try {
        const cloudAdoptionPets = await firebaseSyncService.fetchAllAdoptionPets();
        if (Array.isArray(cloudAdoptionPets) && cloudAdoptionPets.length > 0) {
          for (const adoptPet of cloudAdoptionPets) {
            this.addAdoptionPet(adoptPet);
          }
        }
      } catch (adoptErr) {
        if (import.meta.env.DEV) console.warn('Failed to pull adoption pets from Firebase:', adoptErr);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findlostpuppy_session_updated', { detail: null }));
        window.dispatchEvent(new CustomEvent('findlostpuppy_data_synced', { detail: { count: profiles.length } }));
        window.dispatchEvent(new CustomEvent('findlostpuppy_reports_updated', { detail: null }));
        window.dispatchEvent(new CustomEvent('findlostpuppy_adoption_pets_updated', { detail: null }));
      }

      // Automatically backfill any existing offline/base64 photos to Cloudinary & Firestore
      this.backfillExistingPhotosToCloudinary().catch(() => {});

      return true;
    } catch (e) {
      if (import.meta.env.DEV) console.warn('Failed to pull from Firebase:', e);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findlostpuppy_cloud_sync_failed'));
      }
      return false;
    }
  }

  private isBackfilling = false;

  /**
   * Backfills any existing photos stored in local records (or pulled from Firestore)
   * that are NOT yet on Cloudinary (e.g. base64 data URLs, blob URLs, or Firebase Storage links).
   * Uploads them to the canonical Cloudinary paths, updates local storage, and syncs
   * back to Firestore so all photos can be safely retrieved.
   */
  async backfillExistingPhotosToCloudinary(): Promise<{ migratedCount: number }> {
    if (this.isBackfilling) return { migratedCount: 0 };
    this.isBackfilling = true;
    let migratedCount = 0;

    try {
      // 1. Backfill Sightings
      for (const sighting of [...this.sightings]) {
        let changed = false;
        const cleanSightingId = sighting.id || '';
        const shortId = cleanSightingId.replace('sight-', '').slice(0, 12);
        const reportKey = sighting.reportId ? `${sighting.reportId}/${shortId}` : `community/${shortId}`;

        let primary = sighting.photo;
        if (primary && isUploadablePhoto(primary)) {
          try {
            const uploaded = await storageBucketService.uploadSightingPhoto(reportKey, primary, 0);
            if (uploaded) {
              primary = uploaded;
              changed = true;
              migratedCount++;
            }
          } catch {}
        }

        let photos = sighting.photos ? [...sighting.photos] : (primary ? [primary] : []);
        for (let i = 0; i < photos.length; i++) {
          if (photos[i] && isUploadablePhoto(photos[i])) {
            try {
              const uploaded = await storageBucketService.uploadSightingPhoto(reportKey, photos[i], i);
              if (uploaded) {
                photos[i] = uploaded;
                changed = true;
                migratedCount++;
              }
            } catch {}
          }
        }

        if (changed) {
          this.updateSighting(sighting.id, {
            photo: primary,
            photos,
          });
          const updated = this.getSighting(sighting.id);
          if (updated) {
            firebaseSyncService.syncSighting(updated).catch(() => {});
          }
        }
      }

      // 2. Backfill Missing Pet Reports
      for (const report of [...this.reports]) {
        let changed = false;
        let primary = report.dog?.primaryPhoto;
        if (primary && isUploadablePhoto(primary)) {
          try {
            const uploaded = await storageBucketService.uploadMissingReportPhoto(report.id, primary, 0);
            if (uploaded) {
              primary = uploaded;
              if (report.dog) report.dog.primaryPhoto = primary;
              changed = true;
              migratedCount++;
            }
          } catch {}
        }

        if (report.dog?.photos && Array.isArray(report.dog.photos)) {
          for (let i = 0; i < report.dog.photos.length; i++) {
            if (report.dog.photos[i] && isUploadablePhoto(report.dog.photos[i])) {
              try {
                const uploaded = await storageBucketService.uploadMissingReportPhoto(report.id, report.dog.photos[i], i);
                if (uploaded) {
                  report.dog.photos[i] = uploaded;
                  changed = true;
                  migratedCount++;
                }
              } catch {}
            }
          }
        }

        if (changed) {
          this.saveReport(report);
          firebaseSyncService.syncLostReport(report).catch(() => {});
        }
      }

      // 3. Backfill Pets
      for (const pet of [...this.pets]) {
        let changed = false;
        const ownerId = pet.ownerId || 'owner';
        let primary = pet.primaryPhoto;
        if (primary && isUploadablePhoto(primary)) {
          try {
            const uploaded = await storageBucketService.uploadPetPhoto(ownerId, pet.id, primary, 0);
            if (uploaded) {
              primary = uploaded;
              pet.primaryPhoto = primary;
              changed = true;
              migratedCount++;
            }
          } catch {}
        }

        if (pet.photos && Array.isArray(pet.photos)) {
          for (let i = 0; i < pet.photos.length; i++) {
            if (pet.photos[i] && isUploadablePhoto(pet.photos[i])) {
              try {
                const uploaded = await storageBucketService.uploadPetPhoto(ownerId, pet.id, pet.photos[i], i);
                if (uploaded) {
                  pet.photos[i] = uploaded;
                  changed = true;
                  migratedCount++;
                }
              } catch {}
            }
          }
        }

        if (changed) {
          this.savePetProfile(pet);
          firebaseSyncService.syncPet(pet).catch(() => {});
        }
      }

      // 4. Backfill Owner Profiles
      for (const profile of [...this.profiles]) {
        let changed = false;
        let photo = profile.photo;
        if (photo && isUploadablePhoto(photo)) {
          try {
            const userId = profile.userId || profile.id;
            const uploaded = await storageBucketService.uploadProfileAvatar(userId, photo);
            if (uploaded) {
              profile.photo = uploaded;
              changed = true;
              migratedCount++;
            }
          } catch {}
        }

        if (changed) {
          this.saveOwnerProfile(profile);
          firebaseSyncService.syncOwnerProfile(profile, profile.userId || profile.id).catch(() => {});
        }
      }

      // 5. Backfill local user session avatar
      if (typeof localStorage !== 'undefined') {
        try {
          const rawUser = localStorage.getItem('findlostpuppy_active_user');
          if (rawUser) {
            const user = JSON.parse(rawUser);
            if (user?.avatar && isUploadablePhoto(user.avatar)) {
              const uploaded = await storageBucketService.uploadProfileAvatar(user.id, user.avatar);
              if (uploaded) {
                user.avatar = uploaded;
                localStorage.setItem('findlostpuppy_active_user', JSON.stringify(user));
                localStorage.setItem('findlostpuppy_current_user', JSON.stringify(user));
                migratedCount++;
              }
            }
          }
        } catch {}
      }

      // 6. Backfill Adoption Pets
      for (const adoptPet of [...this.adoptionPets]) {
        let changed = false;
        let photo = adoptPet.photo;
        if (photo && isUploadablePhoto(photo)) {
          try {
            const uploaded = await storageBucketService.uploadAdoptionPetPhoto(adoptPet.id, photo, 0);
            if (uploaded) {
              photo = uploaded;
              adoptPet.photo = photo;
              adoptPet.photos = [photo];
              changed = true;
              migratedCount++;
            }
          } catch {}
        }
        let flyer = adoptPet.flyerPhoto;
        if (flyer && isUploadablePhoto(flyer)) {
          try {
            const uploadedFlyer = await storageBucketService.uploadAdoptionFlyer(adoptPet.id, flyer);
            if (uploadedFlyer) {
              adoptPet.flyerPhoto = uploadedFlyer;
              changed = true;
              migratedCount++;
            }
          } catch {}
        }
        if (changed) {
          this.addAdoptionPet(adoptPet);
          firebaseSyncService.syncAdoptionPet(adoptPet).catch(() => {});
        }
      }

      if (migratedCount > 0) {
        console.log(`[storageService] Successfully backfilled ${migratedCount} existing photos to Cloudinary & Firestore.`);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('findlostpuppy_reports_updated'));
          window.dispatchEvent(new CustomEvent('findlostpuppy_media_uploaded', { detail: { count: migratedCount } }));
        }
      }
    } catch (err) {
      console.warn('[storageService] backfillExistingPhotosToCloudinary exception:', err);
    } finally {
      this.isBackfilling = false;
    }

    return { migratedCount };
  }

  /**
   * Resets all mock/test community records and starts completely fresh with 0 stale data.
   * Retains only the memorial/tribute dog Sonu (#1788885000505) as mandated by repo invariant.
   */
  /**
   * Performs an authoritative Master Hard Reset across Cloudinary, Firestore, and LocalStorage:
   * 1. Permanently removes all images in Cloudinary (all folders/types).
   * 2. Purges all user profiles, pets, alerts, and sightings in Firestore (preserving memorial dog Sonu).
   * 3. Wipes all corresponding local storage tables, queues, and user avatars.
   */
  async clearAllAdminTestData(): Promise<{ cloudinary: boolean; firestore: boolean; localStorage: boolean }> {
    // 1. Cloudinary Wipe
    let cloudinaryDeleted = false;
    try {
      cloudinaryDeleted = await storageBucketService.hardResetCloudinary();
    } catch (e) {
      console.warn('[storageService] Cloudinary hardReset notice:', e);
    }

    // 2. Clear media queues & tokens
    storageBucketService.clearQueue();
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('findlostpuppy_cloudinary_tokens_v1');
      localStorage.removeItem('findlostpuppy_media_queue_v1');
    }

    // 3. LocalStorage Wipe
    this.executeTransaction(() => {
      // Wipe all reports, pets, adoptions, and community records cleanly
      this.reports = [];
      this.pets = [];
      this.adoptionPets = [];
      this.sightings = [];
      this.profiles = [];
      this.userReports = [];
      this.listingReports = [];
      this.skippedPetUserIds = [];
      this.skippedReportUserIds = [];
      this.suggestions = [];

      // Clean local storage keys
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(REPORTS_KEY, JSON.stringify([]));
        localStorage.setItem(PETS_KEY, JSON.stringify([]));
        localStorage.setItem(ADOPTION_PETS_KEY, JSON.stringify([]));
        localStorage.setItem(SIGHTINGS_KEY, JSON.stringify([]));
        localStorage.setItem(PROFILES_KEY, JSON.stringify([]));
        localStorage.setItem(USER_REPORTS_KEY, JSON.stringify([]));
        localStorage.setItem(LISTING_REPORTS_KEY, JSON.stringify([]));
        localStorage.setItem(SKIPPED_PET_KEY, JSON.stringify([]));
        localStorage.setItem(SKIPPED_REPORT_KEY, JSON.stringify([]));
        localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify([]));
        
        // Preserve active admin user in USERS_KEY without any avatar, remove all other test members
        try {
          const rawActive = localStorage.getItem('findlostpuppy_active_user');
          const activeUser = rawActive ? JSON.parse(rawActive) : null;
          if (activeUser) {
            delete activeUser.avatar;
            localStorage.setItem('findlostpuppy_active_user', JSON.stringify(activeUser));
            localStorage.setItem(USERS_KEY, JSON.stringify([activeUser]));
          } else {
            localStorage.setItem(USERS_KEY, JSON.stringify([]));
          }
        } catch {
          localStorage.setItem(USERS_KEY, JSON.stringify([]));
        }

        try {
          const rawCurrent = localStorage.getItem('findlostpuppy_current_user');
          if (rawCurrent) {
            const currentUser = JSON.parse(rawCurrent);
            delete currentUser.avatar;
            localStorage.setItem('findlostpuppy_current_user', JSON.stringify(currentUser));
          }
        } catch {}
      }

      this.commitAllStorage();
    });

    // 4. Firestore Wipe (All collections)
    let firestoreDeleted = false;
    try {
      firestoreDeleted = await firebaseSyncService.hardResetAllFirestoreData();
    } catch (e) {
      console.warn('[storageService] Firestore hardReset notice:', e);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('findlostpuppy_reports_updated'));
      window.dispatchEvent(new CustomEvent('findlostpuppy_session_updated'));
      window.dispatchEvent(new CustomEvent('storage'));
    }

    return {
      cloudinary: cloudinaryDeleted,
      firestore: firestoreDeleted,
      localStorage: true,
    };
  }

  /**
   * Scans all enrolled users and owner profiles against Indian Sovereign & DPDP Act standards.
   * Users who do not reside in India (including foreign coordinates, foreign states/districts,
   * fake Indian phones with foreign addresses, or automated test bots) are permanently purged and blacklisted.
   *
   * Safety invariants:
   * - Associates each flagged user ID exclusively with its own email (never a shared first-email lookup).
   * - Excludes unverified accounts (missing phone/location alone is not proof of foreign residency).
   * - Protects administrator and verified reviewer accounts.
   * - Prevents duplicate deletion and incorrect tombstone creation.
   */
  purgeNonIndianUsers(): { purgedCount: number; purgedEmails: string[] } {
    this.loadProfiles();
    const allUsers = this.getAllRegisteredUsers();
    const targetsById = new Map<string, { id: string; email?: string }>();
    const activeUser = authService.getCurrentUser();
    const activeIsReviewer = authService.isReviewer();
    const configuredReviewerEmail =
      (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_REVIEWER_EMAIL
        ? String((import.meta as any).env.VITE_REVIEWER_EMAIL).toLowerCase().trim()
        : '');

    const addPurgeTarget = (rawId?: string, rawEmail?: string) => {
      const id = (rawId || '').trim();
      if (!id) return;
      const normalizedEmail = rawEmail?.toLowerCase().trim();
      if (normalizedEmail === 'jksurampudi5@gmail.com') return;
      if (configuredReviewerEmail && normalizedEmail === configuredReviewerEmail) return;
      if (this.deletedUserIds.includes(id)) return;

      const existing = targetsById.get(id);
      if (!existing) {
        targetsById.set(id, {
          id,
          email: normalizedEmail && !normalizedEmail.includes('@dummy') ? normalizedEmail : undefined,
        });
      } else if (!existing.email && normalizedEmail && !normalizedEmail.includes('@dummy')) {
        existing.email = normalizedEmail;
      }
    };

    const protectedIds = new Set<string>();
    const protectedEmails = new Set<string>();

    for (const u of allUsers) {
      if (!u.email) continue;
      const cleanEmail = u.email.toLowerCase().trim();
      const isProtectedAdmin = Boolean(u.isAdmin || cleanEmail === 'jksurampudi5@gmail.com');
      const isProtectedReviewer = Boolean(
        u.isReviewer ||
        (configuredReviewerEmail && cleanEmail === configuredReviewerEmail) ||
        (activeIsReviewer && activeUser && (activeUser.id === u.id || activeUser.email?.toLowerCase().trim() === cleanEmail))
      );
      if (isProtectedAdmin || isProtectedReviewer) {
        if (u.id) protectedIds.add(u.id);
        if (cleanEmail) protectedEmails.add(cleanEmail);
        continue;
      }

      const prof = this.getOwnerProfileByUserId(u.id, u.email);
      const phone = prof?.phone || u.phone;
      const location = prof?.approximateArea || prof?.district || prof?.city;

      const evalResult = evaluateUserIndianResidency({
        id: u.id,
        email: u.email,
        name: u.name,
        phone,
        location,
        state: prof?.state,
        district: prof?.district,
        city: prof?.city,
        approximateArea: prof?.approximateArea,
        latitude: prof?.latitude,
        longitude: prof?.longitude,
        isAdmin: isProtectedAdmin,
        isReviewer: isProtectedReviewer,
      });

      if (evalResult.isNonIndian && evalResult.category !== 'unverified') {
        const ownEmail = cleanEmail || prof?.email?.toLowerCase().trim();
        addPurgeTarget(u.id, ownEmail);
        if (prof?.id) addPurgeTarget(prof.id, ownEmail);
        if (prof?.userId) addPurgeTarget(prof.userId, ownEmail);
      }
    }

    // Check standalone profiles — profiles with confirmed non-Indian locations, coordinates, or invalid phones
    for (const p of this.profiles) {
      if (!p.id) continue;
      const cleanEmail = p.email?.toLowerCase().trim();
      const isProtectedAdmin = cleanEmail === 'jksurampudi5@gmail.com';
      const isProtectedReviewer = Boolean(
        protectedIds.has(p.id) ||
        (p.userId && protectedIds.has(p.userId)) ||
        (cleanEmail && protectedEmails.has(cleanEmail)) ||
        (configuredReviewerEmail && cleanEmail === configuredReviewerEmail) ||
        (activeIsReviewer && activeUser && (activeUser.id === p.userId || activeUser.id === p.id || (cleanEmail && activeUser.email?.toLowerCase().trim() === cleanEmail)))
      );
      if (isProtectedAdmin || isProtectedReviewer) continue;

      const alreadyFlagged = targetsById.has(p.id) || (p.userId ? targetsById.has(p.userId) : false);
      if (alreadyFlagged) continue;

      const pEval = evaluateUserIndianResidency({
        id: p.id,
        email: p.email,
        name: p.fullName,
        phone: p.phone,
        location: p.approximateArea || p.district || p.city,
        state: p.state,
        district: p.district,
        city: p.city,
        approximateArea: p.approximateArea,
        latitude: p.latitude,
        longitude: p.longitude,
        isAdmin: isProtectedAdmin,
        isReviewer: isProtectedReviewer,
      });

      if (pEval.isNonIndian && pEval.category !== 'unverified') {
        addPurgeTarget(p.id, cleanEmail);
        if (p.userId) addPurgeTarget(p.userId, cleanEmail);
      }
    }

    const purgedIds: string[] = [];
    const purgedEmailsSet = new Set<string>();

    for (const target of targetsById.values()) {
      this.deleteUserAsAdmin(target.id, target.email);
      purgedIds.push(target.id);
      if (target.email) {
        purgedEmailsSet.add(target.email);
      }
    }

    const uniqueEmails = Array.from(purgedEmailsSet);

    // Also remove from USERS_KEY
    try {
      const storedUsersRaw = localStorage.getItem(USERS_KEY);
      if (storedUsersRaw) {
        const storedUsers: any[] = JSON.parse(storedUsersRaw);
        const filtered = storedUsers.filter(
          (u) =>
            !purgedIds.includes(u.id) &&
            (!u.email || !uniqueEmails.includes(u.email.toLowerCase().trim()))
        );
        localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
      }
    } catch {}

    this.commitAllStorage();
    this.notifyUpdate();

    return {
      purgedCount: purgedIds.length,
      purgedEmails: uniqueEmails,
    };
  }

  /**
   * Automatically migrates any locally-cached user profiles, pets, and lost reports
   * to Firebase when a returning user visits the updated site on their phone.
   */
  async pushLocalToFirebase(): Promise<void> {
    try {
      if (!firebaseSyncService.isConfigured()) return;

      // 1. Sync all registered users
      const users = this.getAllRegisteredUsers();
      for (const u of users) {
        await firebaseSyncService.syncUserProfile(u).catch(() => {});
      }

      // 2. Sync all owner profiles
      for (const p of this.profiles) {
        await firebaseSyncService.syncOwnerProfile(p, p.userId || p.id).catch(() => {});
      }

      // 3. Sync all pets
      for (const pet of this.pets) {
        await firebaseSyncService.syncPet(pet).catch(() => {});
      }

      // 4. Sync all reports
      for (const r of this.reports) {
        await firebaseSyncService.syncLostReport(r).catch(() => {});
      }

      // 5. Sync all sightings
      for (const s of this.sightings) {
        await firebaseSyncService.syncSighting(s).catch(() => {});
      }
    } catch (e) {
      console.warn('Auto local-to-cloud migration notice:', e);
    }
  }

  /** Clears legacy photo references while preserving authenticated Cloudinary media and Sonu, syncs changes, and returns the removed count. */
  async clearLegacyMediaReferences(): Promise<number> {
    /** Checks whether a media value contains a Cloudinary host and authenticated image path. */
    const isAuthenticatedCloudinary = (value?: string) =>
      Boolean(value && value.includes('res.cloudinary.com') && value.includes('/image/authenticated/'));
    let cleared = 0;

    this.executeTransaction(() => {
      this.profiles = this.profiles.map((profile) => {
        if (!profile.photo || isAuthenticatedCloudinary(profile.photo)) return profile;
        cleared += 1;
        return { ...profile, photo: undefined, updatedAt: new Date().toISOString() };
      });

      this.pets = this.pets.map((pet) => {
        if (pet.id === 'pet-1788871495754' || pet.id === '1788885000505' || (pet.name && pet.name.toUpperCase() === 'SONU')) return pet;
        const primaryPhoto = isAuthenticatedCloudinary(pet.primaryPhoto) ? pet.primaryPhoto : '';
        const photos = (pet.photos || []).filter(isAuthenticatedCloudinary);
        cleared += Number(Boolean(pet.primaryPhoto && !primaryPhoto));
        cleared += Math.max(0, (pet.photos || []).length - photos.length);
        return { ...pet, primaryPhoto, photos };
      });

      this.reports = this.reports.map((report) => {
        if (report.dog?.id === 'pet-1788871495754' || report.dog?.id === '1788885000505' || report.id === 'LOST-1788885000505' || (report.dog?.name && report.dog.name.toUpperCase() === 'SONU')) return report;
        const primaryPhoto = isAuthenticatedCloudinary(report.dog?.primaryPhoto) ? report.dog.primaryPhoto : '';
        const photos = (report.dog?.photos || []).filter(isAuthenticatedCloudinary);
        cleared += Number(Boolean(report.dog?.primaryPhoto && !primaryPhoto));
        cleared += Math.max(0, (report.dog?.photos || []).length - photos.length);
        return { ...report, dog: { ...report.dog, primaryPhoto, photos }, updatedAt: new Date().toISOString() };
      });

      this.sightings = this.sightings.map((sighting) => {
        const photo = isAuthenticatedCloudinary(sighting.photo) ? sighting.photo : undefined;
        const photos = (sighting.photos || []).filter(isAuthenticatedCloudinary);
        cleared += Number(Boolean(sighting.photo && !photo));
        cleared += Math.max(0, (sighting.photos || []).length - photos.length);
        return { ...sighting, photo, photos };
      });

      try {
        const rawUser = localStorage.getItem('findlostpuppy_active_user');
        if (rawUser) {
          const activeUser = JSON.parse(rawUser);
          if (activeUser.avatar && !isAuthenticatedCloudinary(activeUser.avatar)) {
            delete activeUser.avatar;
            localStorage.setItem('findlostpuppy_active_user', JSON.stringify(activeUser));
            cleared += 1;
          }
        }
      } catch {}
    });

    await this.pushLocalToFirebase();
    return cleared;
  }

  // ACCOUNT DELETION
  deleteUserAccount(userId: string, callerProvidedEmail?: string): { success: boolean } {
    return this.executeTransaction(() => {
      const rawUserId = userId.replace('owner-', '');
      
      // Find any associated email for this user ID to ensure thorough cleanup
      const matchedProfile = this.profiles.find(
        (p) => p.userId === userId || p.userId === rawUserId || p.id === userId || p.id === rawUserId
      );
      // Also try USERS_KEY
      let userEmailFromStorage: string | undefined;
      try {
        const storedUsersRaw = localStorage.getItem(USERS_KEY);
        if (storedUsersRaw) {
          const storedUsers: any[] = JSON.parse(storedUsersRaw);
          userEmailFromStorage = storedUsers.find((u) => u.id === userId || u.id === rawUserId)?.email?.toLowerCase().trim();
        }
      } catch {}
      const userEmail = callerProvidedEmail?.toLowerCase().trim() ||
        matchedProfile?.email?.toLowerCase().trim() ||
        userEmailFromStorage;

      // Determine if the deleted user is the currently-active session user
      // If yes, clear session; if no (admin deleting someone else), preserve it.
      let isActiveUser = false;
      try {
        const activeUser = authService.getCurrentUser();
        if (activeUser) {
          const activeId = (activeUser.id || '').replace(/^owner-/, '').trim().toLowerCase();
          const targetId = rawUserId.trim().toLowerCase();
          const activeEmail = (activeUser.email || '').toLowerCase().trim();
          isActiveUser = activeId === targetId ||
            (!!userEmail && !!activeEmail && activeEmail === userEmail);
        }
      } catch {}

      // 1. Remove owner profile
      this.profiles = this.profiles.filter(
        (p) =>
          p.userId !== userId &&
          p.userId !== rawUserId &&
          p.id !== userId &&
          p.id !== rawUserId &&
          (!userEmail || p.email?.toLowerCase().trim() !== userEmail)
      );

      // 2. Remove pet profile
      this.pets = this.pets.filter(
        (p) => p.ownerId !== userId && p.ownerId !== rawUserId
      );

      // 3. Remove user reports
      this.reports = this.reports.filter(
        (r) =>
          r.ownerId !== userId &&
          r.ownerId !== `owner-${userId}` &&
          r.ownerId !== rawUserId &&
          (!userEmail || r.contactMechanism?.safeContactEmail?.toLowerCase().trim() !== userEmail)
      );

      // 4. Remove user sightings
      this.sightings = this.sightings.filter(
        (s) =>
          s.reporterEmail !== userId &&
          (!userEmail || s.reporterEmail?.toLowerCase().trim() !== userEmail)
      );

      // 5. Remove registered user entry
      try {
        const storedUsers = localStorage.getItem(USERS_KEY);
        if (storedUsers) {
          const users = JSON.parse(storedUsers);
          const filtered = users.filter(
            (u: any) =>
              u.id !== userId &&
              u.id !== rawUserId &&
              (!userEmail || u.email?.toLowerCase().trim() !== userEmail)
          );
          localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
        }
      } catch (e) {
        console.warn('Failed to delete from registered users:', e);
      }

      // 6. Remove session ONLY if the deleted user is the currently-logged-in user
      if (isActiveUser) {
        try {
          localStorage.removeItem(SESSION_KEY);
        } catch {}
        consentService.revokeConsent();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('findlostpuppy_session_updated', { detail: null }));
        }
      }

      return { success: true };
    });
  }

  // =========================================================================
  // APP SUGGESTIONS & FEEDBACK ENGINE
  // =========================================================================

  saveSuggestion(
    suggestion: Omit<AppSuggestion, 'id' | 'createdAt' | 'status'> & Partial<AppSuggestion>
  ): AppSuggestion {
    const newRecord: AppSuggestion = {
      id: suggestion.id || `sugg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: suggestion.userId,
      userName: suggestion.userName,
      userEmail: suggestion.userEmail,
      userPhone: suggestion.userPhone,
      category: suggestion.category || 'feature',
      title: (suggestion.title || '').trim(),
      description: (suggestion.description || '').trim(),
      rating: suggestion.rating,
      pageUrl: suggestion.pageUrl || (typeof window !== 'undefined' ? window.location.pathname : '/'),
      screenshotData: suggestion.screenshotData,
      deviceInfo:
        suggestion.deviceInfo ||
        (typeof navigator !== 'undefined'
          ? `${navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'} • ${window.innerWidth}x${window.innerHeight}`
          : 'Web Client'),
      createdAt: suggestion.createdAt || new Date().toISOString(),
      status: suggestion.status || 'NEW',
    };

    const existingIndex = this.suggestions.findIndex((s) => s.id === newRecord.id);
    if (existingIndex >= 0) {
      this.suggestions[existingIndex] = newRecord;
    } else {
      this.suggestions.unshift(newRecord);
    }

    this.commitAllStorage();
    this.notifyUpdate();

    // Background sync to Firebase if configured
    firebaseSyncService.syncSuggestion(newRecord).catch((err) => {
      console.info('[StorageService] Suggestion sync notice:', err);
    });

    return newRecord;
  }

  getAllSuggestions(): AppSuggestion[] {
    return [...this.suggestions].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  deleteSuggestion(id: string): boolean {
    const prevLen = this.suggestions.length;
    this.suggestions = this.suggestions.filter((s) => s.id !== id);
    if (this.suggestions.length !== prevLen) {
      this.commitAllStorage();
      this.notifyUpdate();
      return true;
    }
    return false;
  }

  updateSuggestionStatus(id: string, status: AppSuggestion['status']): boolean {
    const item = this.suggestions.find((s) => s.id === id);
    if (item) {
      item.status = status;
      this.commitAllStorage();
      this.notifyUpdate();
      return true;
    }
    return false;
  }
}

export const storageService = new StorageService();
if (typeof window !== 'undefined') {
  (window as any).storageService = storageService;
}
