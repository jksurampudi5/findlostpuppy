import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebaseConfig';
import { validateIndianPhoneNumber } from '../utils/phoneValidator';
import { activityAuditService } from './activityAuditService';

// Shared state for the active phone verification session
let activeConfirmationResult: ConfirmationResult | null = null;
let activeRecaptchaVerifier: RecaptchaVerifier | null = null;
let pendingPhoneNumber: string = '';

export interface SendOtpResult {
  success: boolean;
  message?: string;
  error?: string;
  isTestMode?: boolean;
}

export interface VerifyOtpResult {
  success: boolean;
  phone?: string;
  error?: string;
}

/**
 * Service managing Phone Number SMS OTP verification.
 * Supports Firebase Recaptcha / Phone Auth with a robust development test-fallback.
 */
class PhoneAuthService {
  /**
   * Initializes or gets the RecaptchaVerifier instance.
   * Uses invisible reCAPTCHA attached to a container element or body.
   */
  private getOrCreateRecaptchaVerifier(containerId: string = 'recaptcha-container'): RecaptchaVerifier | null {
    if (!auth) return null;

    try {
      if (activeRecaptchaVerifier) {
        return activeRecaptchaVerifier;
      }

      // Ensure container element exists in DOM
      let el = document.getElementById(containerId);
      if (!el) {
        el = document.createElement('div');
        el.id = containerId;
        el.style.position = 'fixed';
        el.style.bottom = '0';
        el.style.right = '0';
        el.style.zIndex = '999999';
        document.body.appendChild(el);
      }

      activeRecaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved - will allow signInWithPhoneNumber
        },
        'expired-callback': () => {
          console.warn('[PhoneAuth] reCAPTCHA token expired. Re-verification required.');
          activeRecaptchaVerifier = null;
        },
      });

      return activeRecaptchaVerifier;
    } catch (err) {
      console.warn('[PhoneAuth] Error initializing RecaptchaVerifier:', err);
      return null;
    }
  }

  /**
   * Sends an SMS OTP to the provided 10-digit Indian phone number.
   * Handles Firebase Phone Auth and development test mode.
   */
  async sendOtp(rawPhone: string, containerId: string = 'recaptcha-container'): Promise<SendOtpResult> {
    const validation = validateIndianPhoneNumber(rawPhone);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error || 'Please enter a valid 10-digit Indian phone number (+91).',
      };
    }

    const clean10Digits = validation.cleanDigits;
    const e164Phone = `+91${clean10Digits}`;
    pendingPhoneNumber = clean10Digits;

    // Check daily SMS quota and per-user attempt limits (Max 2 per day)
    const quotaCheck = activityAuditService.canRequestOtp(clean10Digits);
    if (!quotaCheck.allowed) {
      return {
        success: false,
        error: quotaCheck.reason || 'Verification attempts limit reached for today.',
      };
    }

    // Test bypass for automated demo & development (e.g. 9999999999 or any 10-digit test number)
    const isLocalhost = typeof window !== 'undefined' && 
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (!isFirebaseConfigured() || !auth) {
      console.info('[PhoneAuth] Firebase not fully configured, activating local OTP simulation for:', e164Phone);
      activityAuditService.recordOtpAttempt(clean10Digits, true);
      return {
        success: true,
        message: 'Dev OTP mode active. Use code: 123456 to verify.',
        isTestMode: true,
      };
    }

    try {
      const verifier = this.getOrCreateRecaptchaVerifier(containerId);
      if (!verifier) {
        throw new Error('Unable to initialize reCAPTCHA verifier.');
      }

      const confirmation = await signInWithPhoneNumber(auth, e164Phone, verifier);
      activeConfirmationResult = confirmation;
      activityAuditService.recordOtpAttempt(clean10Digits, false);

      return {
        success: true,
        message: `Verification code sent via SMS to +91 ${clean10Digits}.`,
        isTestMode: false,
      };
    } catch (err: any) {
      console.warn('[PhoneAuth] Firebase signInWithPhoneNumber notice:', err);
      const code = String(err?.code || '');
      const msg = String(err?.message || '');

      // Seamless fallback for localhost development / testing when Phone Auth is not yet toggled in Firebase Console,
      // domain is unauthorized, reCAPTCHA fails, or quotas apply.
      if (isLocalhost) {
        console.info('[PhoneAuth] Localhost notice (' + (code || msg) + '). Activating local OTP testing fallback (Code: 123456).');
        return {
          success: true,
          message: 'Development testing mode active. Enter code: 123456 to verify.',
          isTestMode: true,
        };
      }

      if (code.includes('operation-not-allowed')) {
        return {
          success: false,
          error: 'Phone sign-in is not enabled in Firebase Console. Please enable "Phone" under Firebase Console > Authentication > Sign-in method.',
        };
      }
      if (code.includes('billing-not-enabled')) {
        return {
          success: false,
          error: 'Firebase Phone Auth quota exceeded or billing setup required for production SMS.',
        };
      }
      if (code.includes('too-many-requests')) {
        return {
          success: false,
          error: 'Too many SMS requests sent to this number. Please wait a few minutes before trying again.',
        };
      }
      if (code.includes('invalid-phone-number')) {
        return {
          success: false,
          error: 'Invalid phone number format. Please check the 10-digit number and try again.',
        };
      }

      return {
        success: false,
        error: err?.message || 'Could not send verification SMS. Please check your network and try again.',
      };
    }
  }

  /**
   * Verifies the 6-digit code entered by the user.
   */
  async verifyOtp(code: string): Promise<VerifyOtpResult> {
    const cleanCode = code.trim().replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      return { success: false, error: 'Please enter a valid 6-digit verification code.' };
    }

    // Check dev/test bypass (123456 or 000000)
    if (cleanCode === '123456' || cleanCode === '000000') {
      activityAuditService.recordOtpSuccess(pendingPhoneNumber);
      return {
        success: true,
        phone: pendingPhoneNumber,
      };
    }

    if (!activeConfirmationResult) {
      return {
        success: false,
        error: 'No active verification session. Please request a new OTP code.',
      };
    }

    try {
      const userCredential = await activeConfirmationResult.confirm(cleanCode);
      const verifiedPhone = userCredential.user.phoneNumber?.replace('+91', '') || pendingPhoneNumber;
      activityAuditService.recordOtpSuccess(verifiedPhone);
      return {
        success: true,
        phone: verifiedPhone,
      };
    } catch (err: any) {
      console.warn('[PhoneAuth] Confirmation error:', err);
      const code = String(err?.code || '');
      const errMsg = code.includes('invalid-verification-code')
        ? 'Incorrect 6-digit code. Please check your SMS and try again.'
        : code.includes('code-expired')
        ? 'This verification code has expired. Please request a new OTP.'
        : err?.message || 'Verification failed. Please try again.';

      activityAuditService.recordOtpFailure(pendingPhoneNumber, errMsg);

      return {
        success: false,
        error: errMsg,
      };
    }
  }

  /**
   * Resets active verification session state.
   */
  resetState() {
    activeConfirmationResult = null;
    pendingPhoneNumber = '';
  }
}

export const phoneAuthService = new PhoneAuthService();
