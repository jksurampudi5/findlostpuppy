import {
  onAuthStateChanged,
  GoogleAuthProvider,
  browserLocalPersistence,
  signInWithPopup,
  signInWithCredential,
  setPersistence,
  signOut,
  updateProfile,
  type User as FirebaseAuthUser,
  type Unsubscribe,
} from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import type { User } from '../types';
import { auth, isFirebaseConfigured } from './firebaseConfig';
import { firebaseSyncService } from './firebaseSyncService';
import { validateIndianPhoneNumber } from '../utils/phoneValidator';
import { evaluateUserIndianResidency, isKnownTestBotAccount } from '../utils/indianRegionValidator';
import { activityAuditService } from './activityAuditService';

const OBSOLETE_SESSION_KEY = 'findlostpuppy_session_v1';
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function resolveReviewerClaim(fbUser: FirebaseAuthUser): Promise<boolean> {
  try {
    const tokenResult = await fbUser.getIdTokenResult();
    return Boolean(
      tokenResult?.claims?.reviewer === true ||
      tokenResult?.claims?.role === 'reviewer'
    );
  } catch {
    return false;
  }
}

export function checkIndianCompliance(
  fbUser: FirebaseAuthUser,
  isReviewer = false
): { compliant: boolean; reason?: string } {
  const email = (fbUser.email || '').toLowerCase().trim();
  if (email === 'jksurampudi5@gmail.com') return { compliant: true };
  if (isReviewer) return { compliant: true };

  // Check blacklists (deleted or blocked users)
  if (typeof localStorage !== 'undefined') {
    try {
      const rawDeleted = localStorage.getItem('findlostpuppy_deleted_users_v1');
      const rawDeletedEmails = localStorage.getItem('findlostpuppy_deleted_user_emails_v1');
      const rawBlocked = localStorage.getItem('findlostpuppy_blocked_users_v1');
      const deletedIds: string[] = rawDeleted ? JSON.parse(rawDeleted) : [];
      const deletedEmails: string[] = rawDeletedEmails ? JSON.parse(rawDeletedEmails) : [];
      const blockedUsers: any[] = rawBlocked ? JSON.parse(rawBlocked) : [];

      if (deletedIds.includes(fbUser.uid) || (email && deletedEmails.includes(email))) {
        return {
          compliant: false,
          reason: 'This account has been restricted or deleted under the India-only policy.',
        };
      }
      if (blockedUsers.some((b) => b.id === fbUser.uid || (email && b.email?.toLowerCase() === email))) {
        return {
          compliant: false,
          reason: 'This account has been blocked.',
        };
      }
    } catch {}
  }

  // Check automated bot accounts
  if (isKnownTestBotAccount(fbUser.email, fbUser.displayName)) {
    return {
      compliant: false,
      reason: 'Automated non-Indian test account detected. FindLostPuppy is exclusively for Indian pet owners.',
    };
  }

  if (fbUser.phoneNumber) {
    const check = validateIndianPhoneNumber(fbUser.phoneNumber);
    if (!check.isValid) {
      return {
        compliant: false,
        reason: 'FindLostPuppy is exclusively for pet owners in India. Phone number must be a valid Indian (+91) number.',
      };
    }
  }

  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('findlostpuppy_owner_profiles_v1');
      if (raw) {
        const list = JSON.parse(raw);
        const match = list.find(
          (p: any) =>
            p.userId === fbUser.uid ||
            (email && p.email?.toLowerCase() === email)
        );
        if (match) {
          const evalResult = evaluateUserIndianResidency({
            id: match.userId || match.id,
            email: match.email,
            name: match.fullName,
            phone: match.phone,
            location: match.approximateArea || match.district || match.city,
            state: match.state,
            district: match.district,
            city: match.city,
            approximateArea: match.approximateArea,
            latitude: match.latitude,
            longitude: match.longitude,
          });
          if (evalResult.isNonIndian && evalResult.category !== 'unverified') {
            return {
              compliant: false,
              reason: `Non-Indian jurisdiction detected (${evalResult.reason}). FindLostPuppy is exclusively for residents in India.`,
            };
          }
        }
      }
    } catch {}
  }

  return { compliant: true };
}

function getGoogleAuthErrorMessage(err: any): string {
  const code = String(err?.code || '');
  if (code.includes('operation-not-allowed')) {
    return 'Google Sign-In is not enabled in Firebase yet. Enable the Google provider in Firebase Authentication, then try again.';
  }
  if (code.includes('unauthorized-domain')) {
    return 'This app URL is not allowed in Firebase Authentication. Add localhost and the app domain under Authorized domains.';
  }
  if (code.includes('popup-closed-by-user')) {
    return 'Google Sign-In was closed before it finished. Please try again.';
  }
  return err?.message || 'Could not sign in with Google.';
}

export const ADMIN_EMAILS = ['jksurampudi5@gmail.com'];

export function isEmailAdmin(email?: string): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function mapFirebaseUser(
  fbUser: FirebaseAuthUser,
  fallbackProfile?: Partial<User>,
  options?: { isReviewer?: boolean }
): User {
  const email = (fbUser.email || fallbackProfile?.email || '').toLowerCase().trim();
  const derivedName =
    fbUser.displayName ||
    fallbackProfile?.name ||
    (email.includes('@') ? email.split('@')[0].replace(/[^a-zA-Z]/g, ' ') : 'Pet Parent');
  const formattedName = derivedName
    ? derivedName.charAt(0).toUpperCase() + derivedName.slice(1)
    : 'Pet Parent';

  // Only assign avatar if it is a verified Cloudinary-hosted image.
  // External Google avatars or unverified links are excluded so users upload directly to Cloudinary.
  const candidateAvatar = fallbackProfile?.avatar || '';
  const isCloudinaryAvatar = candidateAvatar.includes('cloudinary.com') || candidateAvatar.includes('res.cloudinary.com');
  const verifiedAvatar = isCloudinaryAvatar ? candidateAvatar : undefined;

  const isAdmin = isEmailAdmin(email);
  const isReviewer = Boolean(options?.isReviewer && !isAdmin);

  return {
    id: fbUser.uid,
    email,
    name: formattedName,
    phone: fbUser.phoneNumber || fallbackProfile?.phone,
    phoneVerified: Boolean(fbUser.phoneNumber || fallbackProfile?.phoneVerified),
    avatar: verifiedAvatar,
    isAdmin,
    isReviewer,
    createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
    lastLoginAt: fbUser.metadata.lastSignInTime || new Date().toISOString(),
  };
}

class AuthService {
  private currentUser: User | null = null;
  private verifiedReviewerUid: string | null = null;

  constructor() {
    this.cleanObsoleteSessionStorage();
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem('findlostpuppy_active_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          // Never trust localStorage to grant reviewer privileges; require live Firebase custom claim.
          this.currentUser = parsed ? { ...parsed, isReviewer: false } : null;
        }
      } catch { }
    }
  }

  mapFirebaseUser(
    fbUser: FirebaseAuthUser,
    fallbackProfile?: Partial<User>,
    options?: { isReviewer?: boolean }
  ): User {
    return mapFirebaseUser(fbUser, fallbackProfile, options);
  }

  private cleanObsoleteSessionStorage() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(OBSOLETE_SESSION_KEY);
      } catch (e) {
        console.warn('[AuthService] Storage cleanup notice:', e);
      }
    }
  }

  getCurrentUser(): User | null {
    if (!this.currentUser && typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem('findlostpuppy_active_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          this.currentUser = parsed ? { ...parsed, isReviewer: false } : null;
        }
      } catch { }
    }
    return this.currentUser;
  }

  setCurrentUser(user: User | null) {
    this.currentUser = user;
    if (typeof localStorage !== 'undefined') {
      try {
        if (user) {
          // Strip isReviewer from persisted localStorage so client storage cannot grant reviewer bypass.
          const { isReviewer: _omitReviewer, ...persistable } = user;
          localStorage.setItem('findlostpuppy_active_user', JSON.stringify(persistable));
        } else {
          localStorage.removeItem('findlostpuppy_active_user');
        }
      } catch { }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('findlostpuppy_session_updated', { detail: user }));
    }
  }

  isAdmin(): boolean {
    return !!(this.currentUser?.isAdmin || isEmailAdmin(this.currentUser?.email));
  }

  isReviewer(): boolean {
    return Boolean(
      this.currentUser &&
      this.verifiedReviewerUid === this.currentUser.id &&
      !this.isAdmin()
    );
  }

  isAuthenticated(): boolean {
    return !!this.currentUser;
  }

  onAuthStateChanged(callback: (user: User | null) => void): Unsubscribe | null {
    if (!auth || !isFirebaseConfigured()) return null;
    return onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const isReviewer = await resolveReviewerClaim(fbUser);
        const isAdmin = isEmailAdmin(fbUser.email || undefined);
        this.verifiedReviewerUid = isReviewer && !isAdmin ? fbUser.uid : null;

        const compliance = checkIndianCompliance(fbUser, isReviewer && !isAdmin);
        if (!compliance.compliant) {
          console.warn('[AuthService] Non-Indian user detected on auth state:', compliance.reason);
          this.verifiedReviewerUid = null;
          if (auth) signOut(auth).catch(() => {});
          this.setCurrentUser(null);
          callback(null);
          return;
        }

        const mapped = mapFirebaseUser(fbUser, undefined, { isReviewer: isReviewer && !isAdmin });
        this.setCurrentUser(mapped);
        callback(mapped);
        firebaseSyncService.syncUserProfile(mapped).catch((e) =>
          console.warn('[Firebase Sync User Notice]:', e)
        );
      } else {
        this.verifiedReviewerUid = null;
        const cached = this.getCurrentUser();
        callback(cached);
      }
    });
  }

  async completeGoogleRedirectSignIn(): Promise<{ success: boolean; user?: User; error?: string }> {
    return { success: false };
  }

  async getSession(): Promise<{ session: null; user: User | null }> {
    return { session: null, user: this.getCurrentUser() };
  }

  async signInWithGoogle(): Promise<{ success: boolean; user?: User; error?: string; redirected?: boolean }> {
    if (!auth || !isFirebaseConfigured()) {
      return { success: false, error: 'Firebase authentication is not configured. Add Firebase web config values first.' };
    }

    try {
      await setPersistence(auth, browserLocalPersistence);
      if (Capacitor.isNativePlatform()) {
        // Use the legacy Google Sign-In path on Android while we work around the
        // Credential Manager re-authentication failure ([16] Account reauth failed).
        const nativeResult = await FirebaseAuthentication.signInWithGoogle({
          useCredentialManager: false,
        });
        const idToken = nativeResult.credential?.idToken;
        if (!idToken) {
          return { success: false, error: 'Google Sign-In did not return an ID token.' };
        }
        const result = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
        const isReviewer = await resolveReviewerClaim(result.user);
        const isAdmin = isEmailAdmin(result.user?.email || undefined);
        if (!isReviewer && result.user?.email && !result.user.email.toLowerCase().endsWith('@gmail.com')) {
          await auth.signOut();
          return { success: false, error: 'Only @gmail.com accounts are allowed for security purposes.' };
        }

        const compliance = checkIndianCompliance(result.user, isReviewer && !isAdmin);
        if (!compliance.compliant) {
          this.verifiedReviewerUid = null;
          await auth.signOut();
          return { success: false, error: compliance.reason || 'Account not compliant with Indian territorial policy (DPDPA 2023).' };
        }

        this.verifiedReviewerUid = isReviewer && !isAdmin ? result.user.uid : null;
        const mapped = mapFirebaseUser(result.user, undefined, { isReviewer: isReviewer && !isAdmin });
        this.setCurrentUser(mapped);
        await firebaseSyncService.syncUserProfile(mapped).catch(() => { });
        activityAuditService.logActivity('AUTH_LOGIN', `User signed in: ${mapped.name}`, `Email: ${mapped.email}`, { userId: mapped.id });
        return { success: true, user: mapped };
      }

      const result = await signInWithPopup(auth, googleProvider);
      const isReviewer = await resolveReviewerClaim(result.user);
      const isAdmin = isEmailAdmin(result.user?.email || undefined);
      if (!isReviewer && result.user?.email && !result.user.email.toLowerCase().endsWith('@gmail.com')) {
        await auth.signOut();
        return { success: false, error: 'Only @gmail.com accounts are allowed for security purposes.' };
      }

      const compliance = checkIndianCompliance(result.user, isReviewer && !isAdmin);
      if (!compliance.compliant) {
        this.verifiedReviewerUid = null;
        await auth.signOut();
        return { success: false, error: compliance.reason || 'Account not compliant with Indian territorial policy (DPDPA 2023).' };
      }

      this.verifiedReviewerUid = isReviewer && !isAdmin ? result.user.uid : null;
      const mapped = mapFirebaseUser(result.user, undefined, { isReviewer: isReviewer && !isAdmin });
      this.setCurrentUser(mapped);
      await firebaseSyncService.syncUserProfile(mapped).catch(() => { });
      activityAuditService.logActivity('AUTH_LOGIN', `User signed in: ${mapped.name}`, `Email: ${mapped.email}`, { userId: mapped.id });
      return { success: true, user: mapped };
    } catch (err: any) {
      const code = String(err?.code || '');
      if (
        code.includes('popup-blocked') ||
        code.includes('popup-closed-by-user') ||
        code.includes('operation-not-supported-in-this-environment') ||
        code.includes('cancelled-popup-request')
      ) {
        return {
          success: false,
          error:
            'Google Sign-In popup was blocked or closed. Allow popups for this site and try again.',
        };
      }
      return { success: false, error: getGoogleAuthErrorMessage(err) };
    }
  }

  async updateCurrentUser(partial: Partial<User>): Promise<User | null> {
    if (!this.currentUser) return null;
    const updated: User = { ...this.currentUser, ...partial };
    this.setCurrentUser(updated);

    if (auth?.currentUser) {
      try {
        await updateProfile(auth.currentUser, {
          displayName: updated.name,
          photoURL: updated.avatar || null,
        });
      } catch (e) {
        console.warn('[AuthService] Firebase updateProfile notice:', e);
      }
    }

    firebaseSyncService.syncUserProfile(updated).catch((e) =>
      console.warn('[Firebase Sync Profile Notice]:', e)
    );
    return updated;
  }

  async logout(): Promise<void> {
    if (auth && isFirebaseConfigured()) {
      try {
        await signOut(auth);
      } catch (e) {
        console.warn('[AuthService] Firebase signOut notice:', e);
      }
    }
    if (this.currentUser) {
      activityAuditService.logActivity('AUTH_LOGOUT', `User signed out: ${this.currentUser.name}`, `Email: ${this.currentUser.email}`);
    }
    this.verifiedReviewerUid = null;
    this.setCurrentUser(null);
    this.cleanObsoleteSessionStorage();
  }
}

export const authService = new AuthService();
