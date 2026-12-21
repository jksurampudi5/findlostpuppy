import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Megaphone,
  MapPin,
  Compass,
  Loader2,
  ChevronDown,
  Dog,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { detectResilientLocation } from '../utils/geolocationHelper';
import type { DogProfile, OwnerProfile } from '../types';
import { clearCrashSafeDraft, readCrashSafeDraft, useCrashSafeDraft } from '../hooks/useCrashSafeDraft';

interface MissingPetReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (reportData: {
    dateLost: string;
    timeLost: string;
    lastKnownLocation: string;
  }) => void;
  initialData?: {
    dateLost?: string;
    timeLost?: string;
    lastKnownLocation?: string;
  };
  dog: DogProfile | null;
  ownerProfile: OwnerProfile | null;
  isEditing?: boolean;
}

const getNowParts = () => {
  const now = new Date();
  const h24 = now.getHours();
  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    today: now.toISOString().split('T')[0],
    year: String(now.getFullYear()),
    month: String(now.getMonth() + 1).padStart(2, '0'),
    day: String(now.getDate()).padStart(2, '0'),
    hour12: String(h12).padStart(2, '0'),
    minute: String(now.getMinutes()).padStart(2, '0'),
    ampm,
    hhmm24: `${String(h24).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
  };
};

const to24Hour = (hour12: string, minute: string, ampm: 'AM' | 'PM'): string => {
  let h = Number(hour12) % 12;
  if (ampm === 'PM') h += 12;
  return `${String(h).padStart(2, '0')}:${minute.padStart(2, '0')}`;
};

const parse24To12 = (hhmm?: string): { hour12: string; minute: string; ampm: 'AM' | 'PM' } | null => {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm.trim())) return null;
  const [hStr, mStr] = hhmm.trim().split(':');
  const h24 = Number(hStr);
  if (isNaN(h24) || h24 < 0 || h24 > 23) return null;
  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12: String(h12).padStart(2, '0'),
    minute: mStr.padStart(2, '0'),
    ampm,
  };
};

/** Collects a pet's last-seen date/time and 3-part location in a modal backed by a recoverable local draft. */
export const MissingPetReportModal: React.FC<MissingPetReportModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
  initialData,
  dog,
  ownerProfile,
  isEditing = false,
}) => {
  const { showToast } = useToast();
  const initNow = getNowParts();
  const todayDate = new Date();
  const currentYear = todayDate.getFullYear();

  const buildDateString = (year: string, month: string, day: string) => {
    if (!year || !month || !day) return '';
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const splitDateString = (value?: string) => {
    const [year, month, day] = (value || initNow.today).split('-');
    return {
      year: year || initNow.year,
      month: month || initNow.month,
      day: day || initNow.day,
    };
  };

  const initialDateParts = splitDateString(initialData?.dateLost || initNow.today);
  const initialTimeParts = parse24To12(initialData?.timeLost) || {
    hour12: initNow.hour12,
    minute: initNow.minute,
    ampm: initNow.ampm,
  };

  const [dateLost, setDateLost] = useState(initialData?.dateLost || initNow.today);
  const [lostYear, setLostYear] = useState(initialDateParts.year);
  const [lostMonth, setLostMonth] = useState(initialDateParts.month);
  const [lostDay, setLostDay] = useState(initialDateParts.day);

  const [lostHour, setLostHour] = useState(initialTimeParts.hour12);
  const [lostMinute, setLostMinute] = useState(initialTimeParts.minute);
  const [lostAmPm, setLostAmPm] = useState<'AM' | 'PM'>(initialTimeParts.ampm);

  const [locArea, setLocArea] = useState('');
  const [locDistrict, setLocDistrict] = useState('');
  const [locState, setLocState] = useState('');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const autoDetectAttemptedRef = useRef(false);
  const draftKey = `findlostpuppy_draft_missing_report_${dog?.id || 'new'}`;

  const timeLost = to24Hour(lostHour, lostMinute, lostAmPm);
  const combinedLocation = [locArea.trim(), locDistrict.trim(), locState.trim()]
    .filter(Boolean)
    .join(', ');

  const yearOptions = Array.from({ length: 6 }, (_, index) => String(currentYear - index));
  const maxMonthForSelectedYear = Number(lostYear) === currentYear ? todayDate.getMonth() + 1 : 12;
  const monthOptions = Array.from({ length: maxMonthForSelectedYear }, (_, index) => String(index + 1).padStart(2, '0'));
  const daysInSelectedMonth = new Date(Number(lostYear), Number(lostMonth), 0).getDate();
  const maxDayForSelectedMonth =
    Number(lostYear) === currentYear && Number(lostMonth) === todayDate.getMonth() + 1
      ? todayDate.getDate()
      : daysInSelectedMonth;
  const dayOptions = Array.from({ length: maxDayForSelectedMonth }, (_, index) => String(index + 1).padStart(2, '0'));

  const hourOptions = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));
  const minuteOptions = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));

  useCrashSafeDraft(
    draftKey,
    { dateLost, timeLost, locArea, locDistrict, locState },
    isOpen && !isEditing
  );

  // Sync date, current time, and location whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    const nowParts = getNowParts();
    const draft = !initialData && !isEditing
      ? readCrashSafeDraft<{
          dateLost?: string;
          timeLost?: string;
          locArea?: string;
          locDistrict?: string;
          locState?: string;
        }>(draftKey)
      : null;

    const nextDateLost = initialData?.dateLost || draft?.dateLost || nowParts.today;
    const nextDateParts = splitDateString(nextDateLost);
    setDateLost(nextDateLost);
    setLostYear(nextDateParts.year);
    setLostMonth(nextDateParts.month);
    setLostDay(nextDateParts.day);

    const parsedTime = parse24To12(initialData?.timeLost || draft?.timeLost);
    if (parsedTime) {
      setLostHour(parsedTime.hour12);
      setLostMinute(parsedTime.minute);
      setLostAmPm(parsedTime.ampm);
    } else {
      setLostHour(nowParts.hour12);
      setLostMinute(nowParts.minute);
      setLostAmPm(nowParts.ampm);
    }

    if (initialData?.lastKnownLocation) {
      const parts = initialData.lastKnownLocation.split(',').map((p) => p.trim()).filter(Boolean);
      setLocState(parts.length >= 1 ? parts[parts.length - 1] : '');
      setLocDistrict(parts.length >= 2 ? parts[parts.length - 2] : '');
      setLocArea(parts.length >= 3 ? parts.slice(0, -2).join(', ') : (parts[0] || ''));
    } else {
      setLocArea('');
      setLocDistrict('');
      setLocState('');
    }

    autoDetectAttemptedRef.current = false;
  }, [isOpen, initialData, isEditing, draftKey, ownerProfile]);

  useEffect(() => {
    const maxMonth = Number(lostYear) === currentYear ? todayDate.getMonth() + 1 : 12;
    if (Number(lostMonth) > maxMonth) {
      setLostMonth(String(maxMonth).padStart(2, '0'));
      return;
    }
    const maxDay =
      Number(lostYear) === currentYear && Number(lostMonth) === todayDate.getMonth() + 1
        ? todayDate.getDate()
        : new Date(Number(lostYear), Number(lostMonth), 0).getDate();
    if (Number(lostDay) > maxDay) {
      setLostDay(String(maxDay).padStart(2, '0'));
      return;
    }
    const nextDateLost = buildDateString(lostYear, lostMonth, lostDay);
    if (nextDateLost) setDateLost(nextDateLost);
  }, [lostYear, lostMonth, lostDay, currentYear]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const autoDetectGPS = async (options?: { silent?: boolean }) => {
    setIsDetectingLocation(true);
    try {
      const geo = await detectResilientLocation();
      const areaParts = [(geo as any).village, geo.city, geo.mandal]
        .filter(Boolean)
        .map((p) => String(p).trim())
        .filter((p, idx, arr) => p && arr.findIndex((x) => x.toLowerCase() === p.toLowerCase()) === idx);
      const pin = (geo as any).pincode ? String((geo as any).pincode).trim() : '';
      const areaText = areaParts.join(', ') + (pin ? ` - ${pin}` : '');

      if (areaText) setLocArea(areaText);
      if (geo.district) setLocDistrict(String(geo.district).trim());
      if (geo.state) setLocState(String(geo.state).trim());

      if (!areaText && !geo.district && !geo.state) {
        if (!options?.silent) showToast('Could not detect area details. Please fill the location fields.', 'warning');
      } else if (!options?.silent) {
        showToast('📍 Lost location detected!', 'success');
      }
    } catch (err: any) {
      if (!options?.silent) {
        const denied =
          err?.code === 'PERMISSION_DENIED' ||
          err?.name === 'NotAllowedError' ||
          /denied/i.test(err?.message || '');
        showToast(
          denied
            ? 'Location permission denied. Please enter the lost location below.'
            : 'Could not detect GPS location. Please enter the lost location below.',
          'warning'
        );
      }
    } finally {
      setIsDetectingLocation(false);
    }
  };



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nowParts = getNowParts();

    if (!dateLost) {
      showToast('Please select the date when your pet went lost.', 'warning');
      return;
    }

    if (dateLost > nowParts.today) {
      showToast('Lost date cannot be in the future.', 'warning');
      return;
    }

    if (dateLost === nowParts.today && timeLost > nowParts.hhmm24) {
      showToast('Lost time cannot be later than the current time.', 'warning');
      setLostHour(nowParts.hour12);
      setLostMinute(nowParts.minute);
      setLostAmPm(nowParts.ampm);
      return;
    }

    if (!combinedLocation) {
      showToast('Please fill in the lost location before broadcasting.', 'warning');
      return;
    }

    clearCrashSafeDraft(draftKey);
    onSubmitReport({
      dateLost,
      timeLost,
      lastKnownLocation: combinedLocation,
    });
  };

  if (!isOpen) return null;

  const dogName = dog?.name || 'Your Dog';
  const dogBreed = dog?.breed || 'Companion Pet';
  const dogPhoto = dog?.primaryPhoto || dog?.photos?.[0] || '';

  const modalContent = (
    <div
      className="modal-backdrop missing-report-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="missing-modal-title"
    >
      <div
        className="modal-card missing-report-modal-card card"
        style={{
          border: '1px solid rgba(249, 115, 22, 0.7)',
          boxShadow: '0 0 36px rgba(249, 115, 22, 0.45), inset 0 0 18px rgba(249, 115, 22, 0.08)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="missing-modal-header"
          style={{
            background: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%)',
            borderBottom: '1px solid rgba(248, 113, 113, 0.35)',
          }}
        >
          <div className="missing-modal-title-wrap">
            <div className="missing-icon-wrap" style={{ background: 'rgba(255, 255, 255, 0.14)' }}>
              <span className="missing-beacon-emoji">🚨</span>
            </div>
            <div className="missing-modal-title-texts">
              <span className="missing-modal-badge" style={{ color: '#fecaca' }}>URGENT SEARCH BROADCAST</span>
              <h2 id="missing-modal-title" className="missing-modal-title" style={{ color: '#ffffff' }}>
                {isEditing ? 'Update Lost Dog Alert' : 'Report Missing Pet Alert'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm close-modal-btn"
            style={{ color: '#ffffff' }}
            onClick={onClose}
            aria-label="Close missing pet report dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="missing-modal-form">
          <div className="missing-modal-body">
            {/* Read-only Pet Photo Reference (matching Pet Details placeholder) */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '78px',
                  height: '78px',
                  borderRadius: '9999px',
                  border: '2px solid #f97316',
                  boxShadow: '0 0 18px rgba(249, 115, 22, 0.35)',
                  background: '#111827',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {dogPhoto ? (
                  <img
                    src={dogPhoto}
                    alt={dogName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Dog size={34} style={{ color: '#f97316' }} />
                )}
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc', textAlign: 'center' }}>
                {dogName} <span style={{ color: '#94a3b8', fontWeight: 500 }}>({dogBreed})</span>
              </div>
            </div>

            {/* Field 1: Date When Lost */}
            <div className="form-group missing-form-group">
              <label className="form-label cute-label">
                <span>Date When Lost</span>
                <span className="required-star">*</span>
              </label>
              <div className="missing-date-selects" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
                <label className="missing-date-select-wrap">
                  <span>Year</span>
                  <select value={lostYear} onChange={(e) => setLostYear(e.target.value)} required>
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <label className="missing-date-select-wrap">
                  <span>Month</span>
                  <select value={lostMonth} onChange={(e) => setLostMonth(e.target.value)} required>
                    {monthOptions.map((month) => (
                      <option key={month} value={month}>{month}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <label className="missing-date-select-wrap">
                  <span>Date</span>
                  <select value={lostDay} onChange={(e) => setLostDay(e.target.value)} required>
                    {dayOptions.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
              </div>
            </div>

            {/* Field 2: Time When Lost (Hour / Minute / AM-PM) */}
            <div className="form-group missing-form-group">
              <label className="form-label cute-label">
                <span>Approximate Time</span>
                <span className="required-star">*</span>
              </label>
              <div className="missing-date-selects" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px" }}>
                <label className="missing-date-select-wrap">
                  <span>Hour</span>
                  <select value={lostHour} onChange={(e) => setLostHour(e.target.value)} required>
                    {hourOptions.map((hr) => (
                      <option key={hr} value={hr}>{hr}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <label className="missing-date-select-wrap">
                  <span>Min</span>
                  <select value={lostMinute} onChange={(e) => setLostMinute(e.target.value)} required>
                    {minuteOptions.map((mn) => (
                      <option key={mn} value={mn}>{mn}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <label className="missing-date-select-wrap">
                  <span>AM / PM</span>
                  <select
                    value={lostAmPm}
                    onChange={(e) => setLostAmPm(e.target.value as 'AM' | 'PM')}
                    required
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
              </div>
            </div>

            {/* Field 3: Lost Location (3 auto-filled input bars) */}
            <div className="form-group missing-form-group missing-location-group">
              <div className="location-field-label-row">
                <label className="form-label cute-label" style={{ marginBottom: 0 }}>
                  <span>Lost Location</span>
                  <span className="required-star">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => autoDetectGPS()}
                  disabled={isDetectingLocation}
                  className="btn btn-sm auto-detect-loc-btn"
                >
                  {isDetectingLocation ? (
                    <>
                      <Loader2 size={13} className="spin-animate" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Compass size={13} className="text-terracotta" />
                      <span>Auto-Detect Lost Location</span>
                    </>
                  )}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#9ca3af', marginBottom: '4px' }}>VILLAGE / MANDAL / AREA & PINCODE</span>
                  <div className="input-with-icon">
                    <MapPin size={15} className="input-icon text-terracotta" />
                    <input
                      type="text"
                      className="form-input cute-input"
                      style={{ padding: '7px 10px 7px 34px', fontSize: '0.82rem', minHeight: '36px' }}
                      placeholder="e.g. Palangi, Undrajavaram (Mandal)"
                      value={locArea}
                      onChange={(e) => setLocArea(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#9ca3af', marginBottom: '4px' }}>DISTRICT</span>
                  <div className="input-with-icon">
                    <MapPin size={15} className="input-icon text-terracotta" />
                    <input
                      type="text"
                      className="form-input cute-input"
                      style={{ padding: '7px 10px 7px 34px', fontSize: '0.82rem', minHeight: '36px' }}
                      placeholder="e.g. East Godavari"
                      value={locDistrict}
                      onChange={(e) => setLocDistrict(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', color: '#9ca3af', marginBottom: '4px' }}>STATE</span>
                  <div className="input-with-icon">
                    <MapPin size={15} className="input-icon text-terracotta" />
                    <input
                      type="text"
                      className="form-input cute-input"
                      style={{ padding: '7px 10px 7px 34px', fontSize: '0.82rem', minHeight: '36px' }}
                      placeholder="e.g. Andhra Pradesh"
                      value={locState}
                      onChange={(e) => setLocState(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="missing-modal-footer">
            <button
              type="button"
              className="btn btn-ghost btn-md"
              style={{ color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.22)' }}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg missing-modal-submit-btn"
            >
              <Megaphone size={18} />
              <span>{isEditing ? '✓ Update Lost Dog Alert' : '📢 Broadcast Missing Alert'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
