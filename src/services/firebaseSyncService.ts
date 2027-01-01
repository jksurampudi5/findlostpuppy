import {
  doc,
  setDoc,
  getDocs,
  getDoc,
  collection,
  deleteDoc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import {
  ref as storageRef,
  uploadString,
  getDownloadURL,
} from 'firebase/storage';
import { auth, db, storage, isFirebaseConfigured } from './firebaseConfig';
import { storageBucketService, isUploadablePhoto, isCloudinaryUrl } from './storageBucketService';
import type {
  OwnerProfile,
  DogProfile,
  LostReport,
  Sighting,
  AppSuggestion,
  AdoptionPet,
} from '../types';
import { isPetPhotoUrl } from '../utils/dogPhotoHelper';
import { withRetry } from '../utils/retryHelper';

export interface FirebaseSyncStatus {
  isConfigured: boolean;
  isOnline: boolean;
  lastSyncTime: string | null;
  syncedMembersCount: number;
  syncedPetsCount: number;
  syncedReportsCount: number;
  syncedSightingsCount: number;
  syncedAdoptionPetsCount?: number;
  errorMessage: string | null;
}

let lastSyncTimestamp: string | null = null;
let lastSyncCounts = {
  members: 0,
  pets: 0,
  reports: 0,
  sightings: 0,
  adoptionPets: 0,
};
let lastSyncError: string | null = null;

const isInlineImage = (value?: string | null): boolean =>
  typeof value === 'string' && value.startsWith('data:image/');

const cloudPhotoOrEmpty = (value?: string | null): string =>
  value && !isInlineImage(value) ? value : '';

const uploadInlineImage = async (
  storagePath: string,
  imageData: string
): Promise<string> => {
  const cloudUpload = await storageBucketService.uploadMedia(storagePath, imageData);
  if (cloudUpload?.publicUrl) return cloudUpload.publicUrl;

  if (!storage) return '';
  const fallbackRef = storageRef(storage, storagePath);
  const uploadRes = await uploadString(fallbackRef, imageData, 'data_url');
  return getDownloadURL(uploadRes.ref);
};

export const firebaseSyncService = {
  isConfigured(): boolean {
    return isFirebaseConfigured();
  },

  getStatus(): FirebaseSyncStatus {
    const currentUser = auth?.currentUser;
    return {
      isConfigured: isFirebaseConfigured(),
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      lastSyncTime: lastSyncTimestamp,
      syncedMembersCount: lastSyncCounts.members,
      syncedPetsCount: lastSyncCounts.pets,
      syncedReportsCount: lastSyncCounts.reports,
      syncedSightingsCount: lastSyncCounts.sightings,
      syncedAdoptionPetsCount: lastSyncCounts.adoptionPets,
      errorMessage: currentUser ? lastSyncError : null,
    };
  },

  clearSyncError(): void {
    lastSyncError = null;
  },

  async syncUserProfile(user: Partial<OwnerProfile> & { id: string; email: string; name?: string; avatar?: string; phone?: string; createdAt?: string }): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanUserId = (user.id || '').replace(/^owner-/, '');
      if (!cleanUserId) return false;

      let ownerAvatar = user.avatar || user.photo || '';
      if (ownerAvatar && isPetPhotoUrl(ownerAvatar)) ownerAvatar = '';
      if (ownerAvatar && (isInlineImage(ownerAvatar) || isUploadablePhoto(ownerAvatar))) {
        try {
          const uploaded = await storageBucketService.uploadProfileAvatar(cleanUserId, ownerAvatar);
          if (uploaded) {
            ownerAvatar = uploaded;
            if (user.avatar) user.avatar = uploaded;
            if (user.photo) user.photo = uploaded;
          } else {
            ownerAvatar = await uploadInlineImage(`profiles/${cleanUserId}/avatar.jpg`, ownerAvatar);
          }
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] User avatar upload notice:', uploadErr);
          ownerAvatar = '';
        }
      }

      const payload: Record<string, any> = {
        id: cleanUserId,
        userId: cleanUserId,
        email: user.email.toLowerCase().trim(),
        updatedAt: new Date().toISOString(),
      };

      const resolvedName = user.fullName || user.name;
      if (resolvedName && resolvedName.trim()) {
        payload.fullName = resolvedName.trim();
      }
      if (user.phone && user.phone.trim()) {
        payload.phone = user.phone.trim();
      }
      if (ownerAvatar && ownerAvatar.trim()) {
        payload.photo = ownerAvatar.trim();
      }
      if (user.preferredContact) {
        payload.preferredContact = user.preferredContact;
      }
      if (user.photoChangeMonth) payload.photoChangeMonth = user.photoChangeMonth;
      if (typeof user.photoChangeCount === 'number') payload.photoChangeCount = user.photoChangeCount;
      if (user.photoLastChangedAt) payload.photoLastChangedAt = user.photoLastChangedAt;
      if (typeof user.photoChangeApprovalRequired === 'boolean') payload.photoChangeApprovalRequired = user.photoChangeApprovalRequired;
      if (user.address && user.address.trim()) payload.address = user.address.trim();
      if (user.state && user.state.trim()) payload.state = user.state.trim();
      if (user.district && user.district.trim()) payload.district = user.district.trim();
      if (user.mandalOrMunicipality && user.mandalOrMunicipality.trim()) payload.mandalOrMunicipality = user.mandalOrMunicipality.trim();
      if (user.city && user.city.trim()) payload.city = user.city.trim();
      if (user.pinCode && user.pinCode.trim()) payload.pinCode = user.pinCode.trim();
      if (user.createdAt) payload.createdAt = user.createdAt;

      await setDoc(doc(db, 'profiles', cleanUserId), payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncUserProfile error:', err);
      lastSyncError = err?.message || 'Error syncing user profile to Firebase';
      return false;
    }
  },

  /**
   * SCD Type 1: Sync a human owner profile to Firestore `profiles` collection.
   * Strictly overwrites in-place via merge: true.
   * STRICT SEPARATION: Pet photos are rejected from the owner profile.
   */
  async syncOwnerProfile(profile: OwnerProfile, userId: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanUserId = (userId || profile.userId || profile.id || '').replace(/^owner-/, '');
      if (!cleanUserId) return false;

      // Filter out any pet photos from owner document
      let ownerAvatar = profile.photo?.trim();
      if (ownerAvatar && isPetPhotoUrl(ownerAvatar)) {
        ownerAvatar = undefined;
      }

      // If owner uploaded a photo not yet in Cloudinary, upload to Cloudinary.
      if (ownerAvatar && (isInlineImage(ownerAvatar) || isUploadablePhoto(ownerAvatar))) {
        try {
          const uploaded = await storageBucketService.uploadProfileAvatar(cleanUserId, ownerAvatar);
          if (uploaded) {
            ownerAvatar = uploaded;
            profile.photo = ownerAvatar;
          } else {
            ownerAvatar = await uploadInlineImage(`profiles/${cleanUserId}/avatar.jpg`, ownerAvatar);
            profile.photo = ownerAvatar;
          }
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] Owner avatar upload notice:', uploadErr);
          ownerAvatar = undefined;
        }
      }

      const resolvedStreet = (profile as any).street || profile.streetOrLocality || '';
      const fullAddress =
        [
          resolvedStreet,
          profile.city,
          profile.mandalOrMunicipality,
          profile.district,
          profile.state,
        ]
          .filter(Boolean)
          .join(', ') || profile.address || '';

      const docRef = doc(db, 'profiles', cleanUserId);
      const payload: Record<string, any> = {
        id: cleanUserId,
        userId: cleanUserId,
        email: profile.email ? profile.email.toLowerCase().trim() : '',
        updatedAt: new Date().toISOString(),
      };

      if (profile.fullName && profile.fullName.trim()) {
        payload.fullName = profile.fullName.trim();
      }
      if (profile.phone && profile.phone.trim()) {
        payload.phone = profile.phone.trim();
      }
      if (ownerAvatar && ownerAvatar.trim()) {
        payload.photo = ownerAvatar.trim();
      } else if (ownerAvatar === null || (profile as any).forceRemovePhoto) {
        payload.photo = null;
      }
      if (profile.photoChangeMonth) payload.photoChangeMonth = profile.photoChangeMonth;
      if (typeof profile.photoChangeCount === 'number') payload.photoChangeCount = profile.photoChangeCount;
      if (profile.photoLastChangedAt) payload.photoLastChangedAt = profile.photoLastChangedAt;
      if (typeof profile.photoChangeApprovalRequired === 'boolean') payload.photoChangeApprovalRequired = profile.photoChangeApprovalRequired;
      if (profile.preferredContact) payload.preferredContact = profile.preferredContact;
      if (fullAddress && fullAddress.trim()) payload.address = fullAddress.trim();
      if (profile.state && profile.state.trim()) payload.state = profile.state.trim();
      if (profile.district && profile.district.trim()) payload.district = profile.district.trim();
      if (profile.mandalOrMunicipality && profile.mandalOrMunicipality.trim()) payload.mandalOrMunicipality = profile.mandalOrMunicipality.trim();
      if (profile.city && profile.city.trim()) payload.city = profile.city.trim();
      if (resolvedStreet && resolvedStreet.trim()) {
        payload.street = resolvedStreet.trim();
        payload.streetOrLocality = resolvedStreet.trim();
      }
      if (profile.pinCode && profile.pinCode.trim()) payload.pinCode = profile.pinCode.trim();
      if (profile.stateCode !== undefined) payload.stateCode = profile.stateCode;
      if (profile.districtCode !== undefined) payload.districtCode = profile.districtCode;
      if (profile.subDistrictCode !== undefined) payload.subDistrictCode = profile.subDistrictCode;
      if (profile.localityCode !== undefined) payload.localityCode = profile.localityCode;
      if (profile.latitude !== undefined && profile.latitude !== null) payload.latitude = profile.latitude;
      if (profile.longitude !== undefined && profile.longitude !== null) payload.longitude = profile.longitude;
      if (profile.approximateArea) payload.approximateArea = profile.approximateArea;
      if (profile.hasLocationConsent !== undefined) payload.hasLocationConsent = profile.hasLocationConsent;
      if (profile.isPhoneVerified !== undefined) payload.isPhoneVerified = profile.isPhoneVerified;
      if (profile.phoneVerifiedAt) payload.phoneVerifiedAt = profile.phoneVerifiedAt;

      // SCD1: Overwrite in-place without duplicating or splitting documents
      await setDoc(docRef, payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncOwnerProfile error:', err);
      lastSyncError = err?.message || 'Error syncing owner profile to Firebase';
      return false;
    }
  },

  /**
   * SCD Type 1: Sync a pet profile to Firestore `pets` collection.
   * STRICT SEPARATION: Pet is its own document linked to ownerId.
   */
  async syncPet(pet: DogProfile): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanPetId = pet.id;
      const cleanOwnerId = (pet.ownerId || '').replace(/^owner-/, '');
      if (!cleanPetId) return false;

      let primaryPhoto = pet.primaryPhoto || '';
      // If photo is not yet in Cloudinary, upload to Cloudinary.
      if (primaryPhoto && (isInlineImage(primaryPhoto) || isUploadablePhoto(primaryPhoto))) {
        try {
          const uploaded = await storageBucketService.uploadPetPhoto(cleanOwnerId || 'unknown-owner', cleanPetId, primaryPhoto, 0);
          if (uploaded) {
            primaryPhoto = uploaded;
            pet.primaryPhoto = primaryPhoto;
          } else {
            primaryPhoto = await uploadInlineImage(`pets/${cleanOwnerId || 'unknown-owner'}/${cleanPetId}/photo_0.jpg`, primaryPhoto);
            pet.primaryPhoto = primaryPhoto;
          }
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] Pet photo upload notice:', uploadErr);
          primaryPhoto = '';
        }
      }

      const syncedPhotos: string[] = [];
      const rawPhotos = pet.photos || (primaryPhoto ? [primaryPhoto] : []);
      for (let i = 0; i < rawPhotos.length; i++) {
        let p = rawPhotos[i];
        if (p && (isInlineImage(p) || isUploadablePhoto(p))) {
          try {
            const up = await storageBucketService.uploadPetPhoto(cleanOwnerId || 'unknown-owner', cleanPetId, p, i);
            if (up) p = up;
          } catch {}
        }
        if (p && !isInlineImage(p)) syncedPhotos.push(p);
      }
      pet.photos = syncedPhotos;

      const isMemory = pet.destination === 'PAW_MEMORIES' || cleanPetId.startsWith('memory-');
      const docId = isMemory ? cleanPetId : (cleanOwnerId || cleanPetId);
      const docRef = doc(db, 'pets', docId);
      const payload: Record<string, any> = {
        id: docId,
        petId: cleanPetId,
        ownerId: cleanOwnerId,
        name: pet.name,
        breed: pet.breed || 'Companion Pet',
        gender: pet.gender || 'Male',
        age: pet.age || '2 years',
        size: pet.size || 'Medium (10-25kg)',
        color: pet.color || '',
        distinguishingMarks: pet.distinguishingMarks || '',
        collarInfo: pet.collarInfo || '',
        primaryPhoto: cloudPhotoOrEmpty(primaryPhoto),
        photos: syncedPhotos,
        destination: pet.destination || 'SAFE_PETS',
        memoryStory: pet.memoryStory || '',
        photoChangeMonth: pet.photoChangeMonth || null,
        photoChangeCount: pet.photoChangeCount || 0,
        photoLastChangedAt: pet.photoLastChangedAt || null,
        photoChangeApprovalRequired: pet.photoChangeApprovalRequired || false,
        isLost: false,
        createdAt: pet.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // SCD1: Overwrite in-place
      await setDoc(docRef, payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncPet error:', err);
      lastSyncError = err?.message || 'Error syncing pet to Firebase';
      return false;
    }
  },

  /**
   * SCD Type 1: Sync a missing pet emergency alert to Firestore `missing_reports` collection.
   */
  async syncLostReport(report: LostReport): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanReportId = report.id;
      const cleanOwnerId = (report.ownerId || '').replace(/^owner-/, '');
      if (!cleanReportId) return false;

      let reportPhoto = report.dog?.primaryPhoto || '';
      if (reportPhoto && (isInlineImage(reportPhoto) || isUploadablePhoto(reportPhoto))) {
        try {
          const uploaded = await storageBucketService.uploadMissingReportPhoto(cleanReportId, reportPhoto, 0);
          if (uploaded) {
            reportPhoto = uploaded;
            if (report.dog) report.dog.primaryPhoto = reportPhoto;
          } else {
            reportPhoto = await uploadInlineImage(`missing-reports/${cleanOwnerId}/${cleanReportId}/photo.jpg`, reportPhoto);
            if (report.dog) report.dog.primaryPhoto = reportPhoto;
          }
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] Report photo upload notice:', uploadErr);
          reportPhoto = '';
        }
      }

      if (report.dog?.photos && Array.isArray(report.dog.photos)) {
        for (let i = 0; i < report.dog.photos.length; i++) {
          let p = report.dog.photos[i];
          if (p && (isInlineImage(p) || isUploadablePhoto(p))) {
            try {
              const up = await storageBucketService.uploadMissingReportPhoto(cleanReportId, p, i);
              if (up) report.dog.photos[i] = up;
            } catch {}
          }
        }
      }

      const docRef = doc(db, 'missing_reports', cleanOwnerId || cleanReportId);
      const payload: Record<string, any> = {
        id: cleanOwnerId || cleanReportId,
        reportId: cleanReportId,
        dogId: report.dogId || report.dog?.id || cleanReportId,
        ownerId: cleanOwnerId,
        petName: report.dog?.name || 'Lost Dog',
        petBreed: report.dog?.breed || 'Companion Pet',
        petPhoto: cloudPhotoOrEmpty(reportPhoto),
        ownerApproximateLocation: report.ownerApproximateLocation || '',
        lastKnownLocation: report.lastKnownLocation || '',
        lastKnownLatitude: null,
        lastKnownLongitude: null,
        dateLost: report.dateLost || new Date().toISOString().slice(0, 10),
        timeLost: report.timeLost || '12:00 PM',
        additionalNotes: report.additionalNotes || '',
        status: report.status === 'SAFE' ? 'SAFE' : 'LOST',
        contactMechanism: {
          showPhone: report.contactMechanism?.showPhone ?? true,
          showEmail: report.contactMechanism?.showEmail ?? true,
          // Public report documents never contain contact details. Owners keep
          // their contact information in their private profile document.
          safeContactPhone: '',
          safeContactEmail: '',
          contactNote: '',
        },
        sightingCount: report.sightingCount || 0,
        createdAt: report.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // SCD1: Overwrite in-place
      await setDoc(docRef, payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncLostReport error:', err);
      lastSyncError = err?.message || 'Error syncing report to Firebase';
      return false;
    }
  },

  /**
   * SCD Type 1: Sync a community sighting to Firestore `sightings` collection.
   * Photos are stored in Cloudinary at:
   *   findlostpuppy/sightings_pets/{reportId}/{sightingId}/photo
   */
  async syncSighting(sighting: Sighting): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanSightingId = sighting.id;
      if (!cleanSightingId) return false;

      let photoUrl = sighting.photo || '';
      const shortId = (cleanSightingId || '').replace('sight-', '').slice(0, 12);
      const cloudinaryKey = sighting.reportId ? `${sighting.reportId}/${shortId}` : `community/${shortId}`;

      // If the photo is not yet in Cloudinary, upload it to Cloudinary
      if (photoUrl && (isInlineImage(photoUrl) || isUploadablePhoto(photoUrl))) {
        try {
          const uploaded = await storageBucketService.uploadSightingPhoto(cloudinaryKey, photoUrl, 0);
          if (uploaded) {
            photoUrl = uploaded;
            sighting.photo = photoUrl;
            console.log('[Firebase] Sighting photo uploaded to Cloudinary:', photoUrl);
          } else {
            console.warn('[Firebase] Cloudinary upload returned null for sighting photo.');
            photoUrl = '';
          }
        } catch (uploadErr) {
          console.warn('[Firebase] Sighting photo Cloudinary upload failed:', uploadErr);
          photoUrl = '';
        }
      }

      if (Array.isArray(sighting.photos)) {
        for (let i = 0; i < sighting.photos.length; i++) {
          let p = sighting.photos[i];
          if (p && (isInlineImage(p) || isUploadablePhoto(p))) {
            try {
              const up = await storageBucketService.uploadSightingPhoto(cloudinaryKey, p, i);
              if (up) sighting.photos[i] = up;
            } catch {}
          }
        }
      }

      const docRef = doc(db, 'sightings', cleanSightingId);
      const payload: Record<string, any> = {
        id: cleanSightingId,
        reportId: sighting.reportId || '',
        dogName: sighting.dogName || 'Lost Dog',
        date: sighting.date || new Date().toISOString().slice(0, 10),
        time: sighting.time || '12:00 PM',
        location: sighting.location || '',
        description: sighting.description || '',
        photo: cloudPhotoOrEmpty(photoUrl) || null,
        state: sighting.state || '',
        district: sighting.district || '',
        mandal: sighting.mandal || '',
        village: sighting.village || '',
        pinCode: sighting.pinCode || '',
        // Exact coordinates and reporter identity/contact stay on the reporter's
        // device. The shared sighting contains only the approximate place text.
        latitude: null,
        longitude: null,
        reporterName: 'Community member',
        reporterPhone: null,
        reporterEmail: null,
        reporterUserId: sighting.reporterUserId || null,
        isGuest: sighting.isGuest ?? false,
        isCurrent: sighting.isCurrent ?? true,
        validFrom: sighting.validFrom || sighting.createdAt || new Date().toISOString(),
        validTo: sighting.validTo || null,
        version: sighting.version || 1,
        createdAt: sighting.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(docRef, payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncSighting error:', err);
      lastSyncError = err?.message || 'Error syncing sighting to Firebase';
      return false;
    }
  },

  /**
   * Sync an adoption pet to Firestore `adoption_pets` collection.
   * Ensures photos & flyers are stored in Cloudinary (never base64/blob in Firestore).
   * Automatically replaces and deletes previous Cloudinary images when updated (no duplicates).
   */
  async syncAdoptionPet(pet: AdoptionPet): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanPetId = pet.id;
      if (!cleanPetId) return false;

      const docRef = doc(db, 'adoption_pets', cleanPetId);

      // Fetch existing doc from Firestore if it exists to get previous photo URLs for cleanup
      let previousPhotoUrl: string | undefined;
      let previousFlyerUrl: string | undefined;
      try {
        const existingDoc = await getDoc(docRef);
        if (existingDoc.exists()) {
          const data = existingDoc.data();
          previousPhotoUrl = data.photo || (Array.isArray(data.photos) ? data.photos[0] : undefined);
          previousFlyerUrl = data.flyerPhoto;
        }
      } catch {}

      let primaryPhoto = pet.photo || '';
      // If photo is uploadable (base64, blob, or non-Cloudinary URL), upload to Cloudinary
      if (primaryPhoto && (isInlineImage(primaryPhoto) || isUploadablePhoto(primaryPhoto))) {
        try {
          const uploaded = await storageBucketService.uploadAdoptionPetPhoto(
            cleanPetId,
            primaryPhoto,
            0,
            previousPhotoUrl,
          );
          if (uploaded) {
            if (previousPhotoUrl && previousPhotoUrl !== uploaded && isCloudinaryUrl(previousPhotoUrl)) {
              storageBucketService.deleteMedia(previousPhotoUrl).catch(() => {});
            }
            primaryPhoto = uploaded;
            pet.photo = primaryPhoto;
            pet.photos = [primaryPhoto];
          } else {
            primaryPhoto = await uploadInlineImage(`adoption-pets/${cleanPetId}/photo.jpg`, primaryPhoto);
            pet.photo = primaryPhoto;
            pet.photos = [primaryPhoto];
          }
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] Adoption pet photo upload notice:', uploadErr);
        }
      } else if (primaryPhoto && isCloudinaryUrl(primaryPhoto)) {
        // If changed from an older Cloudinary photo, purge the old asset
        if (previousPhotoUrl && previousPhotoUrl !== primaryPhoto && isCloudinaryUrl(previousPhotoUrl)) {
          storageBucketService.deleteMedia(previousPhotoUrl).catch(() => {});
        }
        pet.photos = [primaryPhoto];
      }

      // Photos array synchronization - only upload if not already a Cloudinary URL
      if (!isCloudinaryUrl(primaryPhoto)) {
        const syncedPhotos: string[] = [];
        const rawPhotos = pet.photos || (primaryPhoto ? [primaryPhoto] : []);
        for (let i = 0; i < rawPhotos.length; i++) {
          let p = rawPhotos[i];
          if (p && (isInlineImage(p) || isUploadablePhoto(p))) {
            try {
              const up = await storageBucketService.uploadAdoptionPetPhoto(
                cleanPetId,
                p,
                i,
                i === 0 ? previousPhotoUrl : undefined,
              );
              if (up) p = up;
            } catch {}
          }
          if (p && !isInlineImage(p)) syncedPhotos.push(p);
        }
        pet.photos = syncedPhotos.length > 0 ? syncedPhotos : (primaryPhoto ? [primaryPhoto] : []);
      }

      // Flyer photo synchronization
      let currentFlyer = pet.flyerPhoto || '';
      if (currentFlyer && (isInlineImage(currentFlyer) || isUploadablePhoto(currentFlyer))) {
        try {
          const uploadedFlyer = await storageBucketService.uploadAdoptionFlyer(
            cleanPetId,
            currentFlyer,
            previousFlyerUrl,
          );
          if (uploadedFlyer) {
            if (previousFlyerUrl && previousFlyerUrl !== uploadedFlyer && isCloudinaryUrl(previousFlyerUrl)) {
              storageBucketService.deleteMedia(previousFlyerUrl).catch(() => {});
            }
            currentFlyer = uploadedFlyer;
            pet.flyerPhoto = currentFlyer;
          } else {
            currentFlyer = await uploadInlineImage(`adoption-flyers/${cleanPetId}/flyer.jpg`, currentFlyer);
            pet.flyerPhoto = currentFlyer;
          }
        } catch (flyerErr) {
          console.warn('[Cloud Image Storage] Adoption flyer upload notice:', flyerErr);
        }
      } else if (currentFlyer && isCloudinaryUrl(currentFlyer)) {
        if (previousFlyerUrl && previousFlyerUrl !== currentFlyer && isCloudinaryUrl(previousFlyerUrl)) {
          storageBucketService.deleteMedia(previousFlyerUrl).catch(() => {});
        }
      }

      const payload: Record<string, any> = {
        id: cleanPetId,
        petName: pet.petName,
        breed: pet.breed || 'Indie / Desi Dog',
        gender: pet.gender || 'Male',
        age: pet.age || 'Young',
        size: pet.size || 'Medium (10-25kg)',
        photo: cloudPhotoOrEmpty(primaryPhoto),
        photos: (pet.photos || []).map((p) => cloudPhotoOrEmpty(p)).filter(Boolean),
        flyerPhoto: cloudPhotoOrEmpty(currentFlyer),
        isFlyerUpload: Boolean(pet.isFlyerUpload || currentFlyer),
        description: pet.description || '',
        healthNotes: pet.healthNotes || '',
        vaccinated: typeof pet.vaccinated === 'boolean' ? pet.vaccinated : true,
        dewormed: typeof pet.dewormed === 'boolean' ? pet.dewormed : true,
        spayedOrNeutered: typeof pet.spayedOrNeutered === 'boolean' ? pet.spayedOrNeutered : false,
        state: pet.state || '',
        district: pet.district || '',
        mandal: pet.mandal || '',
        village: pet.village || pet.city || '',
        city: pet.city || pet.village || '',
        pinCode: pet.pinCode || '',
        contactName: pet.contactName || 'Pet Caretaker',
        contactPhone: pet.contactPhone || '',
        status: pet.status || 'AVAILABLE',
        createdAt: pet.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (pet.listingGroupId) payload.listingGroupId = pet.listingGroupId;
      if (pet.userId) payload.userId = pet.userId;
      if (pet.locationHint) payload.locationHint = pet.locationHint;
      if (pet.approximateLocation) payload.approximateLocation = pet.approximateLocation;
      if (pet.latitude !== undefined) payload.latitude = pet.latitude;
      if (pet.longitude !== undefined) payload.longitude = pet.longitude;
      if (pet.contactEmail) payload.contactEmail = pet.contactEmail;
      if (pet.rawContactPhone) payload.rawContactPhone = pet.rawContactPhone;
      if (pet.rawContactEmail) payload.rawContactEmail = pet.rawContactEmail;
      if (pet.fieldConfidence) payload.fieldConfidence = pet.fieldConfidence;
      if (pet.fieldSource) payload.fieldSource = pet.fieldSource;

      await setDoc(docRef, payload, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncAdoptionPet error:', err);
      return false;
    }
  },

  /**
   * Delete an adoption pet from Firestore `adoption_pets` collection.
   * Also purges associated images from Cloudinary to prevent orphaned or duplicate files.
   */
  async deleteAdoptionPet(petId: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const docRef = doc(db, 'adoption_pets', petId);
      try {
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.photo && isCloudinaryUrl(data.photo)) {
            storageBucketService.deleteMedia(data.photo).catch(() => {});
          }
          if (Array.isArray(data.photos)) {
            data.photos.forEach((p: string) => {
              if (p && p !== data.photo && isCloudinaryUrl(p)) {
                storageBucketService.deleteMedia(p).catch(() => {});
              }
            });
          }
          if (data.flyerPhoto && isCloudinaryUrl(data.flyerPhoto)) {
            storageBucketService.deleteMedia(data.flyerPhoto).catch(() => {});
          }
        }
      } catch {}

      await deleteDoc(docRef);
      return true;
    } catch (err: any) {
      console.warn('[Firebase] deleteAdoptionPet error:', err);
      return false;
    }
  },

  /**
   * Fetch all adoption pets from Firestore `adoption_pets` collection.
   */
  async fetchAllAdoptionPets(): Promise<AdoptionPet[]> {
    if (!db || !isFirebaseConfigured()) return [];
    try {
      const snap = await getDocs(collection(db, 'adoption_pets'));
      const pets: AdoptionPet[] = [];
      for (const d of snap.docs) {
        if (d.id === 'ADOPT-1001' || d.id === 'ADOPT-1002') {
          deleteDoc(d.ref).catch(() => {});
          continue;
        }
        const data = d.data() as AdoptionPet;
        if (data.petName === 'Chintu' || data.petName === 'Bella') {
          deleteDoc(d.ref).catch(() => {});
          continue;
        }
        pets.push({ ...data, id: d.id });
      }
      lastSyncCounts.adoptionPets = pets.length;
      return pets;
    } catch (err) {
      console.warn('[Firebase] fetchAllAdoptionPets notice:', err);
      return [];
    }
  },

  /**
   * Pull all cloud records from Firestore collections.
   */
  async fetchAllCloudData(): Promise<{
    profiles: any[];
    pets: any[];
    reports: any[];
    sightings: any[];
    suggestions?: any[];
  } | null> {
    if (!db || !isFirebaseConfigured()) return null;
    try {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        lastSyncError = null;
        return null;
      }
      const isAdmin = currentUser.email?.toLowerCase() === 'jksurampudi5@gmail.com';
      let profiles: any[];
      let pets: any[];
      let reports: any[];
      let sightings: any[];
      let suggestions: any[] = [];

      if (isAdmin) {
        const [profilesSnap, petsSnap, reportsSnap, sightingsSnap, suggestionsSnap] = await withRetry(
          () =>
            Promise.all([
              getDocs(collection(db!, 'profiles')),
              getDocs(collection(db!, 'pets')),
              getDocs(collection(db!, 'missing_reports')),
              getDocs(collection(db!, 'sightings')),
              getDocs(collection(db!, 'app_suggestions')).catch(() => ({ docs: [] } as any)),
            ]),
          { maxAttempts: 2, baseDelayMs: 450 }
        );
        profiles = profilesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        pets = petsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        reports = reportsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        sightings = sightingsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        suggestions = (suggestionsSnap.docs || []).map((d: any) => ({ id: d.id, ...d.data() }));
      } else {
        // Normal users receive only their private profile/pet/SAFE report plus
        // public records that satisfy the same privacy predicates as the rules.
        const publicLostReportsQuery = query(
          collection(db, 'missing_reports'),
          where('status', '==', 'LOST'),
          where('contactMechanism.safeContactPhone', '==', ''),
          where('contactMechanism.safeContactEmail', '==', ''),
          where('contactMechanism.contactNote', '==', ''),
          where('lastKnownLatitude', '==', null),
          where('lastKnownLongitude', '==', null),
          limit(200),
        );
        const publicSightingsQuery = query(
          collection(db, 'sightings'),
          where('reporterPhone', '==', null),
          where('reporterEmail', '==', null),
          where('latitude', '==', null),
          where('longitude', '==', null),
          limit(300),
        );
        const publicPawMemoriesQuery = query(
          collection(db, 'pets'),
          where('destination', '==', 'PAW_MEMORIES'),
          limit(100),
        );
        const [profileSnap, petSnap, publicMemoriesSnap, ownReportSnap, publicReportsSnap, sightingsSnap] =
          await withRetry(
            () =>
              Promise.all([
                getDoc(doc(db!, 'profiles', currentUser.uid)),
                getDoc(doc(db!, 'pets', currentUser.uid)),
                getDocs(publicPawMemoriesQuery).catch(() => ({ docs: [] } as any)),
                getDoc(doc(db!, 'missing_reports', currentUser.uid)),
                getDocs(publicLostReportsQuery),
                getDocs(publicSightingsQuery),
              ]),
            { maxAttempts: 2, baseDelayMs: 450 }
          );

        profiles = profileSnap.exists() ? [{ id: profileSnap.id, ...profileSnap.data() }] : [];
        const petsById = new Map<string, any>();
        for (const d of publicMemoriesSnap.docs || []) {
          petsById.set(d.id, { id: d.id, ...d.data() });
        }
        if (petSnap.exists()) {
          petsById.set(petSnap.id, { id: petSnap.id, ...petSnap.data() });
        }
        pets = [...petsById.values()];
        const reportsById = new Map(
          publicReportsSnap.docs.map((d) => [d.id, { id: d.id, ...d.data() }]),
        );
        if (ownReportSnap.exists()) {
          reportsById.set(ownReportSnap.id, { id: ownReportSnap.id, ...ownReportSnap.data() });
        }
        reports = [...reportsById.values()];
        sightings = sightingsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }

      lastSyncTimestamp = new Date().toISOString();
      lastSyncCounts = {
        members: profiles.length,
        pets: pets.length,
        reports: reports.length,
        sightings: sightings.length,
        adoptionPets: lastSyncCounts.adoptionPets,
      };
      lastSyncError = null;

      return { profiles, pets, reports, sightings, suggestions };
    } catch (err: any) {
      console.warn('[Firebase] fetchAllCloudData error:', err);
      lastSyncError = err?.message || 'Error fetching cloud data from Firebase';
      return null;
    }
  },

  /**
   * Complete Master Hard Reset for Firestore:
   * Wipes all profiles, pets, missing reports,
   * sightings, and app suggestions across all Firestore collections.
   */
  async hardResetAllFirestoreData(): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return true;
    try {
      const firestore = db;
      const [profilesSnap, petsSnap, reportsSnap, sightingsSnap, suggestionsSnap, adoptionSnap] = await Promise.all([
        getDocs(collection(firestore, 'profiles')).catch(() => ({ docs: [] } as any)),
        getDocs(collection(firestore, 'pets')).catch(() => ({ docs: [] } as any)),
        getDocs(collection(firestore, 'missing_reports')).catch(() => ({ docs: [] } as any)),
        getDocs(collection(firestore, 'sightings')).catch(() => ({ docs: [] } as any)),
        getDocs(collection(firestore, 'app_suggestions')).catch(() => ({ docs: [] } as any)),
        getDocs(collection(firestore, 'adoption_pets')).catch(() => ({ docs: [] } as any)),
      ]);

      const deletePromises: Promise<any>[] = [];
      profilesSnap.docs.forEach((d: any) => deletePromises.push(deleteDoc(d.ref)));
      petsSnap.docs.forEach((d: any) => deletePromises.push(deleteDoc(d.ref)));
      reportsSnap.docs.forEach((d: any) => deletePromises.push(deleteDoc(d.ref)));
      sightingsSnap.docs.forEach((d: any) => deletePromises.push(deleteDoc(d.ref)));
      suggestionsSnap.docs.forEach((d: any) => deletePromises.push(deleteDoc(d.ref)));
      adoptionSnap.docs.forEach((d: any) => {
        const data = d.data();
        if (data?.photo && isCloudinaryUrl(data.photo)) {
          storageBucketService.deleteMedia(data.photo).catch(() => {});
        }
        if (data?.flyerPhoto && isCloudinaryUrl(data.flyerPhoto)) {
          storageBucketService.deleteMedia(data.flyerPhoto).catch(() => {});
        }
        deletePromises.push(deleteDoc(d.ref));
      });

      await Promise.allSettled(deletePromises);
      return true;
    } catch (err) {
      console.warn('[Firebase] hardResetAllFirestoreData error:', err);
      return false;
    }
  },

  /**
   * Delete a pet record as admin from Firestore, along with all associated
   * missing reports, sightings, and Cloudinary/Storage images.
   */
  /** Deletes a single Paw Memory document owned by the caller (or admin) and removes its Cloudinary photos. */
  async deletePawMemory(memoryId: string, photos: string[] = []): Promise<boolean> {
    const cleanId = memoryId.trim();
    if (!cleanId) return false;
    photos.forEach((p) => {
      if (p) storageBucketService.deleteMedia(p).catch(() => {});
    });
    if (!db || !isFirebaseConfigured()) return true;
    try {
      await deleteDoc(doc(db, 'pets', cleanId));
      return true;
    } catch (err) {
      console.warn('[Firebase] deletePawMemory error:', err);
      return false;
    }
  },

  async deletePetAsAdmin(petId: string, ownerId?: string, petPhotos?: string[]): Promise<boolean> {
    // 1. Clean up known media from Cloudinary / Storage
    if (petPhotos && petPhotos.length > 0) {
      for (const photo of petPhotos) {
        if (photo) {
          storageBucketService.deleteMedia(photo).catch(() => { });
        }
      }
    }

    if (!db || !isFirebaseConfigured()) return false;
    try {
      const firestore = db;
      if (petId === '*') {
        const profilesSnap = await getDocs(collection(firestore, 'profiles'));
        const petsSnap = await getDocs(collection(firestore, 'pets'));
        const reportsSnap = await getDocs(collection(firestore, 'missing_reports'));
        const sightingsSnap = await getDocs(collection(firestore, 'sightings'));
        const suggestionsSnap = await getDocs(collection(firestore, 'app_suggestions'));

        const deletePromises: Promise<any>[] = [];
        profilesSnap.docs.forEach((d) => deletePromises.push(deleteDoc(d.ref)));
        petsSnap.docs.forEach((d) => deletePromises.push(deleteDoc(d.ref)));
        reportsSnap.docs.forEach((d) => deletePromises.push(deleteDoc(d.ref)));
        sightingsSnap.docs.forEach((d) => deletePromises.push(deleteDoc(d.ref)));
        suggestionsSnap.docs.forEach((d) => deletePromises.push(deleteDoc(d.ref)));

        await Promise.allSettled(deletePromises);
        return true;
      }

      const cleanPetId = petId.replace(/^pet-/, '').replace(/^dog-/, '').trim();
      const cleanOwnerId = (ownerId || '').replace(/^owner-/, '').trim();

      // Query and delete all pet documents in Firestore matching petId, cleanPetId, ownerId, or cleanOwnerId
      const petsSnap = await getDocs(collection(firestore, 'pets'));
      const petDeletes: Promise<any>[] = [];
      petsSnap.docs.forEach((d) => {
        const data: any = d.data();
        const dId = d.id;
        const matchesPetId = dId === petId || dId === cleanPetId || data.petId === petId || data.petId === cleanPetId || data.id === petId;
        const matchesOwner = cleanOwnerId && (
          dId === cleanOwnerId ||
          dId === `owner-${cleanOwnerId}` ||
          data.ownerId === cleanOwnerId ||
          data.ownerId === `owner-${cleanOwnerId}` ||
          data.ownerId === ownerId
        );
        if (matchesPetId || matchesOwner) {
          if (data.primaryPhoto) storageBucketService.deleteMedia(data.primaryPhoto).catch(() => { });
          if (Array.isArray(data.photos)) {
            data.photos.forEach((p: string) => {
              if (p) storageBucketService.deleteMedia(p).catch(() => { });
            });
          }
          petDeletes.push(deleteDoc(d.ref));
        }
      });

      // Query and delete linked missing_reports from Firestore
      const reportsSnap = await getDocs(collection(firestore, 'missing_reports'));
      const reportDeletes: Promise<any>[] = [];
      const reportIdsToDelete: string[] = [];
      reportsSnap.docs.forEach((d) => {
        const data: any = d.data();
        const matchesPet = data.dogId === petId || data.dogId === cleanPetId || data.petId === petId;
        const matchesOwner = cleanOwnerId && (data.ownerId === cleanOwnerId || data.ownerId === `owner-${cleanOwnerId}` || data.ownerId === ownerId);
        if (matchesPet || matchesOwner) {
          reportIdsToDelete.push(d.id);
          if (data.photo) storageBucketService.deleteMedia(data.photo).catch(() => { });
          reportDeletes.push(deleteDoc(d.ref));
        }
      });

      // Query and delete sightings for those reports from Firestore
      const sightingsSnap = await getDocs(collection(firestore, 'sightings'));
      const sightingDeletes: Promise<any>[] = [];
      sightingsSnap.docs.forEach((d) => {
        const data: any = d.data();
        if (reportIdsToDelete.includes(data.reportId) || data.reportId === petId) {
          if (data.photo) storageBucketService.deleteMedia(data.photo).catch(() => { });
          sightingDeletes.push(deleteDoc(d.ref));
        }
      });

      await Promise.allSettled([...petDeletes, ...reportDeletes, ...sightingDeletes]);
      return true;
    } catch (err: any) {
      console.warn('[Firebase] deletePetAsAdmin error:', err);
      return false;
    }
  },


  async deleteUserAsAdmin(userId: string, email?: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const cleanUserId = userId.replace(/^owner-/, '').trim();
      const firestore = db;
      const cleanEmail = email ? email.toLowerCase().trim() : undefined;

      // 1. Delete profile doc (both variants of ID, and by email match)
      const profileDeletes: Promise<any>[] = [
        deleteDoc(doc(firestore, 'profiles', userId)),
        deleteDoc(doc(firestore, 'profiles', cleanUserId)),
        deleteDoc(doc(firestore, 'profiles', `owner-${cleanUserId}`)),
      ];

      if (cleanEmail) {
        try {
          const profilesSnap = await getDocs(collection(firestore, 'profiles'));
          profilesSnap.docs.forEach((d) => {
            const data = d.data();
            if (data.email?.toLowerCase?.().trim() === cleanEmail) {
              profileDeletes.push(deleteDoc(d.ref));
            }
          });
        } catch {}
      }

      // 2. Query and delete all pets owned by this user
      const petsSnap = await getDocs(collection(firestore, 'pets'));
      const petDeletes: Promise<any>[] = [];
      petsSnap.docs.forEach((d) => {
        const data = d.data();
        if (
          d.id === userId ||
          d.id === cleanUserId ||
          data.ownerId === userId ||
          data.ownerId === cleanUserId ||
          data.ownerId === `owner-${cleanUserId}` ||
          (cleanEmail && (data.ownerEmail?.toLowerCase?.().trim() === cleanEmail || data.email?.toLowerCase?.().trim() === cleanEmail))
        ) {
          petDeletes.push(deleteDoc(d.ref));
        }
      });

      // 3. Query and delete all missing reports owned by this user
      const reportsSnap = await getDocs(collection(firestore, 'missing_reports'));
      const reportDeletes: Promise<any>[] = [];
      reportsSnap.docs.forEach((d) => {
        const data = d.data();
        if (
          d.id === userId ||
          d.id === cleanUserId ||
          data.ownerId === userId ||
          data.ownerId === cleanUserId ||
          data.ownerId === `owner-${cleanUserId}` ||
          (cleanEmail && data.contactMechanism?.safeContactEmail?.toLowerCase?.().trim() === cleanEmail)
        ) {
          reportDeletes.push(deleteDoc(d.ref));
        }
      });

      await Promise.allSettled([...profileDeletes, ...petDeletes, ...reportDeletes]);
      return true;
    } catch (err: any) {
      console.warn('[Firebase] deleteUserAsAdmin error:', err);
      return false;
    }
  },

  async deleteUserDataByEmail(email: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const target = email.toLowerCase().trim();
      const data = await this.fetchAllCloudData();
      const profile = data?.profiles.find((p: any) => p.email?.toLowerCase?.().trim() === target);
      if (!profile?.id) return false;
      return this.deleteUserAsAdmin(profile.id);
    } catch (err: any) {
      console.warn('[Firebase] deleteUserDataByEmail error:', err);
      return false;
    }
  },

  async deleteLostReport(reportId: string, petId?: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const reportsSnap = await getDocs(collection(db, 'missing_reports'));
      const sightingsSnap = await getDocs(collection(db, 'sightings'));
      const deletePromises: Promise<any>[] = [];
      reportsSnap.docs.forEach((d) => {
        const data: any = d.data();
        if (d.id === reportId || data.reportId === reportId || data.dogId === petId) deletePromises.push(deleteDoc(d.ref));
      });
      sightingsSnap.docs.forEach((d) => {
        const data: any = d.data();
        if (data.reportId === reportId || data.reportId === petId) deletePromises.push(deleteDoc(d.ref));
      });
      await Promise.allSettled(deletePromises);
      return true;
    } catch (err: any) {
      console.warn('[Firebase] deleteLostReport error:', err);
      return false;
    }
  },

  /**
   * Deletes a pet photo from Cloudinary and cleans up Firestore pet and missing-report records.
   */
  async deletePetPhoto(ownerId: string, petId: string, photoUrl?: string): Promise<boolean> {
    if (photoUrl) {
      storageBucketService.deleteMedia(photoUrl).catch(() => {});
    }
    if (!db || !isFirebaseConfigured()) return true;
    const firestore = db;
    try {
      const cleanOwnerId = (ownerId || '').replace(/^owner-/, '').trim();
      const cleanPetId = (petId || '').replace(/^pet-/, '').replace(/^dog-/, '').trim();
      const targetPetDocIds = Array.from(new Set([cleanOwnerId, cleanPetId, petId].filter(Boolean)));

      await Promise.all(
        targetPetDocIds.map((id) =>
          setDoc(
            doc(firestore, 'pets', id),
            {
              primaryPhoto: '',
              photos: [],
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {})
        )
      );

      // Clean up linked missing reports
      const targetReportDocIds = Array.from(new Set([cleanOwnerId, cleanPetId, `LOST-${cleanPetId}`, `LOST-${cleanOwnerId}`].filter(Boolean)));
      await Promise.all(
        targetReportDocIds.map((id) =>
          setDoc(
            doc(firestore, 'missing_reports', id),
            {
              petPhoto: '',
              'dog.primaryPhoto': '',
              'dog.photos': [],
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {})
        )
      );

      return true;
    } catch (err) {
      console.warn('[Firebase] deletePetPhoto error:', err);
      return false;
    }
  },

  /**
   * Deletes an owner profile photo from Cloudinary and cleans up Firestore profile records.
   */
  async deleteOwnerPhoto(userId: string, photoUrl?: string): Promise<boolean> {
    if (photoUrl) {
      storageBucketService.deleteMedia(photoUrl).catch(() => {});
    }
    if (!db || !isFirebaseConfigured()) return true;
    const firestore = db;
    try {
      const cleanUserId = (userId || '').replace(/^owner-/, '').trim();
      const targetProfileDocIds = Array.from(new Set([cleanUserId, userId, `owner-${cleanUserId}`].filter(Boolean)));
      await Promise.all(
        targetProfileDocIds.map((id) =>
          setDoc(
            doc(firestore, 'profiles', id),
            {
              photo: '',
              avatar_url: '',
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {})
        )
      );
      return true;
    } catch (err) {
      console.warn('[Firebase] deleteOwnerPhoto error:', err);
      return false;
    }
  },

  async deleteSightingAsAdmin(sightingId: string): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      await deleteDoc(doc(db, 'sightings', sightingId));
      return true;
    } catch (err: any) {
      console.warn('[Firebase] deleteSightingAsAdmin error:', err);
      return false;
    }
  },

  /** Updates the caller's report status, or matching pet reports for an admin; returns false when unavailable or an error is caught. */
  async updatePetSafetyStatus(petId: string, isLost: boolean): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      const currentUser = auth?.currentUser;
      if (!currentUser) return false;
      const isAdmin = currentUser.email?.toLowerCase() === 'jksurampudi5@gmail.com';
      if (!isAdmin) {
        await setDoc(
          doc(db, 'missing_reports', currentUser.uid),
          { status: isLost ? 'LOST' : 'SAFE', updatedAt: new Date().toISOString() },
          { merge: true },
        );
        return true;
      }

      const reportsSnap = await getDocs(collection(db, 'missing_reports'));
      const updates = reportsSnap.docs
        .filter((d) => {
          const data: any = d.data();
          return data.dogId === petId || data.petId === petId || d.id === petId;
        })
        .map((d) => setDoc(d.ref, { status: isLost ? 'LOST' : 'SAFE', updatedAt: new Date().toISOString() }, { merge: true }));
      await Promise.allSettled(updates);
      return true;
    } catch (err: any) {
      console.warn('[Firebase] updatePetSafetyStatus error:', err);
      return false;
    }
  },

  async syncSuggestion(suggestion: AppSuggestion): Promise<boolean> {
    if (!db || !isFirebaseConfigured()) return false;
    try {
      let screenshotUrl = suggestion.screenshotData || '';
      if (isInlineImage(screenshotUrl)) {
        try {
          screenshotUrl = await uploadInlineImage(`suggestions/${suggestion.id}/screen.jpg`, screenshotUrl);
        } catch (uploadErr) {
          console.warn('[Cloud Image Storage] Suggestion screenshot upload notice:', uploadErr);
          screenshotUrl = '';
        }
      }
      const cleanSuggestion: Record<string, any> = {};
      for (const [key, value] of Object.entries(suggestion)) {
        if (value !== undefined) {
          cleanSuggestion[key] = value;
        }
      }
      cleanSuggestion.screenshotData = screenshotUrl || null;
      cleanSuggestion.updatedAt = new Date().toISOString();

      await setDoc(doc(db, 'app_suggestions', suggestion.id), cleanSuggestion, { merge: true });
      return true;
    } catch (err: any) {
      console.warn('[Firebase] syncSuggestion error:', err);
      return false;
    }
  },
};
