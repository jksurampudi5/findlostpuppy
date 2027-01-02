import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Check, ArrowRight, Camera, Trash2, Edit3, AlertCircle, CheckCircle2, X, Upload, Phone, Mail, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import type { ContactMethod, OwnerProfile as OwnerProfileType } from '../types';
import { compressImage } from '../utils/imageCompressor';
import { validateIndianPhoneNumber } from '../utils/phoneValidator';
import { sanitizePersonName } from '../utils/privacyUtils';
import { storageBucketService } from '../services/storageBucketService';
import { firebaseSyncService } from '../services/firebaseSyncService';
import { auth } from '../services/firebaseConfig';
import { isPetPhotoUrl, isValidOwnerPhoto } from '../utils/dogPhotoHelper';
import { applyPhotoChangeTracking, canChangePhoto } from '../utils/photoChangePolicy';
import { CameraModal } from '../components/CameraModal';
import { BackButton } from '../components/ui/back-button';
import { VillageDogTransition } from '../components/ui/VillageDogTransition';
import { clearCrashSafeDraft, readCrashSafeDraft, useCrashSafeDraft } from '../hooks/useCrashSafeDraft';

interface OwnerProfileProps {
  onSuccess?: () => void;
}

/** Displays saved owner contact details and an editing form with managed profile-photo uploads. */
export const OwnerProfile: React.FC<OwnerProfileProps> = ({ onSuccess }) => {
  const { user, isReviewer, refreshProgress, setActiveOnboardingTab } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const existingProfile = user ? storageService.getOwnerProfileByUserId(user.id, user.email) : null;
  const initialCleanName = sanitizePersonName(existingProfile?.fullName || user?.name, user?.email || existingProfile?.email);

  // Only genuine user-uploaded photos (from folder or camera) are accepted.
  // Google avatar letter placeholders ("A", "B", "C") and pet images are strictly excluded.
  const rawInitialPhoto = (existingProfile?.photo && isValidOwnerPhoto(existingProfile.photo))
    ? existingProfile.photo
    : '';
  const initialPhoto = rawInitialPhoto;

  const [fullName, setFullName] = useState(initialCleanName);
  const [phone, setPhone] = useState(existingProfile?.phone || user?.phone || '');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string>(initialPhoto);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [preferredContact, setPreferredContact] = useState<ContactMethod>(
    existingProfile?.preferredContact || 'phone'
  );

  // All 3 fields (photo, fullName, and phone) are strictly mandatory.
  const isProfileFilled = Boolean(
    initialCleanName.trim() &&
    (existingProfile?.phone?.trim() || user?.phone?.trim()) &&
    initialPhoto &&
    isValidOwnerPhoto(initialPhoto)
  );
  const [isEditing, setIsEditing] = useState<boolean>(!isProfileFilled);
  const isEditingRef = useRef<boolean>(!isProfileFilled);
  const initialModeSetRef = useRef(false);

  useEffect(() => {
    isEditingRef.current = isEditing;
  }, [isEditing]);

  // Crash-safe local draft for unfinished text inputs only (never stores server data)
  const ownerDraftKey = `findlostpuppy_draft_owner_${user?.id || 'anon'}`;
  useCrashSafeDraft(
    ownerDraftKey,
    { fullName, phone, preferredContact },
    Boolean(user && isEditing)
  );
  useEffect(() => {
    if (!user || !isEditing) return;
    const draft = readCrashSafeDraft<{ fullName?: string; phone?: string; preferredContact?: ContactMethod }>(ownerDraftKey);
    if (!draft) return;
    if (!fullName && draft.fullName) setFullName(draft.fullName);
    if (!phone && draft.phone) setPhone(draft.phone);
    if (draft.preferredContact) setPreferredContact(draft.preferredContact);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerDraftKey]);

  const [savedSnapshot, setSavedSnapshot] = useState({
    name: initialCleanName,
    phone: existingProfile?.phone || user?.phone || '',
    photo: initialPhoto,
    contact: existingProfile?.preferredContact || 'phone',
  });

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadElapsedSec, setUploadElapsedSec] = useState(0);

  useEffect(() => {
    if (!isUploadingPhoto) {
      setUploadElapsedSec(0);
      return;
    }
    setUploadElapsedSec(0);
    const interval = window.setInterval(() => {
      setUploadElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isUploadingPhoto]);

  useEffect(() => {
    /** Applies a completed queued profile upload to the current owner's stored profile, session, and form. */
    const handleRetriedUpload = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (!user || detail?.category !== 'profile' || detail?.referenceId !== user.id || !detail?.publicUrl) return;
      const currentProfile = storageService.getOwnerProfileByUserId(user.id, user.email);
      if (!currentProfile) return;
      const updated = applyPhotoChangeTracking({
        ...currentProfile,
        photo: detail.publicUrl,
        updatedAt: new Date().toISOString(),
      }, currentProfile);
      storageService.saveOwnerProfile(updated);
      authService.updateCurrentUser({ avatar: detail.publicUrl });
      setPhoto(detail.publicUrl);
      setSavedSnapshot((prev) => ({ ...prev, photo: detail.publicUrl }));
      refreshProgress();
      showToast('✓ Queued owner photo uploaded!', 'success');
    };
    window.addEventListener('findlostpuppy_media_uploaded', handleRetriedUpload);
    return () => window.removeEventListener('findlostpuppy_media_uploaded', handleRetriedUpload);
  }, [refreshProgress, showToast, user]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const ownerFormRef = useRef<HTMLFormElement | null>(null);
  const ownerActionsRef = useRef<HTMLDivElement | null>(null);
  const initialActionScrollRef = useRef(false);

  // Rehydrates form and view state from local and cloud storage
  const rehydrateFromStorage = useCallback(() => {
    if (!user) return;
    if (user.avatar && isPetPhotoUrl(user.avatar)) {
      authService.updateCurrentUser({ avatar: undefined });
    }

    const p = storageService.getOwnerProfileByUserId(user.id, user.email);
    const currentUser = authService.getCurrentUser() || user;

    if (p) {
      const cleanedName = sanitizePersonName(p.fullName, currentUser.email || p.email);
      const resolvedPhone = p.phone || currentUser.phone || '';
      const effectivePhoto = (p.photo && isValidOwnerPhoto(p.photo))
        ? p.photo
        : (currentUser.avatar && isValidOwnerPhoto(currentUser.avatar))
          ? currentUser.avatar
          : '';

      // Always keep the cancel snapshot fresh with latest backend data
      setSavedSnapshot({
        name: cleanedName,
        phone: resolvedPhone,
        photo: effectivePhoto,
        contact: p.preferredContact || 'phone',
      });

      const hasAllThree = Boolean(
        cleanedName &&
        resolvedPhone &&
        effectivePhoto &&
        isValidOwnerPhoto(effectivePhoto)
      );

      // Only apply backend values to live form inputs when NOT actively editing
      if (!isEditingRef.current) {
        if (cleanedName) setFullName(cleanedName);
        if (resolvedPhone) setPhone(resolvedPhone);
        if (effectivePhoto) setPhoto(effectivePhoto);
        if (p.preferredContact) setPreferredContact(p.preferredContact);
      }

      // Only auto-select view vs. edit mode once on initial load.
      // Never force setIsEditing(false) while the user is editing —
      // only Cancel or Save Profile may exit edit mode.
      if (!initialModeSetRef.current) {
        initialModeSetRef.current = true;
        setIsEditing(!hasAllThree);
      }
    } else if (currentUser) {
      const cleanedName = sanitizePersonName(currentUser.name, currentUser.email);
      const effectiveAvatar =
        currentUser.avatar && isValidOwnerPhoto(currentUser.avatar) ? currentUser.avatar : '';

      setSavedSnapshot({
        name: cleanedName,
        phone: currentUser.phone || '',
        photo: effectiveAvatar,
        contact: 'phone',
      });

      if (!isEditingRef.current) {
        if (cleanedName) setFullName(cleanedName);
        if (currentUser.phone) setPhone(currentUser.phone);
        if (effectiveAvatar) setPhoto(effectiveAvatar);
      }

      if (!initialModeSetRef.current) {
        initialModeSetRef.current = true;
        setIsEditing(true);
      }
    }
  }, [user]);

  // Initial rehydration on mount or user identity change
  useEffect(() => {
    rehydrateFromStorage();
  }, [rehydrateFromStorage]);

  // Listen for backend data synchronization, Cloudinary media updates, and storage events
  useEffect(() => {
    const handleUpdate = () => {
      rehydrateFromStorage();
      refreshProgress();
    };

    window.addEventListener('findlostpuppy_reports_updated', handleUpdate);
    window.addEventListener('findlostpuppy_data_synced', handleUpdate);
    window.addEventListener('findlostpuppy_session_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    // Proactively pull fresh data from Firebase/Cloudinary if profile is missing on device
    if (user && !storageService.hasCompletedOwnerProfile(user.id, user.email)) {
      storageService.pullFromFirebase().then(() => {
        rehydrateFromStorage();
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('findlostpuppy_reports_updated', handleUpdate);
      window.removeEventListener('findlostpuppy_data_synced', handleUpdate);
      window.removeEventListener('findlostpuppy_session_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [rehydrateFromStorage, refreshProgress, user]);

  const hasProfileData = Boolean(
    fullName.trim() &&
    phone.trim() &&
    photo &&
    isValidOwnerPhoto(photo)
  );

  useEffect(() => {
    if (initialActionScrollRef.current || isEditing || !hasProfileData || isUploadingPhoto) return;

    const scrollTimer = window.setTimeout(() => {
      if (!ownerActionsRef.current) return;
      initialActionScrollRef.current = true;
      ownerActionsRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 2500);

    return () => window.clearTimeout(scrollTimer);
  }, [hasProfileData, isEditing, isUploadingPhoto]);

  const photoPolicy = canChangePhoto(existingProfile);

  /** Compresses and uploads a selected owner photo directly to Cloudinary and syncs to Firestore. */
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Image cannot be uploaded: Unsupported file format. Please select a JPG, PNG, or WebP photo.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      return;
    }
    if (file.size <= 0) {
      showToast('Image cannot be uploaded: File is empty (0 bytes).', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image cannot be uploaded due to size problem: File exceeds 5MB limit. Please choose a smaller photo.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      return;
    }

    const existingOwnerProfile = user ? storageService.getOwnerProfileByUserId(user.id, user.email) : null;

    setIsUploadingPhoto(true);
    showToast('Uploading profile picture to Cloudinary... Please wait.', 'info');

    try {
      let currentAuthUser = auth?.currentUser;
      if (!currentAuthUser && auth && typeof (auth as any).authStateReady === 'function') {
        try {
          await Promise.race([
            (auth as any).authStateReady(),
            new Promise((r) => setTimeout(r, 2000)),
          ]);
          currentAuthUser = auth.currentUser;
        } catch {}
      }

      if (!currentAuthUser) {
        showToast('Connecting Google account for Cloudinary photo upload...', 'info');
        try {
          const signInRes = await authService.signInWithGoogle();
          if (!signInRes.success || !auth?.currentUser) {
            showToast(signInRes.error || 'Please sign in with Google to upload your profile photo.', 'error');
            setIsUploadingPhoto(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
            if (cameraInputRef.current) cameraInputRef.current.value = '';
            return;
          }
          currentAuthUser = auth.currentUser;
        } catch (err: any) {
          showToast(err?.message || 'Please sign in with Google to upload your profile photo.', 'error');
          setIsUploadingPhoto(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
          if (cameraInputRef.current) cameraInputRef.current.value = '';
          return;
        }
      }

      const compressed = await compressImage(file, 600, 600, 0.85);
      const activeUserId = currentAuthUser?.uid || user?.id;
      if (!activeUserId) throw new Error('AUTH_REQUIRED');
      const oldPhoto = existingOwnerProfile?.photo || photo;
      const finalPhotoUrl = await storageBucketService.uploadProfileAvatar(activeUserId, compressed, oldPhoto);
      if (!finalPhotoUrl) {
        const errorDetail = storageBucketService.getLastError();
        showToast(errorDetail || 'Photo upload to Cloudinary failed. Please check connection and try again.', 'error');
        return;
      }
      setPhoto(finalPhotoUrl);
      setPhotoError(null);

      authService.updateCurrentUser({ avatar: finalPhotoUrl });
      if (user) {
        const updated: OwnerProfileType = {
          ...(existingOwnerProfile || {}),
          id: user.id,
          userId: user.id,
          fullName: fullName.trim() || user.name || '',
          phone: phone.trim() || user.phone || '',
          email: user.email,
          photo: finalPhotoUrl,
          preferredContact,
          address: existingOwnerProfile?.address || '',
          state: existingOwnerProfile?.state || '',
          district: existingOwnerProfile?.district || '',
          city: existingOwnerProfile?.city || '',
          hasLocationConsent: existingOwnerProfile?.hasLocationConsent ?? true,
          updatedAt: new Date().toISOString(),
        };
        const saved = applyPhotoChangeTracking(updated, existingOwnerProfile);
        storageService.saveOwnerProfile(saved);
        // Direct sync to Firestore
        await firebaseSyncService.syncOwnerProfile(saved, user.id).catch((e) => {
          console.warn('[Firebase Sync Owner Profile Notice]:', e);
        });
        if (existingOwnerProfile?.photo && existingOwnerProfile.photo !== finalPhotoUrl) {
          await storageBucketService.deleteMedia(existingOwnerProfile.photo).catch(() => false);
        }
        refreshProgress();
      }
      setSavedSnapshot((prev) => ({ ...prev, photo: finalPhotoUrl }));
      showToast('✓ Owner photo saved to Cloudinary & synced to Firestore!', 'success');
    } catch (err: any) {
      console.error('[OwnerProfile] Photo upload error:', err);
      showToast(err?.message || 'Could not process photo. Please try another image.', 'error');
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  /** Deletes the owner profile picture from Cloudinary and clears it from Firestore and local storage. */
  const handleRemoveOwnerPhoto = async () => {
    if (!photo) return;
    const photoToDelete = photo;

    // Optimistically clear UI immediately so the user sees instant feedback
    setPhoto('');
    setPhotoError('Profile photo is mandatory. Please upload from album/files or use camera.');
    setIsEditing(true);
    setSavedSnapshot((prev) => ({ ...prev, photo: '' }));
    authService.updateCurrentUser({ avatar: undefined });
    if (user) {
      const p = storageService.getOwnerProfileByUserId(user.id, user.email);
      if (p) {
        storageService.saveOwnerProfile({ ...p, photo: undefined, updatedAt: new Date().toISOString() }, true);
        refreshProgress();
      }
    }

    showToast('Removing profile picture…', 'info');

    try {
      // 1. Attempt Cloudinary deletion (requires delete token saved at upload time)
      let cloudinaryDeleted = false;
      if (photoToDelete) {
        cloudinaryDeleted = await storageBucketService.deleteMedia(photoToDelete).catch((err) => {
          console.warn('[OwnerProfile] Cloudinary delete notice:', err);
          return false;
        });
      }

      // 2. Clear Firestore record regardless of Cloudinary result
      if (user?.id) {
        await firebaseSyncService.deleteOwnerPhoto(user.id, photoToDelete).catch((err) => {
          console.warn('[OwnerProfile] Firestore delete notice:', err);
        });
      }

      if (cloudinaryDeleted) {
        showToast('✓ Profile picture removed from Cloudinary & Firestore.', 'success');
      } else {
        // Token not available for photos from previous sessions — local state is still cleared
        showToast(
          '✓ Profile picture cleared locally. ' +
          'If it still appears in Cloudinary, it will be cleaned up automatically on your next upload.',
          'success'
        );
      }
    } catch (err) {
      console.error('[OwnerProfile] Delete photo error:', err);
      // Local state is already cleared above; just warn about remote
      showToast('Photo removed locally. Remote cleanup may be pending.', 'warning');
    }
  };

  /** Deletes the managed profile photo before clearing the owner's saved name, phone, and avatar. */
  const handleHardReset = async () => {
    const photoToDelete = photo || savedSnapshot.photo;
    const isAppManagedPhoto = photoToDelete.includes('cloudinary.com') || photoToDelete.includes('firebasestorage');
    const publicId = storageBucketService.extractPublicId(photoToDelete);
    const cleanUserId = user?.id.replace(/^(owner-)+/, '') || '';
    const isCurrentWorkerPhoto = Boolean(publicId && cleanUserId && (
      publicId.startsWith(`findlostpuppy/private/profiles/${cleanUserId}/`) ||
      publicId.startsWith(`findlostpuppy/private/pets/${cleanUserId}/`) ||
      publicId.startsWith(`findlostpuppy/recovery/missing-reports/${cleanUserId}/`) ||
      publicId.startsWith(`findlostpuppy/recovery/sightings/${cleanUserId}/`)
    ));
    if (isAppManagedPhoto) {
      try {
        const deleted = await storageBucketService.deleteMedia(photoToDelete);
        if (!deleted && isCurrentWorkerPhoto) {
          showToast('Could not reach cloud storage to delete the photo, but your profile fields were reset.', 'warning');
        } else if (!deleted) {
          showToast('The legacy hosted photo could not be removed, but your local profile was reset.', 'warning');
        }
      } catch {
        if (isCurrentWorkerPhoto) {
          showToast('Could not reach cloud storage to delete the photo, but your profile fields were reset.', 'warning');
        }
      }
    }
    setFullName('');
    setPhone('');
    setPhoneError(null);
    setPhoto('');
    authService.updateCurrentUser({ name: undefined, phone: undefined, avatar: undefined });
    if (user) {
      const p = storageService.getOwnerProfileByUserId(user.id, user.email);
      if (p) {
        const updated: OwnerProfileType = {
          ...p,
          fullName: '',
          phone: '',
          photo: undefined,
          updatedAt: new Date().toISOString(),
        };
        storageService.saveOwnerProfile(updated, true);
        refreshProgress();
      }
    }
    setSavedSnapshot((prev) => ({ ...prev, name: '', phone: '', photo: '' }));
    showToast('Profile hard reset.', 'info');
  };

  const handleCancelEdit = () => {
    setFullName(savedSnapshot.name);
    setPhone(savedSnapshot.phone);
    setPhoto(savedSnapshot.photo);
    setPreferredContact(savedSnapshot.contact);
    setPhoneError(null);
    setIsEditing(false);
  };

  /** Validates contact fields and a completed photo upload, saves the owner profile, and returns whether it succeeded. */
  const saveProfileInternal = async (showNotification = true): Promise<boolean> => {
    let hasError = false;

    if (!photo.trim() || !isValidOwnerPhoto(photo)) {
      setPhotoError('Profile photo is mandatory. Please upload from your album/files or use camera.');
      showToast('⚠️ Profile photo is mandatory! Please upload from files or capture with camera.', 'warning');
      hasError = true;
    } else {
      setPhotoError(null);
    }

    if (!fullName.trim()) {
      showToast('Please enter your name.', 'warning');
      hasError = true;
    }

    if (!phone.trim()) {
      if (!isReviewer) {
        setPhoneError('Please enter your phone number.');
        showToast('Please enter your phone number.', 'warning');
        hasError = true;
      } else {
        setPhoneError(null);
      }
    } else if (!isReviewer) {
      const phoneValidation = validateIndianPhoneNumber(phone);
      if (!phoneValidation.isValid) {
        setPhoneError(phoneValidation.error || 'Please enter a valid 10-digit Indian phone number.');
        showToast(phoneValidation.error || 'Please enter a valid 10-digit Indian phone number.', 'warning');
        hasError = true;
      } else {
        setPhoneError(null);
      }
    } else {
      setPhoneError(null);
    }

    if (hasError) {
      ownerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return false;
    }

    if (photo.startsWith('data:')) {
      showToast('This photo has not finished uploading. Please wait or upload again.', 'warning');
      ownerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return false;
    }

    const phoneValidation = validateIndianPhoneNumber(phone);
    const cleanPhoneNumber = isReviewer
      ? (phoneValidation.isValid ? phoneValidation.cleanDigits : phone.trim())
      : phoneValidation.cleanDigits;
    setPhoneError(null);
    setPhotoError(null);

    const effectiveUserId = user?.id || existingProfile?.userId || 'user-parent-' + Date.now();
    const effectiveEmail = user?.email || existingProfile?.email || 'parent@findlostpuppy.com';

    const profile: OwnerProfileType = {
      ...(existingProfile || {}),
      id: effectiveUserId,
      userId: effectiveUserId,
      fullName: fullName.trim(),
      phone: cleanPhoneNumber,
      isPhoneVerified: existingProfile?.isPhoneVerified,
      phoneVerifiedAt: existingProfile?.phoneVerifiedAt,
      email: effectiveEmail,
      photo: photo.trim() || undefined,
      preferredContact,
      address: existingProfile?.address || '',
      state: existingProfile?.state || '',
      district: existingProfile?.district || '',
      mandalOrMunicipality: existingProfile?.mandalOrMunicipality || '',
      city: existingProfile?.city || '',
      streetOrLocality: existingProfile?.streetOrLocality || existingProfile?.street || '',
      street: existingProfile?.street || existingProfile?.streetOrLocality || '',
      pinCode: existingProfile?.pinCode || '',
      hasLocationConsent: existingProfile?.hasLocationConsent ?? true,
      updatedAt: new Date().toISOString(),
    };

    storageService.saveOwnerProfile(profile, false);
    clearCrashSafeDraft(ownerDraftKey);
    authService.updateCurrentUser({
      name: fullName.trim(),
      phone: cleanPhoneNumber,
      avatar: photo.trim() || undefined,
    });

    // Explicit direct sync to Firebase Firestore backend
    await firebaseSyncService.syncOwnerProfile(profile, effectiveUserId).catch((e) => {
      console.warn('[Firebase Sync Owner Profile Notice]:', e);
    });

    refreshProgress();
    setSavedSnapshot({
      name: fullName.trim(),
      phone: cleanPhoneNumber,
      photo: photo.trim(),
      contact: preferredContact,
    });
    if (showNotification) {
      showToast('🐾 Pet Parent profile saved & synced to Firestore!', 'success');
    }
    setIsEditing(false);
    window.setTimeout(() => ownerActionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingPhoto) {
      showToast('Please wait for photo upload to finish.', 'info');
      return;
    }
    await saveProfileInternal(true);
  };

  const handleContinueToLocation = async () => {
    if (isTransitioning || isUploadingPhoto) return;

    if (isEditing) {
      const ok = await saveProfileInternal(false);
      if (!ok) return;
    }

    const currentProfile = storageService.getOwnerProfileByUserId(user?.id || '', user?.email);
    const validPhoto = Boolean(photo.trim() && isValidOwnerPhoto(photo));
    const validName = Boolean(fullName.trim() || currentProfile?.fullName?.trim());
    const targetPhone = phone.trim() || currentProfile?.phone?.trim() || '';
    const phoneCheck = validateIndianPhoneNumber(targetPhone);
    const validPhone = Boolean(targetPhone && phoneCheck.isValid);

    if (!validPhoto || !validName || !validPhone) {
      if (!validPhoto) {
        setPhotoError('Profile photo is mandatory. Please upload from album/files or use camera.');
      }
      if (!validPhone) {
        setPhoneError(phoneCheck.error || 'Please enter a valid 10-digit Indian phone number.');
      }
      showToast('⚠️ Profile photo, Name, and Valid Indian Phone (+91) are all mandatory before continuing.', 'warning');
      setIsEditing(true);
      ownerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Auto-sync profile and avatar to Cloudinary & Firebase cloud
    try {
      if (currentProfile) {
        await firebaseSyncService.syncOwnerProfile(currentProfile, currentProfile.id || user?.id || '').catch(() => { });
        showToast('✓ Pet Parent details & photo synced to Firestore!', 'success');
      }
    } catch { }

    setIsTransitioning(true);
  };

  const handleTransitionComplete = () => {
    setIsTransitioning(false);
    if (onSuccess) {
      onSuccess();
    } else {
      setActiveOnboardingTab('location');
      navigate('/location');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleExitToDashboard = () => {
    const hasCompleted = storageService.hasCompletedOwnerProfile(user?.id || '', user?.email);
    if (!hasCompleted) {
      showToast('⚠️ Please complete your Owner Profile first (Photo, Name, and Phone are mandatory).', 'warning');
      setIsEditing(true);
      ownerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setActiveOnboardingTab('dashboard');
    navigate('/homepage');
  };

  return (
    <div className="onboarding-page owner-profile-page">
      <div className="app-container onboarding-container owner-onboarding-container">
        <div
          className="onboarding-card card owner-theme-card owner-combined-card"
          style={
            isEditing
              ? {
                  borderColor: 'rgba(255, 121, 0, 0.55)',
                  boxShadow: '0 0 28px rgba(255, 121, 0, 0.18), 0 18px 48px rgba(0, 0, 0, 0.55)',
                  transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                }
              : undefined
          }
        >
          <style>{`
            .owner-glow-btn {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 6px;
              height: 38px;
              padding: 0 12px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 600;
              background: #15171e;
              color: #f3f4f6;
              border: 1px solid rgba(255, 121, 0, 0.45);
              box-shadow: 0 0 14px rgba(255, 121, 0, 0.2);
              cursor: pointer;
              white-space: nowrap;
              transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease;
            }
            .owner-glow-btn:hover:not(:disabled) {
              background: rgba(255, 121, 0, 0.14);
              border-color: #FF7900;
              box-shadow: 0 0 20px rgba(255, 121, 0, 0.42), inset 0 0 8px rgba(255, 121, 0, 0.15);
              color: #ffffff;
            }
            .owner-glow-btn:active:not(:disabled) {
              transform: scale(0.96);
              box-shadow: 0 0 24px rgba(255, 121, 0, 0.55);
            }
            .owner-glow-btn:disabled {
              opacity: 0.48;
              cursor: not-allowed;
            }
            .owner-glow-btn.is-danger {
              border-color: rgba(239, 68, 68, 0.45);
              box-shadow: 0 0 14px rgba(239, 68, 68, 0.18);
            }
            .owner-glow-btn.is-danger:hover:not(:disabled) {
              background: rgba(239, 68, 68, 0.14);
              border-color: #ef4444;
              box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
            }
            .owner-glow-btn.is-neutral {
              border-color: rgba(255, 255, 255, 0.25);
              box-shadow: 0 0 14px rgba(255, 255, 255, 0.1);
            }
            .owner-glow-btn.is-neutral:hover:not(:disabled) {
              background: rgba(255, 255, 255, 0.1);
              border-color: rgba(255, 121, 0, 0.65);
              box-shadow: 0 0 18px rgba(255, 121, 0, 0.28);
            }
            .owner-glow-input-wrap {
              transition: border-color 0.2s ease, box-shadow 0.2s ease;
              border-color: rgba(255, 121, 0, 0.28) !important;
              box-shadow: 0 0 10px rgba(255, 121, 0, 0.1);
            }
            .owner-glow-input-wrap:hover,
            .owner-glow-input-wrap:focus-within {
              border-color: #FF7900 !important;
              box-shadow: 0 0 16px rgba(255, 121, 0, 0.35), 0 0 0 2px rgba(255, 121, 0, 0.16) !important;
            }
            .owner-glow-input-wrap .owner-input-icon-prefix,
            .owner-glow-input-wrap .owner-input-badge-prefix {
              width: 52px !important;
              min-width: 52px !important;
              max-width: 52px !important;
              padding: 0 !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              box-sizing: border-box !important;
              flex-shrink: 0 !important;
            }
            .owner-glow-input-wrap .owner-modern-input {
              flex: 1 1 auto !important;
              min-width: 0 !important;
            }
          `}</style>
          <div className="onboarding-top-nav-row">
            <div className="onboarding-top-nav-left">
              <BackButton
                onClick={handleExitToDashboard}
                title="Back to Dashboard"
                aria-label="Back to Dashboard"
              />
            </div>
            <div className="section-card-title-block onboarding-top-nav-title">
              <h1>Owner Details</h1>
            </div>
            <button
              type="button"
              className="onboarding-exit-btn onboarding-top-nav-close"
              onClick={handleExitToDashboard}
              aria-label="Exit owner details and go to dashboard"
              title="Exit to dashboard"
            >
              <X size={19} />
            </button>
          </div>

          {!isEditing ? (
            <div className="owner-profile-view-content">
              {/* Clean Avatar Hero (No floating action badges) */}
              <div className="owner-unified-avatar-hero owner-avatar-view-hero">
                <div className="owner-center-avatar-box">
                  <div
                    className="owner-center-avatar-ring owner-view-avatar-ring"
                    onClick={() => {
                      setIsEditing(true);
                    }}
                    role="button"
                    tabIndex={0}
                    title="Click to modify photo or details"
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={fullName || 'Owner Profile'}
                        className="owner-center-avatar-img"
                      />
                    ) : (
                      <div className="owner-center-avatar-placeholder">
                        <UserIcon size={64} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Saved owner details are read-only; use the single Modify action below. */}
              <div className="owner-profile-view-wrap">
                <div className="owner-view-details-card">
                  <div className="owner-view-row">
                    <div className="owner-view-icon-badge">
                      <UserIcon size={20} />
                    </div>
                    <div className="owner-view-data">
                      <span className="owner-view-label">Name</span>
                      <span className="owner-view-value">{fullName || user?.name || 'Owner Name'}</span>
                    </div>
                  </div>

                  <div className="owner-view-row">
                    <div className="owner-view-icon-badge">
                      <Phone size={20} />
                    </div>
                    <div className="owner-view-data">
                      <span className="owner-view-label">Phone Number</span>
                      <div className="owner-view-phone-row" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <span className="owner-view-value">
                          {validateIndianPhoneNumber(phone).isValid
                            ? `+91 ${validateIndianPhoneNumber(phone).cleanDigits}`
                            : (phone ? `+91 ${phone}` : 'Not provided')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {(user?.email || existingProfile?.email) && (
                    <div className="owner-view-row">
                      <div className="owner-view-icon-badge">
                        <Mail size={20} />
                      </div>
                      <div className="owner-view-data">
                        <span className="owner-view-label">Email Address</span>
                        <span className="owner-view-value">{user?.email || existingProfile?.email}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions for View Mode */}
              <div className="owner-actions-bottom-row view-mode-actions" ref={ownerActionsRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    window.setTimeout(() => ownerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
                  }}
                  className="owner-modify-btn"
                >
                  <Edit3 size={16} />
                  <span>Modify Details / Photo</span>
                </button>

                <button
                  type="button"
                  onClick={handleContinueToLocation}
                  disabled={isTransitioning || !photo || !isValidOwnerPhoto(photo)}
                  className="btn btn-primary btn-lg continue-to-location-orange-btn"
                  title={(!photo || !isValidOwnerPhoto(photo)) ? "Upload profile photo first to continue" : "Continue to Location"}
                  style={{
                    opacity: (!photo || !isValidOwnerPhoto(photo)) ? 0.6 : 1,
                    cursor: (!photo || !isValidOwnerPhoto(photo)) ? 'not-allowed' : 'pointer',
                  }}
                >
                  <span>Continue to Location</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ) : (
            <form ref={ownerFormRef} onSubmit={handleSubmit} className="onboarding-form owner-combined-form">
              {/* 1. ENLARGED PROFILE PICTURE HERO (With Edit Badges & Actions) */}
              <div className="owner-unified-avatar-hero">
                <div
                  className="owner-center-avatar-box"
                  tabIndex={0}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                  }}
                >
                  <div
                    className={`owner-center-avatar-ring ${!photoPolicy.allowed ? 'photo-upload-locked' : ''}`}
                    onClick={() => {
                      if (photoPolicy.allowed && !isUploadingPhoto) fileInputRef.current?.click();
                    }}
                    role="button"
                    tabIndex={0}
                    style={{ position: 'relative', flexShrink: 0, aspectRatio: '1 / 1' }}
                    title={photoPolicy.allowed ? 'Tap to change profile picture' : 'Photo change limit reached'}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={fullName || 'Owner Profile'}
                        className="owner-center-avatar-img"
                        style={{ filter: isUploadingPhoto ? 'brightness(0.6)' : undefined }}
                      />
                    ) : (
                      <div className="owner-center-avatar-placeholder">
                        <UserIcon size={64} />
                      </div>
                    )}
                    {isUploadingPhoto && (() => {
                      const remaining = Math.max(0, 5 - uploadElapsedSec);
                      const signalColor = remaining >= 4 ? '#22C55E' : remaining >= 2 ? '#F59E0B' : '#EF4444';
                      return (
                        <div style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'rgba(5, 5, 6, 0.78)',
                          borderRadius: '50%',
                          gap: '5px',
                          zIndex: 10,
                          backdropFilter: 'blur(2px)',
                        }}>
                          {remaining > 0 ? (
                            <span style={{
                              fontSize: '40px',
                              fontWeight: 900,
                              lineHeight: 1,
                              color: signalColor,
                              textShadow: `0 0 18px ${signalColor}, 0 0 32px ${signalColor}`,
                            }}>
                              {remaining}
                            </span>
                          ) : (
                            <Loader2 size={28} className="animate-spin" style={{ color: '#FF7900' }} />
                          )}
                          <span style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#d1d5db',
                          }}>
                            Uploading…
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  <div
                    className="owner-avatar-actions-group"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '10px',
                      width: '100%',
                      maxWidth: '300px',
                      margin: '16px auto 0',
                      opacity: 1,
                      pointerEvents: 'auto',
                    }}
                  >
                    <button
                      type="button"
                      className="owner-glow-btn"
                      onClick={() => {
                        if (isUploadingPhoto) return;
                        fileInputRef.current?.click();
                      }}
                      disabled={isUploadingPhoto}
                      title="Upload from Gallery"
                      aria-label="Upload from Gallery"
                    >
                      <Upload size={14} style={{ color: '#FF7900', flexShrink: 0 }} />
                      <span>Upload</span>
                    </button>
                    <button
                      type="button"
                      className="owner-glow-btn"
                      onClick={() => {
                        if (isUploadingPhoto) return;
                        setIsCameraOpen(true);
                      }}
                      disabled={isUploadingPhoto}
                      title="Take Photo with Camera"
                      aria-label="Take Photo with Camera"
                    >
                      {isUploadingPhoto ? (
                        <Loader2 size={14} className="animate-spin" style={{ color: '#FF7900', flexShrink: 0 }} />
                      ) : (
                        <Camera size={14} style={{ color: '#FF7900', flexShrink: 0 }} />
                      )}
                      <span>Camera</span>
                    </button>
                    <button
                      type="button"
                      className="owner-glow-btn is-danger"
                      onClick={handleRemoveOwnerPhoto}
                      disabled={isUploadingPhoto || !photo}
                      title="Remove profile picture"
                      aria-label="Remove profile photo"
                    >
                      <Trash2 size={14} style={{ color: '#f87171', flexShrink: 0 }} />
                      <span>Remove</span>
                    </button>
                    <button
                      type="button"
                      className="owner-glow-btn is-neutral"
                      onClick={handleHardReset}
                      disabled={isUploadingPhoto}
                      title="Reset all profile fields"
                      aria-label="Reset fields"
                    >
                      <X size={14} style={{ color: '#d1d5db', flexShrink: 0 }} />
                      <span>Reset Fields</span>
                    </button>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  <input
                    type="file"
                    ref={cameraInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    capture="user"
                    style={{ display: 'none' }}
                  />
                </div>

                {photo && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginTop: '10px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#86efac',
                      backgroundColor: 'rgba(34, 197, 94, 0.12)',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      border: '1px solid rgba(34, 197, 94, 0.35)',
                    }}
                  >
                    <CheckCircle2 size={14} style={{ color: '#22c55e' }} />
                    <span>Profile Photo Uploaded</span>
                  </div>
                )}

                {photoError && (
                  <div
                    className="photo-error-message"
                    style={{
                      color: '#DC2626',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      marginTop: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                    }}
                  >
                    <AlertCircle size={14} />
                    <span>{photoError}</span>
                  </div>
                )}
              </div>

              {/* 2. FORM INPUTS (Compact inline rows: label left, input right) */}
              <div className="owner-combined-fields" style={{ gap: '14px', marginTop: '20px' }}>
                {/* Name input */}
                <div className="owner-modern-form-group" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr', alignItems: 'center', gap: '12px' }}>
                    <label className="owner-modern-label" htmlFor="owner-full-name" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>
                      <span>Name</span>
                    </label>
                    <div className="owner-modern-input-wrapper owner-glow-input-wrap" style={{ margin: 0 }}>
                      <div className="owner-input-icon-prefix">
                        <UserIcon size={18} />
                      </div>
                      <input
                        id="owner-full-name"
                        type="text"
                        required
                        className="owner-modern-input"
                        placeholder="e.g. Jaya Krishna"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* 10-Digit Indian Mobile Number */}
                <div className="owner-modern-form-group" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr', alignItems: 'center', gap: '12px' }}>
                    <label className="owner-modern-label" htmlFor="owner-phone" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>
                      <span>Mobile No</span>
                    </label>
                    <div className={`owner-modern-input-wrapper owner-glow-input-wrap ${phoneError ? 'input-error' : ''}`} style={{ margin: 0 }}>
                      <div className="owner-input-badge-prefix">
                        <span>+91</span>
                      </div>
                      <input
                        id="owner-phone"
                        type="tel"
                        required
                        className="owner-modern-input"
                        placeholder="98765 43210"
                        value={phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(val);
                          if (phoneError) setPhoneError(null);
                        }}
                      />
                    </div>
                  </div>

                  {phoneError ? (
                    <span className="form-hint input-error-text" style={{ color: 'var(--color-lost)', fontWeight: 600, fontSize: '0.82rem', marginTop: '0.35rem', paddingLeft: '108px', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <AlertCircle size={14} />
                      <span>{phoneError}</span>
                    </span>
                  ) : null}
                </div>
              </div>

              {/* 3. ACTIONS IN EDIT MODE */}
              <div className="owner-actions-bottom-row edit-mode-actions" ref={ownerActionsRef}>
                {hasProfileData && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="owner-cancel-edit-btn"
                  >
                    <X size={16} />
                    <span>Cancel</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isUploadingPhoto}
                  className="owner-save-btn"
                >
                  {isUploadingPhoto ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Uploading to Cloudinary...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Save Profile</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isTransitioning || isUploadingPhoto || !photo || !isValidOwnerPhoto(photo)}
                  title={(!photo || !isValidOwnerPhoto(photo)) ? "Upload profile photo first to continue" : "Continue to Location"}
                  onClick={async () => {
                    if (isTransitioning || isUploadingPhoto || !photo || !isValidOwnerPhoto(photo)) return;
                    const ok = await saveProfileInternal(false);
                    if (ok) {
                      handleContinueToLocation();
                    }
                  }}
                  className="btn btn-primary continue-to-location-orange-btn"
                  style={{
                    background: 'linear-gradient(135deg, #FF7900, #E65100)',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: (isTransitioning || isUploadingPhoto || !photo || !isValidOwnerPhoto(photo)) ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(255, 121, 0, 0.35)',
                    opacity: (isTransitioning || isUploadingPhoto || !photo || !isValidOwnerPhoto(photo)) ? 0.6 : 1,
                  }}
                >
                  <span>Continue to Location</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        title="Owner Profile Photo"
        captureButtonText="Capture Owner Photo"
        onCapture={async (photoData) => {
          setIsUploadingPhoto(true);
          showToast('Uploading captured owner photo to Cloudinary... Please wait.', 'info');
          try {
            const res = await fetch(photoData);
            const blob = await res.blob();
            if (blob.size > 5 * 1024 * 1024) {
              showToast('Image cannot be uploaded due to size problem: Captured photo exceeds 5MB limit.', 'error');
              setIsUploadingPhoto(false);
              return;
            }
            const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
            const compressed = await compressImage(file, 600, 600, 0.85);
            let currentAuthUser = auth?.currentUser;
            if (!currentAuthUser && auth && typeof (auth as any).authStateReady === 'function') {
              try {
                await Promise.race([
                  (auth as any).authStateReady(),
                  new Promise((r) => setTimeout(r, 2000)),
                ]);
                currentAuthUser = auth.currentUser;
              } catch {}
            }
            const activeUserId = currentAuthUser?.uid || user?.id;
            if (!activeUserId) throw new Error('AUTH_REQUIRED');
            const currentProfile = storageService.getOwnerProfileByUserId(activeUserId, user?.email);
            if (!compressed) throw new Error('COMPRESSION_FAILED');
            const oldPhoto = currentProfile?.photo || photo;
            const uploadedUrl = await storageBucketService.uploadProfileAvatar(activeUserId, compressed, oldPhoto);
            if (!uploadedUrl) {
              const errorDetail = storageBucketService.getLastError();
              showToast(errorDetail || 'Photo upload to Cloudinary failed. Please check connection and try again.', 'error');
              return;
            }
            setPhoto(uploadedUrl);
            setPhotoError(null);
            authService.updateCurrentUser({ avatar: uploadedUrl });
            const updated: OwnerProfileType = {
              ...(currentProfile || {}),
              id: activeUserId,
              userId: activeUserId,
              fullName: fullName.trim() || user?.name || '',
              phone: phone.trim() || user?.phone || '',
              email: user?.email || currentAuthUser?.email || '',
              photo: uploadedUrl,
              preferredContact,
              address: currentProfile?.address || '',
              state: currentProfile?.state || '',
              district: currentProfile?.district || '',
              city: currentProfile?.city || '',
              hasLocationConsent: currentProfile?.hasLocationConsent ?? true,
              updatedAt: new Date().toISOString(),
            };
            const saved = applyPhotoChangeTracking(updated, currentProfile);
            storageService.saveOwnerProfile(saved);
            await firebaseSyncService.syncOwnerProfile(saved, activeUserId).catch((e) => {
              console.warn('[Firebase Sync Owner Profile Notice]:', e);
            });
            setSavedSnapshot((prev) => ({ ...prev, photo: uploadedUrl }));
            if (currentProfile?.photo && currentProfile.photo !== uploadedUrl) {
              await storageBucketService.deleteMedia(currentProfile.photo).catch(() => false);
            }
            refreshProgress();
            showToast('✓ Owner photo saved to Cloudinary & synced to Firestore!', 'success');
          } catch (e: any) {
            console.error('[OwnerProfile] Camera capture error:', e);
            showToast(e?.message || 'Could not process the camera photo. Please try again.', 'error');
          } finally {
            setIsUploadingPhoto(false);
          }
        }}
      />

      {isTransitioning && (
        <VillageDogTransition
          direction="forward"
          fromStep="Owner Profile"
          toStep="Location"
          durationMs={1600}
          onComplete={handleTransitionComplete}
        />
      )}
    </div>
  );
};
