import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebaseConfig';
import { auth } from './firebaseConfig';

export const PET_MEDIA_BUCKET = 'pet-media';
export const MEDIA_QUEUE_KEY = 'findlostpuppy_media_queue_v1';
export const MAX_MEDIA_QUEUE_SIZE = 10;
const MAX_MEDIA_RETRY_COUNT = 3;
let queueFlushPromise: Promise<{ uploaded: number; pending: number }> | null = null;

// Media queue key for background synchronization


const SECURE_CLOUDINARY_FUNCTIONS = import.meta.env.VITE_CLOUDINARY_SECURE_FUNCTIONS !== 'false';
const MEDIA_WORKER_URL = String(import.meta.env.VITE_MEDIA_WORKER_URL || 'https://findlostpuppy-media.findlostpuppy.workers.dev').replace(/\/$/, '');
const CLOUDINARY_CLOUD_NAME = String(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'ymrxc4mq').trim();

// =============================================================================
// Canonical Cloudinary folder layout
// =============================================================================
// findlostpuppy/
//   owner_profile/{userId}/photo        ← owner profile picture
//   pet_profile/{userId}/{petId}/photo  ← pet profile picture
//   missing_pets/{reportId}/photo       ← missing-pet report photo
//   sightings_pets/{reportId}/photo     ← community sighting photo
// =============================================================================
const CF = 'findlostpuppy'; // root folder — never changes

/** Returns the canonical Cloudinary public_id for an owner profile photo. */
export function ownerProfilePublicId(userId: string): string {
  return `${CF}/owner_profile/${userId}/photo`;
}

/** Returns the canonical Cloudinary public_id for a pet profile photo. */
export function petProfilePublicId(userId: string, petId: string, index = 0): string {
  const suffix = index > 0 ? `photo_${index}` : 'photo';
  return `${CF}/pet_profile/${userId}/${petId}/${suffix}`;
}

/** Returns the canonical Cloudinary public_id for a missing-pet report photo. */
export function missingPetPublicId(reportId: string, index = 0): string {
  const suffix = index > 0 ? `photo_${index}` : 'photo';
  return `${CF}/missing_pets/${reportId}/${suffix}`;
}

/** Returns the canonical Cloudinary public_id for a sighting photo. */
export function sightingPublicId(reportId: string, index = 0): string {
  const suffix = index > 0 ? `photo_${index}` : 'photo';
  return `${CF}/sightings_pets/${reportId}/${suffix}`;
}

/** Returns the canonical Cloudinary public_id for an adoption pet photo. */
export function adoptionPetPublicId(petId: string, index = 0): string {
  const suffix = index > 0 ? `photo_${index}` : 'photo';
  return `${CF}/adoption_pets/${petId}/${suffix}`;
}

// =============================================================================
// Internal helpers
// =============================================================================

/** Re-encodes an image as JPEG ≤1600 px, strips all metadata. */
async function sanitizePublicImage(blob: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(blob);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width  = Math.max(1, Math.round(bitmap.width  * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84));
  } catch {
    return null;
  }
}

export interface QueuedMediaItem {
  id: string;
  category: 'profile' | 'pet' | 'missing-report' | 'sighting';
  referenceId: string;
  recordId?: string;
  ownerId?: string;
  index?: number;
  base64Data: string;
  previousUrl?: string;
  uploadedUrl?: string;
  createdAt: string;
  retryCount: number;
}

function persistQueuedMediaUrl(_item: QueuedMediaItem, _publicUrl: string): boolean {
  return false;
}

/**
 * Returns true if the URL points to a hosted Cloudinary image.
 */
export function isCloudinaryUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  return url.includes('cloudinary.com') || url.includes('res.cloudinary.com');
}

/**
 * Returns true if an existing photo string should be uploaded/migrated to Cloudinary.
 * True for base64 data URLs, blob URLs, or non-Cloudinary cloud storage URLs (e.g. Firebase).
 * Excludes internal mock/static asset paths and empty/null strings.
 */
export function isUploadablePhoto(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (isCloudinaryUrl(trimmed)) return false;
  // Exclude static SVG or UI asset icons
  if (
    trimmed.startsWith('/splash_') ||
    trimmed.startsWith('/dog_') ||
    trimmed.startsWith('/app-') ||
    trimmed.startsWith('/logo') ||
    trimmed.endsWith('.svg')
  ) {
    return false;
  }
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.includes('firebasestorage.googleapis.com') ||
    trimmed.includes('storage.googleapis.com')
  );
}

/**
 * Extracts the Cloudinary public_id from any Cloudinary URL,
 * stripping transformations, versions, and file extensions.
 */
export function extractCloudinaryPublicId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  if (!url.includes('res.cloudinary.com') && !url.includes('cloudinary.com')) return null;
  try {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const uploadMatch = cleanUrl.match(/\/(?:upload|authenticated)\//);
    const uploadIndex = uploadMatch?.index ?? -1;
    if (uploadIndex === -1) return null;
    const afterUpload = cleanUrl.substring(uploadIndex + uploadMatch![0].length);
    const segments = afterUpload.split('/');
    while (segments.length > 0) {
      const seg = segments[0];
      if (/^v\d+$/.test(seg)) {
        segments.shift();
        break;
      } else if (
        /^s--[A-Za-z0-9_-]+--$/.test(seg) ||
        seg.includes(',') ||
        /^(c|w|h|q|f|e|b|dpr|ar|g|fl|co|cs|o|z|pg)_/i.test(seg)
      ) {
        segments.shift();
      } else {
        break;
      }
    }
    if (segments.length === 0) return null;
    return segments.join('/').replace(/\.[a-zA-Z0-9]+$/, '');
  } catch {
    return null;
  }
}

/** Converts a Base64 / Data URL into a native Blob. */
export function base64ToBlob(base64Data: string): { blob: Blob; mimeType: string } | null {
  try {
    let clean = base64Data.trim();
    let mimeType = 'image/jpeg';
    if (clean.startsWith('data:')) {
      const parts = clean.split(',');
      const match = parts[0].match(/:(.*?);/);
      if (match?.[1]) mimeType = match[1];
      clean = parts[1] || '';
    }
    if (!clean) return null;
    const chars = atob(clean);
    const buf = new ArrayBuffer(chars.length);
    const view = new Uint8Array(buf);
    for (let i = 0; i < chars.length; i++) view[i] = chars.charCodeAt(i);
    return { blob: new Blob([buf], { type: mimeType }), mimeType };
  } catch {
    return null;
  }
}

/** Normalizes File, Blob, Base64 string, or remote image URL into a Blob. */
async function toBlob(input: File | Blob | string): Promise<{ blob: Blob; mimeType: string } | null> {
  if (input instanceof Blob) return { blob: input, mimeType: input.type || 'image/jpeg' };
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed.startsWith('data:')) {
      return base64ToBlob(trimmed);
    }
    if (trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      try {
        const res = await fetch(trimmed);
        if (res.ok) {
          const blob = await res.blob();
          return { blob, mimeType: blob.type || 'image/jpeg' };
        }
      } catch (err) {
        console.warn('[storageBucketService] Failed to fetch remote image into Blob:', err);
      }
    }
  }
  return null;
}

// =============================================================================
// Optional server-side media worker (VITE_CLOUDINARY_SECURE_FUNCTIONS=true)
// =============================================================================

let lastStorageError: string | null = null;

export function getLastStorageError(): string | null {
  return lastStorageError;
}

async function callMediaFunction<T>(name: string, data: Record<string, unknown>): Promise<T | null> {
  if (!SECURE_CLOUDINARY_FUNCTIONS || !MEDIA_WORKER_URL) {
    lastStorageError = 'Cloud media services are not configured.';
    return null;
  }
  try {
    let currentUser = auth?.currentUser;
    if (!currentUser && auth) {
      if (typeof (auth as any).authStateReady === 'function') {
        try {
          await Promise.race([
            (auth as any).authStateReady(),
            new Promise((r) => setTimeout(r, 4000)),
          ]);
        } catch {}
      } else {
        await new Promise((r) => setTimeout(r, 600));
      }
      currentUser = auth.currentUser;
    }
    if (!currentUser) {
      console.warn('[storageBucketService] callMediaFunction: user not authenticated in Firebase');
      lastStorageError = 'Please sign in with Google to enable Cloudinary photo upload.';
      return null;
    }
    const paths: Record<string, string> = {
      createMediaUploadAuthorization: '/media/authorize',
      finalizeMediaUpload:            '/media/finalize',
      getProfilePhoto:                '/media/get-profile-photo',
      deleteMediaAsset:               '/media/delete',
      hardResetCloudinary:            '/media/reset',
      deleteMyAccount:                '/account/media-cleanup',
    };
    const path = paths[name];
    if (!path) return null;
    let token = await currentUser.getIdToken();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    let response = await fetch(`${MEDIA_WORKER_URL}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeoutId));

    if (response.status === 401) {
      try {
        token = await currentUser.getIdToken(true);
        const retryController = new AbortController();
        const retryTimeoutId = setTimeout(() => retryController.abort(), 15000);
        response = await fetch(`${MEDIA_WORKER_URL}${path}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: retryController.signal,
        }).finally(() => clearTimeout(retryTimeoutId));
      } catch {}
    }

    if (!response.ok) {
      const errTxt = await response.text();
      console.warn(`[storageBucketService] ${name} (${path}) failed with ${response.status}:`, errTxt);
      lastStorageError = `Worker error (${response.status}): ${errTxt || response.statusText}`;
      return null;
    }
    return await response.json() as T;
  } catch (err) {
    console.warn(`[storageBucketService] ${name} error:`, err);
    lastStorageError = `Network connection error: ${(err as Error)?.message || 'Service unreachable'}`;
    return null;
  }
}

async function secureCloudinaryUpload(
  category: QueuedMediaItem['category'],
  referenceId: string,
  input: File | Blob | string,
  previousUrl?: string,
): Promise<string | null> {
  lastStorageError = null;
  const blobData = await toBlob(input);
  if (!blobData || blobData.blob.size > 5 * 1024 * 1024) {
    console.warn('[storageBucketService] Image exceeds 5MB or invalid');
    lastStorageError = 'Image exceeds 5MB limit or is invalid.';
    return null;
  }
  const sanitized = await sanitizePublicImage(blobData.blob);
  if (!sanitized) {
    console.warn('[storageBucketService] Failed to sanitize image');
    lastStorageError = 'Failed to process image.';
    return null;
  }
  const authorization = await callMediaFunction<any>('createMediaUploadAuthorization', { category, referenceId });
  if (!authorization) {
    console.warn('[storageBucketService] Failed to get Cloudinary upload authorization from worker');
    if (!lastStorageError) lastStorageError = 'Failed to get Cloudinary upload authorization from worker.';
    return null;
  }
  const cloudName = String(authorization.cloudName || CLOUDINARY_CLOUD_NAME).trim();
  const form = new FormData();
  form.append('file', sanitized, 'media.jpg');
  form.append('api_key', String(authorization.apiKey || authorization.api_key));
  form.append('timestamp', String(authorization.timestamp));
  form.append('folder', String(authorization.folder));
  form.append('public_id', String(authorization.public_id));
  form.append('type', String(authorization.type));
  form.append('signature', String(authorization.signature));
  if (authorization.return_delete_token !== undefined) {
    form.append('return_delete_token', String(authorization.return_delete_token));
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: form, signal: controller.signal },
  ).finally(() => clearTimeout(timeoutId));
  if (!response.ok) {
    const errorBody = await response.text();
    console.error('[storageBucketService] Cloudinary direct upload failed:', response.status, errorBody);
    lastStorageError = `Cloudinary upload rejected (${response.status}): ${errorBody || response.statusText}`;
    return null;
  }
  const uploaded = await response.json();
  if (uploaded.delete_token) {
    saveCloudinaryDeleteToken(uploaded.public_id, uploaded.delete_token);
  }

  const previousPublicId = previousUrl ? extractCloudinaryPublicId(previousUrl) || undefined : undefined;
  const finalized = await callMediaFunction<{ secureUrl: string }>('finalizeMediaUpload', {
    publicId: uploaded.public_id,
    category,
    referenceId,
    deliveryType: authorization.type,
    bytes: uploaded.bytes,
    format: uploaded.format,
    ...(previousPublicId ? { previousPublicId } : {}),
  });

  const finalUrl = finalized?.secureUrl || null;
  if (!finalUrl) {
    console.warn('[storageBucketService] Failed to finalize media upload — rolling back orphaned Cloudinary asset');
    // ACID Atomicity: rollback uploaded asset so no orphan remains in Cloudinary
    try {
      if (uploaded.delete_token) {
        await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/delete_by_token`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: uploaded.delete_token }),
          },
        );
      }
      if (uploaded.public_id) {
        await callMediaFunction('deleteMediaAsset', { publicId: uploaded.public_id });
      }
    } catch (rollbackErr) {
      console.warn('[storageBucketService] Rollback delete failed for', uploaded.public_id, rollbackErr);
    }
    if (!lastStorageError) lastStorageError = 'Failed to finalize media upload in Cloudinary.';
    return null;
  }
  if (uploaded.delete_token) {
    saveCloudinaryDeleteToken(finalUrl, uploaded.delete_token);
  }

  lastStorageError = null;
  return finalUrl;
}

// =============================================================================
// Cloudinary delete-token store (localStorage)
// =============================================================================

const CLOUDINARY_TOKENS_KEY = 'findlostpuppy_cloudinary_tokens_v1';

function saveCloudinaryDeleteToken(urlOrPublicId: string, token: string): void {
  if (typeof localStorage === 'undefined' || !urlOrPublicId || !token) return;
  try {
    const raw = localStorage.getItem(CLOUDINARY_TOKENS_KEY);
    const tokens: Record<string, string> = raw ? JSON.parse(raw) : {};
    tokens[urlOrPublicId] = token;
    const cleanUrl = urlOrPublicId.split('?')[0];
    tokens[cleanUrl] = token;
    const pubId = extractCloudinaryPublicId(urlOrPublicId);
    if (pubId) tokens[pubId] = token;
    localStorage.setItem(CLOUDINARY_TOKENS_KEY, JSON.stringify(tokens));
  } catch {}
}

function getCloudinaryDeleteToken(urlOrPublicId: string): string | null {
  if (typeof localStorage === 'undefined' || !urlOrPublicId) return null;
  try {
    const raw = localStorage.getItem(CLOUDINARY_TOKENS_KEY);
    if (!raw) return null;
    const tokens: Record<string, string> = JSON.parse(raw);
    const cleanUrl = urlOrPublicId.split('?')[0];
    const pubId = extractCloudinaryPublicId(urlOrPublicId);
    return tokens[urlOrPublicId] || tokens[cleanUrl] || (pubId ? tokens[pubId] : null) || null;
  } catch { return null; }
}

function removeCloudinaryDeleteToken(urlOrPublicId: string): void {
  if (typeof localStorage === 'undefined' || !urlOrPublicId) return;
  try {
    const raw = localStorage.getItem(CLOUDINARY_TOKENS_KEY);
    if (!raw) return;
    const tokens: Record<string, string> = JSON.parse(raw);
    delete tokens[urlOrPublicId];
    delete tokens[urlOrPublicId.split('?')[0]];
    const pubId = extractCloudinaryPublicId(urlOrPublicId);
    if (pubId) delete tokens[pubId];
    localStorage.setItem(CLOUDINARY_TOKENS_KEY, JSON.stringify(tokens));
  } catch {}
}

// =============================================================================
// Cloudinary upload
// =============================================================================
//
// Cloudinary writes must go through the authenticated media worker. The client
// must not expose or use unsigned upload presets because copied presets can be
// abused outside the app. If the worker is unavailable, upload helpers fall back
// to Firebase Storage instead of direct Cloudinary upload.
// =============================================================================

// =============================================================================
// Cloudinary delete
// =============================================================================

async function deleteFromCloudinary(urlOrPublicId: string): Promise<boolean> {
  if (!urlOrPublicId) return false;

  const publicId = urlOrPublicId.startsWith('http')
    ? extractCloudinaryPublicId(urlOrPublicId)
    : urlOrPublicId;

  const deleteToken =
    getCloudinaryDeleteToken(urlOrPublicId) ||
    (publicId ? getCloudinaryDeleteToken(publicId) : null);

  // 1. delete_by_token (client-side, works ~10 min after upload)
  if (deleteToken && CLOUDINARY_CLOUD_NAME) {
    try {
      const form = new FormData();
      form.append('token', deleteToken);
      const res  = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/delete_by_token`,
        { method: 'POST', body: form },
      );
      const body = await res.json().catch(() => ({}));
      console.log('[storageBucketService] delete_by_token:', res.status, body);
      if (res.ok && (body as any)?.result === 'ok') {
        removeCloudinaryDeleteToken(urlOrPublicId);
        if (publicId) removeCloudinaryDeleteToken(publicId);
        return true;
      }
    } catch (e) {
      console.warn('[storageBucketService] delete_by_token error:', e);
    }
  }

  // 2. Server-side worker (requires VITE_CLOUDINARY_SECURE_FUNCTIONS=true)
  const targetForWorker = publicId || (urlOrPublicId.includes('cloudinary.com') ? urlOrPublicId : null);
  if (targetForWorker && SECURE_CLOUDINARY_FUNCTIONS && MEDIA_WORKER_URL) {
    const result = await callMediaFunction<{ deleted: boolean }>('deleteMediaAsset', { publicId: targetForWorker });
    if (result?.deleted === true) {
      removeCloudinaryDeleteToken(urlOrPublicId);
      if (publicId) removeCloudinaryDeleteToken(publicId);
      return true;
    }
  }

  if (!deleteToken) {
    console.warn(
      '[storageBucketService] No delete token for:', publicId || urlOrPublicId,
      '— uploading a new photo to the same path overwrites automatically.',
    );
  }
  return false;
}

// =============================================================================
// Public API
// =============================================================================

export const storageBucketService = {
  extractPublicId: extractCloudinaryPublicId,
  getLastError(): string | null { return lastStorageError; },

  getPublicUrl(path: string): string { return path; },

  // ---------------------------------------------------------------------------
  // Upload helpers — each one writes to a fixed, predictable path.
  // Uploading again automatically OVERWRITES the previous image (no duplicates).
  // ---------------------------------------------------------------------------

  /**
   * Owner profile photo → findlostpuppy/owner_profile/{userId}/photo
   */
  async uploadProfileAvatar(
    userId: string,
    image: File | Blob | string,
    previousUrl?: string,
  ): Promise<string | null> {
    const uid = userId.replace(/^(owner-)+/, '').trim();
    if (!uid) { console.error('[storageBucketService] Missing userId'); return null; }

    const cloudinaryUrl = await secureCloudinaryUpload('profile', uid, image, previousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`profiles/${uid}/avatar.jpg`, image);
    return fb ? fb.publicUrl : null;
  },

  /**
   * Retrieves the latest profile photo for an owner directly from Cloudinary via worker.
   */
  async getUserProfileAvatarFromCloudinary(userId: string): Promise<string | null> {
    const uid = userId.replace(/^(owner-)+/, '').trim();
    if (!uid) return null;
    const res = await callMediaFunction<{ found: boolean; photoUrl: string | null }>('getProfilePhoto', { referenceId: uid });
    if (res?.found && res?.photoUrl) {
      return res.photoUrl;
    }
    return null;
  },

  /**
   * Pet profile photo → findlostpuppy/pet_profile/{userId}/{petId}/photo
   */
  async uploadPetPhoto(
    userId: string,
    petId: string,
    image: File | Blob | string,
    index = 0,
    previousUrl?: string,
  ): Promise<string | null> {
    const uid = userId.replace(/^(owner-)+/, '').trim();
    const pid = petId.trim();
    if (!uid || !pid) { console.error('[storageBucketService] Missing userId or petId'); return null; }

    const cloudinaryUrl = await secureCloudinaryUpload('pet', pid, image, previousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`pets/${uid}/${pid}/${index > 0 ? `photo_${index}.jpg` : 'photo.jpg'}`, image);
    return fb ? fb.publicUrl : null;
  },

  /**
   * Missing-pet report photo → findlostpuppy/missing_pets/{reportId}/photo
   */
  async uploadMissingReportPhoto(
    reportId: string,
    image: File | Blob | string,
    indexOrPreviousUrl?: number | string,
    previousUrl?: string,
  ): Promise<string | null> {
    const rid = reportId.trim();
    if (!rid) { console.error('[storageBucketService] Missing reportId'); return null; }
    const actualIndex = typeof indexOrPreviousUrl === 'number' ? indexOrPreviousUrl : 0;
    const actualPreviousUrl = typeof indexOrPreviousUrl === 'string' ? indexOrPreviousUrl : previousUrl;

    const cloudinaryUrl = await secureCloudinaryUpload('missing-report', rid, image, actualPreviousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`missing-reports/${rid}/${actualIndex > 0 ? `photo_${actualIndex}.jpg` : 'photo.jpg'}`, image);
    return fb ? fb.publicUrl : null;
  },

  /**
   * Community sighting photo → findlostpuppy/sightings_pets/{reportId}/photo
   */
  async uploadSightingPhoto(
    reportId: string,
    image: File | Blob | string,
    indexOrPreviousUrl?: number | string,
    previousUrl?: string,
  ): Promise<string | null> {
    const rid = reportId.trim();
    if (!rid) { console.error('[storageBucketService] Missing reportId'); return null; }
    const actualIndex = typeof indexOrPreviousUrl === 'number' ? indexOrPreviousUrl : 0;
    const actualPreviousUrl = typeof indexOrPreviousUrl === 'string' ? indexOrPreviousUrl : previousUrl;

    const cloudinaryUrl = await secureCloudinaryUpload('sighting', rid, image, actualPreviousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`sightings/${rid}/${actualIndex > 0 ? `sighting_${actualIndex}.jpg` : 'sighting.jpg'}`, image);
    return fb ? fb.publicUrl : null;
  },

  /**
   * Adoption pet photo → findlostpuppy/private/pets/{userId}/...
   */
  async uploadAdoptionPetPhoto(
    petId: string,
    image: File | Blob | string,
    index = 0,
    previousUrl?: string,
  ): Promise<string | null> {
    const pid = petId.trim();
    if (!pid) { console.error('[storageBucketService] Missing petId'); return null; }

    const cloudinaryUrl = await secureCloudinaryUpload('pet', pid, image, previousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`adoption-pets/${pid}/${index > 0 ? `photo_${index}.jpg` : 'photo.jpg'}`, image);
    return fb ? fb.publicUrl : null;
  },

  /**
   * Adoption flyer/poster photo → findlostpuppy/adoption_flyers/{adoptionId}/flyer
   */
  async uploadAdoptionFlyer(
    adoptionId: string,
    image: File | Blob | string,
    previousUrl?: string,
  ): Promise<string | null> {
    const aid = adoptionId.trim();
    if (!aid) { console.error('[storageBucketService] Missing adoptionId'); return null; }

    const cloudinaryUrl = await secureCloudinaryUpload('pet', aid, image, previousUrl);
    if (cloudinaryUrl) return cloudinaryUrl;
    if (SECURE_CLOUDINARY_FUNCTIONS) return null;

    const fb = await this.uploadMedia(`adoption-flyers/${aid}/flyer.jpg`, image);
    return fb ? fb.publicUrl : null;
  },

  // ---------------------------------------------------------------------------
  // Low-level upload (Firebase Storage fallback)
  // ---------------------------------------------------------------------------

  async uploadMedia(
    storagePath: string,
    fileOrBlob: File | Blob | string,
    expectedMime = 'image/jpeg',
  ): Promise<{ publicUrl: string; path: string } | null> {
    const blobData = await toBlob(fileOrBlob);
    if (!blobData?.blob) { console.warn('[storageBucketService] Invalid image data.'); return null; }

    const { blob, mimeType } = blobData;
    const allowed = ['profiles/', 'pets/', 'missing-reports/', 'sightings/', 'adoption-flyers/', 'adoption-pets/'];
    if (!allowed.some((p) => storagePath.startsWith(p))) {
      console.error('[storageBucketService] Blocked path:', storagePath);
      return null;
    }

    const validMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validMimes.includes((mimeType || expectedMime).toLowerCase())) {
      console.error('[storageBucketService] Invalid MIME:', mimeType);
      return null;
    }

    if (blob.size > 5 * 1024 * 1024) {
      console.error('[storageBucketService] Exceeds 5 MB.');
      return null;
    }

    if (storage && isFirebaseConfigured()) {
      try {
        const targetRef  = storageRef(storage, storagePath);
        const uploadPromise = uploadBytes(targetRef, blob, { contentType: mimeType || expectedMime });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firebase Storage upload timed out after 6s')), 6000)
        );
        const uploaded = await Promise.race([uploadPromise, timeoutPromise]);
        const publicUrl  = await getDownloadURL(uploaded.ref);
        return { publicUrl, path: uploaded.ref.fullPath };
      } catch (err) {
        console.error('[storageBucketService] Firebase Storage error:', err);
      }
    }

    console.warn('[storageBucketService] No storage backend available.');
    return null;
  },

  // ---------------------------------------------------------------------------
  // Delete
  // ---------------------------------------------------------------------------

  /**
   * Deletes a Cloudinary or Firebase Storage asset.
   *
   * NOTE: when a user uploads a NEW photo, the old one is automatically replaced
   * via overwrite=1. You only need to call deleteMedia when removing a photo
   * entirely (no replacement).
   */
  async deleteMedia(urlOrPath: string): Promise<boolean> {
    if (!urlOrPath) return false;

    if (urlOrPath.includes('cloudinary.com') || urlOrPath.includes('res.cloudinary.com')) {
      return deleteFromCloudinary(urlOrPath);
    }

    if (
      storage &&
      isFirebaseConfigured() &&
      (urlOrPath.includes('firebasestorage') ||
        (!urlOrPath.startsWith('http') && !urlOrPath.startsWith('data:')))
    ) {
      try {
        const { ref, deleteObject } = await import('firebase/storage');
        await deleteObject(ref(storage, urlOrPath));
        return true;
      } catch (e) {
        console.warn('[storageBucketService] Firebase delete error:', e);
      }
    }

    return false;
  },

  // ---------------------------------------------------------------------------
  // Offline retry queue
  // ---------------------------------------------------------------------------

  getQueue(): QueuedMediaItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(MEDIA_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  enqueueItem(item: Omit<QueuedMediaItem, 'id' | 'createdAt' | 'retryCount'>): boolean {
    if (typeof localStorage === 'undefined') return false;
    try {
      const queue = this.getQueue();
      if (queue.length >= MAX_MEDIA_QUEUE_SIZE) return false;
      const newItem: QueuedMediaItem = {
        ...item,
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `media_${Date.now()}_${Math.random()}`,
        createdAt: new Date().toISOString(),
        retryCount: 0,
      };
      queue.push(newItem);
      localStorage.setItem(MEDIA_QUEUE_KEY, JSON.stringify(queue));
      return true;
    } catch {
      return false;
    }
  },

  removeFromQueue(id: string): void {
    if (typeof localStorage === 'undefined' || !id) return;
    try {
      const queue = this.getQueue().filter((item) => item.id !== id);
      localStorage.setItem(MEDIA_QUEUE_KEY, JSON.stringify(queue));
    } catch {}
  },

  clearQueue(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(MEDIA_QUEUE_KEY);
    } catch {}
  },

  async flushQueue(): Promise<{ uploaded: number; pending: number }> {
    if (queueFlushPromise) return queueFlushPromise;
    queueFlushPromise = (async () => {
      const queue = this.getQueue();
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { uploaded: 0, pending: queue.length };
      }
      let uploaded = 0;
      const pending: QueuedMediaItem[] = [];
      for (const item of queue) {
        let publicUrl: string | null = item.uploadedUrl || null;
        try {
          if (!publicUrl && item.category === 'profile') {
            publicUrl = item.previousUrl
              ? await this.uploadProfileAvatar(item.referenceId, item.base64Data, item.previousUrl)
              : await this.uploadProfileAvatar(item.referenceId, item.base64Data);
          } else if (!publicUrl && item.category === 'pet' && item.ownerId) {
            publicUrl = item.previousUrl
              ? await this.uploadPetPhoto(item.ownerId, item.referenceId, item.base64Data, item.index ?? 0, item.previousUrl)
              : await this.uploadPetPhoto(item.ownerId, item.referenceId, item.base64Data, item.index ?? 0);
          } else if (!publicUrl && item.category === 'missing-report') {
            publicUrl = item.previousUrl
              ? await this.uploadMissingReportPhoto(item.referenceId, item.base64Data, item.previousUrl)
              : await this.uploadMissingReportPhoto(item.referenceId, item.base64Data);
          } else if (!publicUrl && item.category === 'sighting') {
            publicUrl = item.previousUrl
              ? await this.uploadSightingPhoto(item.referenceId, item.base64Data, item.previousUrl)
              : await this.uploadSightingPhoto(item.referenceId, item.base64Data);
          }
        } catch {}
        if (publicUrl) {
          try { persistQueuedMediaUrl(item, publicUrl); } catch {}
          uploaded += 1;
          if (item.previousUrl) await this.deleteMedia(item.previousUrl).catch(() => false);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('findlostpuppy_media_uploaded', { detail: { ...item, publicUrl } }));
          }
        } else if (item.retryCount + 1 < MAX_MEDIA_RETRY_COUNT) {
          pending.push({ ...item, retryCount: item.retryCount + 1 });
        }
      }
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(MEDIA_QUEUE_KEY, JSON.stringify(pending));
        } catch {}
      }
      return { uploaded, pending: pending.length };
    })();
    try { return await queueFlushPromise; } finally { queueFlushPromise = null; }
  },

  // ---------------------------------------------------------------------------
  // Admin helpers
  // ---------------------------------------------------------------------------

  async hardResetCloudinary(): Promise<boolean> {
    const result = await callMediaFunction<{ deleted: boolean }>('hardResetCloudinary', {
      confirmation: 'DELETE ALL FINDLOSTPUPPY MEDIA',
    });
    return result?.deleted === true;
  },

  async deleteMyAccountData(): Promise<boolean> {
    const result = await callMediaFunction<{ deleted: boolean }>('deleteMyAccount', {
      confirmation: 'DELETE',
    });
    return result?.deleted === true;
  },
};
