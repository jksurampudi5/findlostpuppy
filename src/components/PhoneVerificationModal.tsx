import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  X,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Edit2,
} from 'lucide-react';
import { phoneAuthService } from '../services/phoneAuthService';
import { activityAuditService } from '../services/activityAuditService';

interface PhoneVerificationModalProps {
  isOpen: boolean;
  phoneNumber: string; // 10-digit Indian number without +91
  onSuccess: (verifiedPhone: string) => void;
  onClose: () => void;
  onChangePhoneNumber?: () => void;
}

export const PhoneVerificationModal: React.FC<PhoneVerificationModalProps> = ({
  isOpen,
  phoneNumber,
  onSuccess,
  onClose,
  onChangePhoneNumber,
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(30);
  const [isTestMode, setIsTestMode] = useState<boolean>(false);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(2);
  const [isLockedOut, setIsLockedOut] = useState<boolean>(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input on open and reset state
  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setErrorMessage(null);
      setIsSuccess(false);
      setResendCooldown(30);

      const isLocalhost =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      setIsTestMode(isLocalhost);

      const check = activityAuditService.canRequestOtp(phoneNumber);
      setAttemptsLeft(check.attemptsLeft);
      setIsLockedOut(!check.allowed);
      if (!check.allowed && check.reason) {
        setErrorMessage(check.reason);
      }

      window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    }
  }, [isOpen, phoneNumber]);

  // Resend cooldown timer
  useEffect(() => {
    if (!isOpen || resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, resendCooldown]);

  if (!isOpen) return null;

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const copy = [...digits];
      copy[index] = '';
      setDigits(copy);
      setErrorMessage(null);
      return;
    }

    // If pasted full 6 digits
    if (clean.length === 6) {
      const split = clean.split('');
      setDigits(split);
      setErrorMessage(null);
      inputRefs.current[5]?.focus();
      handleVerifyCode(clean);
      return;
    }

    // Single digit input
    const char = clean[clean.length - 1];
    const copy = [...digits];
    copy[index] = char;
    setDigits(copy);
    setErrorMessage(null);

    // Auto advance
    if (index < 5 && char) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto verify if all 6 filled
    if (index === 5 && char) {
      const fullCode = copy.join('');
      if (fullCode.length === 6) {
        handleVerifyCode(fullCode);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      const split = pasted.split('');
      setDigits(split);
      setErrorMessage(null);
      inputRefs.current[5]?.focus();
      handleVerifyCode(pasted);
    }
  };

  const handleVerifyCode = async (codeToVerify?: string) => {
    const code = codeToVerify || digits.join('');
    if (code.length !== 6) {
      setErrorMessage('Please enter all 6 digits of your OTP.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const result = await phoneAuthService.verifyOtp(code);
      if (result.success) {
        setIsSuccess(true);
        window.setTimeout(() => {
          onSuccess(result.phone || phoneNumber);
          onClose();
        }, 1200);
      } else {
        setErrorMessage(result.error || 'Invalid OTP code. Please check and try again.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setErrorMessage(null);

    try {
      const res = await phoneAuthService.sendOtp(phoneNumber);
      if (res.success) {
        setResendCooldown(30);
        setDigits(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        if (res.isTestMode) setIsTestMode(true);
      } else {
        setErrorMessage(res.error || 'Could not resend SMS. Please wait and try again.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to resend code.');
    } finally {
      setIsResending(false);
    }
  };

  const fullEntered = digits.every((d) => d.length === 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        padding: '16px',
      }}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        style={{
          width: '100%',
          maxWidth: '430px',
          background: 'var(--bg-card, #ffffff)',
          color: 'var(--text-main, #0f172a)',
          borderRadius: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(255,255,255,0.08)',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          padding: '28px 24px',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isVerifying}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            color: 'var(--text-muted, #64748b)',
          }}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: isSuccess ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.1)',
              color: isSuccess ? '#16a34a' : 'var(--color-primary, #ef4444)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '14px',
              transition: 'all 0.3s ease',
            }}
          >
            {isSuccess ? <CheckCircle2 size={32} /> : <ShieldCheck size={32} />}
          </div>

          <h3
            style={{
              fontSize: '1.35rem',
              fontWeight: 800,
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em',
            }}
          >
            {isSuccess ? 'Phone Verified!' : 'Verify Mobile Number'}
          </h3>

          <p
            style={{
              fontSize: '0.88rem',
              color: 'var(--text-muted, #64748b)',
              margin: 0,
              lineHeight: 1.45,
            }}
          >
            Enter the 6-digit verification code sent via SMS to{' '}
            <strong style={{ color: 'var(--text-main, #0f172a)' }}>+91 {phoneNumber}</strong>
          </p>

          {onChangePhoneNumber && !isSuccess && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onChangePhoneNumber();
              }}
              style={{
                marginTop: '6px',
                background: 'none',
                border: 'none',
                color: 'var(--color-primary, #ef4444)',
                fontSize: '0.8rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <Edit2 size={12} />
              <span>Change phone number</span>
            </button>
          )}

          {isTestMode && !isSuccess && (
            <div
              style={{
                marginTop: '10px',
                padding: '4px 10px',
                borderRadius: '999px',
                backgroundColor: 'rgba(234, 179, 8, 0.15)',
                color: '#b45309',
                fontSize: '0.76rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <span>🧪 Dev Testing Mode: Enter <strong>123456</strong></span>
            </div>
          )}
        </div>

        {/* 6-Digit OTP Input Grid */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '18px',
          }}
          onPaste={handlePaste}
        >
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              disabled={isVerifying || isSuccess}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              style={{
                width: '46px',
                height: '54px',
                fontSize: '1.4rem',
                fontWeight: 800,
                textAlign: 'center',
                borderRadius: '12px',
                border: digit
                  ? '2px solid var(--color-primary, #ef4444)'
                  : '2px solid var(--border-color, #e2e8f0)',
                backgroundColor: 'var(--bg-input, #f8fafc)',
                color: 'var(--text-main, #0f172a)',
                outline: 'none',
                transition: 'all 0.15s ease',
                boxShadow: digit ? '0 0 0 3px rgba(239, 68, 68, 0.15)' : 'none',
              }}
            />
          ))}
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              color: '#ef4444',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginBottom: '16px',
              textAlign: 'center',
            }}
          >
            <AlertCircle size={15} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action Button */}
        <button
          type="button"
          onClick={() => handleVerifyCode()}
          disabled={!fullEntered || isVerifying || isSuccess}
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '14px',
            backgroundColor: isSuccess ? '#16a34a' : 'var(--color-primary, #ef4444)',
            color: '#ffffff',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.96rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: !fullEntered || isVerifying || isSuccess ? 'not-allowed' : 'pointer',
            opacity: !fullEntered && !isSuccess ? 0.6 : 1,
            transition: 'all 0.2s ease',
            boxShadow: isSuccess
              ? '0 8px 16px -4px rgba(34, 197, 94, 0.4)'
              : '0 8px 16px -4px rgba(239, 68, 68, 0.35)',
          }}
        >
          {isVerifying ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Verifying Code...</span>
            </>
          ) : isSuccess ? (
            <>
              <CheckCircle2 size={18} />
              <span>Verified Successfully!</span>
            </>
          ) : (
            <>
              <span>Verify & Proceed</span>
              <ArrowRight size={17} />
            </>
          )}
        </button>

        {/* Resend OTP Row */}
        {!isSuccess && (
          <div
            style={{
              marginTop: '18px',
              textAlign: 'center',
              fontSize: '0.84rem',
              color: 'var(--text-muted, #64748b)',
            }}
          >
            {isLockedOut ? (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#dc2626',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <AlertCircle size={15} />
                <span>Daily attempt limit (2/2) reached. Please retry tomorrow.</span>
              </div>
            ) : resendCooldown > 0 ? (
              <div>
                <span>
                  Resend OTP in{' '}
                  <strong style={{ color: 'var(--text-main, #0f172a)' }}>
                    00:{resendCooldown < 10 ? `0${resendCooldown}` : resendCooldown}
                  </strong>
                </span>
                <span style={{ display: 'block', fontSize: '0.74rem', marginTop: '4px', opacity: 0.8 }}>
                  ({attemptsLeft} attempt remaining today)
                </span>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={isResending || isLockedOut}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary, #ef4444)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '0.84rem',
                  }}
                >
                  {isResending ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Sending SMS...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={13} />
                      <span>Resend OTP Code</span>
                    </>
                  )}
                </button>
                <span style={{ display: 'block', fontSize: '0.74rem', marginTop: '4px', color: 'var(--text-muted)' }}>
                  ({attemptsLeft} attempt remaining today)
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
