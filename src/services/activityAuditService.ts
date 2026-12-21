import type { ActivityActionType, ActivityLog, VerificationAudit, DailySmsQuotaState } from '../types';
import { db, isFirebaseConfigured } from './firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

const ACTIVITY_LOGS_KEY = 'findlostpuppy_activity_logs_v1';
const VERIFICATION_AUDITS_KEY = 'findlostpuppy_verification_audits_v1';
const DAILY_SMS_QUOTA_KEY = 'findlostpuppy_daily_sms_quota_v1';
const MAX_DAILY_SMS_LIMIT = 10;
const MAX_ATTEMPTS_PER_PHONE_DAILY = 2;

class ActivityAuditService {
  private getTodayKey(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Retrieves or initializes today's SMS quota tracking state
   */
  getDailySmsQuota(): DailySmsQuotaState {
    const today = this.getTodayKey();
    try {
      const raw = localStorage.getItem(DAILY_SMS_QUOTA_KEY);
      if (raw) {
        const parsed: DailySmsQuotaState = JSON.parse(raw);
        if (parsed.date === today) {
          return {
            date: today,
            usedCount: parsed.usedCount || 0,
            maxLimit: MAX_DAILY_SMS_LIMIT,
            remaining: Math.max(0, MAX_DAILY_SMS_LIMIT - (parsed.usedCount || 0)),
          };
        }
      }
    } catch (e) {
      console.warn('[ActivityAuditService] Error reading quota:', e);
    }

    const fresh: DailySmsQuotaState = {
      date: today,
      usedCount: 0,
      maxLimit: MAX_DAILY_SMS_LIMIT,
      remaining: MAX_DAILY_SMS_LIMIT,
    };
    this.saveDailySmsQuota(fresh);
    return fresh;
  }

  private saveDailySmsQuota(state: DailySmsQuotaState) {
    try {
      localStorage.setItem(DAILY_SMS_QUOTA_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent('findlostpuppy_sms_quota_updated', { detail: state }));
    } catch (e) {
      console.warn('[ActivityAuditService] Error saving quota:', e);
    }
  }

  /**
   * Determines if an OTP request is permitted under both daily pool and per-user limits
   */
  canRequestOtp(rawPhone: string): { allowed: boolean; reason?: string; attemptsLeft: number } {
    const cleanPhone = rawPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      return { allowed: false, reason: 'Please enter a valid 10-digit Indian phone number.', attemptsLeft: 0 };
    }

    // 1. Check global daily 10-SMS pool
    const quota = this.getDailySmsQuota();
    if (quota.usedCount >= MAX_DAILY_SMS_LIMIT) {
      return {
        allowed: false,
        reason: `Platform daily verification limit (${MAX_DAILY_SMS_LIMIT} SMS) reached for today. Please try again tomorrow.`,
        attemptsLeft: 0,
      };
    }

    // 2. Check per-phone attempts today
    const audits = this.getAllAudits();
    const today = this.getTodayKey();
    const existing = audits.find(
      (a) => a.phoneNumber.replace(/\D/g, '').slice(-10) === cleanPhone && a.lastAttemptAt.startsWith(today)
    );

    const attemptsUsed = existing ? existing.attemptsToday : 0;
    const attemptsLeft = Math.max(0, MAX_ATTEMPTS_PER_PHONE_DAILY - attemptsUsed);

    if (existing && existing.status === 'LOCKED_OUT') {
      return {
        allowed: false,
        reason: 'Maximum daily verification attempts reached for this phone number. Please try again tomorrow.',
        attemptsLeft: 0,
      };
    }

    if (attemptsUsed >= MAX_ATTEMPTS_PER_PHONE_DAILY) {
      return {
        allowed: false,
        reason: `Maximum ${MAX_ATTEMPTS_PER_PHONE_DAILY} verification attempts reached for this phone number today. Please try again tomorrow.`,
        attemptsLeft: 0,
      };
    }

    return { allowed: true, attemptsLeft };
  }

  /**
   * Records an OTP send attempt, updates quota and creates audit trail
   */
  recordOtpAttempt(
    rawPhone: string,
    isTestMode: boolean = false,
    user?: { id?: string; name?: string; email?: string }
  ): { allowed: boolean; attemptsLeft: number } {
    const cleanPhone = rawPhone.replace(/\D/g, '').slice(-10);
    const today = this.getTodayKey();
    const nowIso = new Date().toISOString();

    // Increment daily pool count if not test mode
    if (!isTestMode) {
      const quota = this.getDailySmsQuota();
      quota.usedCount = Math.min(MAX_DAILY_SMS_LIMIT, quota.usedCount + 1);
      quota.remaining = Math.max(0, MAX_DAILY_SMS_LIMIT - quota.usedCount);
      this.saveDailySmsQuota(quota);
    }

    const audits = this.getAllAudits();
    const existingIndex = audits.findIndex(
      (a) => a.phoneNumber.replace(/\D/g, '').slice(-10) === cleanPhone && a.lastAttemptAt.startsWith(today)
    );

    let attemptsToday = 1;
    let auditEntry: VerificationAudit;

    if (existingIndex >= 0) {
      const current = audits[existingIndex];
      attemptsToday = current.attemptsToday + 1;
      const isLocked = attemptsToday >= MAX_ATTEMPTS_PER_PHONE_DAILY;

      auditEntry = {
        ...current,
        attemptsToday,
        lastAttemptAt: nowIso,
        status: isLocked ? 'LOCKED_OUT' : current.status === 'VERIFIED' ? 'VERIFIED' : 'PENDING',
        isTestMode,
        userName: user?.name || current.userName,
        userEmail: user?.email || current.userEmail,
        userId: user?.id || current.userId,
        notes: isLocked ? 'Daily retry limit reached (2/2)' : `Attempt ${attemptsToday} of ${MAX_ATTEMPTS_PER_PHONE_DAILY}`,
      };
      audits[existingIndex] = auditEntry;
    } else {
      auditEntry = {
        id: `audit_${Date.now()}_${cleanPhone}`,
        phoneNumber: cleanPhone,
        userId: user?.id,
        userName: user?.name,
        userEmail: user?.email,
        status: 'PENDING',
        attemptsToday: 1,
        lastAttemptAt: nowIso,
        isTestMode,
        ipOrDevice: typeof navigator !== 'undefined' ? `${navigator.platform || 'Web'}` : 'Web Browser',
        notes: `Attempt 1 of ${MAX_ATTEMPTS_PER_PHONE_DAILY}`,
      };
      audits.unshift(auditEntry);
    }

    this.saveAudits(audits);

    // Log Activity
    this.logActivity(
      'OTP_REQUESTED',
      `OTP Requested for +91 ${cleanPhone}`,
      `Attempt ${attemptsToday}/${MAX_ATTEMPTS_PER_PHONE_DAILY} ${isTestMode ? '(Test Mode)' : '(SMS Gateway)'}`,
      { phone: cleanPhone, attemptsToday, isTestMode }
    );

    // Sync to Firestore in background
    this.syncAuditToFirestore(auditEntry);

    return {
      allowed: attemptsToday < MAX_ATTEMPTS_PER_PHONE_DAILY,
      attemptsLeft: Math.max(0, MAX_ATTEMPTS_PER_PHONE_DAILY - attemptsToday),
    };
  }

  /**
   * Records successful verification
   */
  recordOtpSuccess(rawPhone: string, user?: { id?: string; name?: string; email?: string }) {
    const cleanPhone = rawPhone.replace(/\D/g, '').slice(-10);
    const today = this.getTodayKey();
    const nowIso = new Date().toISOString();

    const audits = this.getAllAudits();
    const existingIndex = audits.findIndex(
      (a) => a.phoneNumber.replace(/\D/g, '').slice(-10) === cleanPhone && a.lastAttemptAt.startsWith(today)
    );

    if (existingIndex >= 0) {
      audits[existingIndex].status = 'VERIFIED';
      audits[existingIndex].verifiedAt = nowIso;
      audits[existingIndex].notes = 'Verified successfully via 6-digit OTP 🛡️';
      if (user?.name) audits[existingIndex].userName = user.name;
      if (user?.email) audits[existingIndex].userEmail = user.email;
      if (user?.id) audits[existingIndex].userId = user.id;
      this.saveAudits(audits);
      this.syncAuditToFirestore(audits[existingIndex]);
    }

    this.logActivity(
      'OTP_VERIFIED',
      `Mobile Verified: +91 ${cleanPhone} 🛡️`,
      `Pet owner phone number authenticated. Identity verified.`,
      { phone: cleanPhone, verifiedAt: nowIso }
    );
  }

  /**
   * Records failed verification or exhaustion
   */
  recordOtpFailure(rawPhone: string, reason?: string) {
    const cleanPhone = rawPhone.replace(/\D/g, '').slice(-10);
    const today = this.getTodayKey();

    const audits = this.getAllAudits();
    const existingIndex = audits.findIndex(
      (a) => a.phoneNumber.replace(/\D/g, '').slice(-10) === cleanPhone && a.lastAttemptAt.startsWith(today)
    );

    let isLockedOut = false;
    if (existingIndex >= 0) {
      const entry = audits[existingIndex];
      if (entry.attemptsToday >= MAX_ATTEMPTS_PER_PHONE_DAILY) {
        entry.status = 'LOCKED_OUT';
        entry.notes = 'Exceeded daily maximum attempts (Locked out until tomorrow)';
        isLockedOut = true;
      } else {
        entry.status = 'FAILED';
        entry.notes = reason || 'Invalid OTP entered';
      }
      this.saveAudits(audits);
      this.syncAuditToFirestore(entry);
    }

    this.logActivity(
      isLockedOut ? 'OTP_LOCKED_OUT' : 'OTP_FAILED',
      isLockedOut ? `Verification Locked Out: +91 ${cleanPhone}` : `OTP Failed: +91 ${cleanPhone}`,
      reason || (isLockedOut ? 'Max daily attempts exceeded. Must retry tomorrow.' : 'Incorrect code entered.'),
      { phone: cleanPhone, isLockedOut }
    );
  }

  /**
   * Logs a general user activity event
   */
  logActivity(
    action: ActivityActionType,
    title: string,
    details?: string,
    metadata?: Record<string, any>
  ): ActivityLog {
    const nowIso = new Date().toISOString();
    let currentSessionUser: any = null;

    try {
      const sessionRaw = localStorage.getItem('findlostpuppy_session_v1');
      if (sessionRaw) {
        currentSessionUser = JSON.parse(sessionRaw);
      }
    } catch {
      // Ignore
    }

    const logEntry: ActivityLog = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId: currentSessionUser?.id,
      userName: currentSessionUser?.name,
      userEmail: currentSessionUser?.email,
      userPhone: currentSessionUser?.phone,
      action,
      title,
      details,
      metadata,
      timestamp: nowIso,
    };

    const logs = this.getAllActivities();
    logs.unshift(logEntry);

    // Keep at most 500 recent activity items
    const trimmed = logs.slice(0, 500);
    try {
      localStorage.setItem(ACTIVITY_LOGS_KEY, JSON.stringify(trimmed));
      window.dispatchEvent(new CustomEvent('findlostpuppy_activity_logs_updated', { detail: logEntry }));
    } catch (e) {
      console.warn('[ActivityAuditService] Error saving activity logs:', e);
    }

    // Async sync to Firestore
    this.syncActivityToFirestore(logEntry);

    return logEntry;
  }

  getAllAudits(): VerificationAudit[] {
    try {
      const raw = localStorage.getItem(VERIFICATION_AUDITS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveAudits(audits: VerificationAudit[]) {
    try {
      localStorage.setItem(VERIFICATION_AUDITS_KEY, JSON.stringify(audits));
      window.dispatchEvent(new CustomEvent('findlostpuppy_verification_audits_updated', { detail: audits }));
    } catch (e) {
      console.warn('[ActivityAuditService] Error saving audits:', e);
    }
  }

  getAllActivities(): ActivityLog[] {
    try {
      const raw = localStorage.getItem(ACTIVITY_LOGS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private async syncAuditToFirestore(audit: VerificationAudit) {
    if (!isFirebaseConfigured() || !db) return;
    try {
      await setDoc(doc(db, 'verification_audits', audit.id), audit, { merge: true });
    } catch (err) {
      console.warn('[ActivityAuditService] Firestore audit sync notice:', err);
    }
  }

  private async syncActivityToFirestore(log: ActivityLog) {
    if (!isFirebaseConfigured() || !db) return;
    try {
      await setDoc(doc(db, 'activity_logs', log.id), log, { merge: true });
    } catch (err) {
      console.warn('[ActivityAuditService] Firestore activity sync notice:', err);
    }
  }
}

export const activityAuditService = new ActivityAuditService();
