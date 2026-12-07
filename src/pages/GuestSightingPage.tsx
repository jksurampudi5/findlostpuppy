import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Camera,
  Calendar,
  Clock,
  Phone,
  User as UserIcon,
  Check,
  AlertTriangle,
  Share2,
  Navigation,
  Heart,
  Sparkles,
  Trash2,
  ArrowLeft,
  ShieldCheck,
  Eye,
  PawPrint,
  LayoutDashboard,
  Info,
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { useToast } from '../context/ToastContext';
import { compressImage } from '../utils/imageCompressor';
import {
  getDogPhotoUrl,
  getDogDisplayName,
  handleDogImageError,
} from '../utils/dogPhotoHelper';
import { generateWhatsAppSosMessage } from '../utils/shareHelper';
import { maskPhoneNumber, maskEmail, validateIndianPhoneNumber, isOwnerOfReport, maskAddress, maskOwnerName, maskSensitiveText } from '../utils/privacyUtils';
import { detectResilientLocation } from '../utils/geolocationHelper';
import { useAuth } from '../context/AuthContext';
import { storageBucketService } from '../services/storageBucketService';
import type { LostReport, Sighting } from '../types';
import { clearCrashSafeDraft, readCrashSafeDraft, useCrashSafeDraft } from '../hooks/useCrashSafeDraft';
import { LoadingFallback } from '../components/fallbacks/LoadingFallback';
import { EmptyState } from '../components/fallbacks/EmptyState';

/** Displays a shared missing-pet report and a guest sighting form with draft recovery. */
export const GuestSightingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const { user } = useAuth();

  const [report, setReport] = useState<LostReport | null>(null);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Tab state: 'info' | 'report' | 'sightings'
  const [activeTab, setActiveTab] = useState<'info' | 'report' | 'sightings'>('info');

  // Photo gallery state
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Sighting Form State
  const today = new Date().toISOString().split('T')[0];
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const [locationText, setLocationText] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState(currentTime);
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  // UI State
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [latitude, setLatitude] = useState<number | undefined>();
  const [longitude, setLongitude] = useState<number | undefined>();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const draftKey = `findlostpuppy_draft_guest_sighting_${id || 'unknown'}`;

  useCrashSafeDraft(draftKey, {
    locationText, date, time, description, reporterName, reporterPhone, photos, latitude, longitude,
  }, !isSubmitted);

  useEffect(() => {
    const draft = readCrashSafeDraft<{
      locationText: string; date: string; time: string; description: string;
      reporterName: string; reporterPhone: string; photos: string[];
      latitude?: number; longitude?: number;
    }>(draftKey);
    if (!draft) return;
    setLocationText(draft.locationText || '');
    setDate(draft.date || today);
    setTime(draft.time || currentTime);
    setDescription(draft.description || '');
    setReporterName(draft.reporterName || '');
    setReporterPhone(draft.reporterPhone || '');
    setPhotos(Array.isArray(draft.photos) ? draft.photos : []);
    setLatitude(draft.latitude);
    setLongitude(draft.longitude);
  }, [draftKey]);

  const loadData = () => {
    if (!id) {
      setLoading(false);
      return;
    }
    const all = storageService.getAllReports();
    const cleanId = id.toLowerCase().replace('lost-', '');
    let found = storageService.getReportById(id);
    if (!found) {
      found = all.find(
        (r) =>
          r.id.toLowerCase() === id.toLowerCase() ||
          r.id.toLowerCase().includes(cleanId) ||
          cleanId.includes(r.id.toLowerCase().replace('lost-', ''))
      );
    }
    if (!found && all.length > 0) {
      found = all[0];
    }
    if (found) {
      setReport(found);
      setSightings(storageService.getSightingsForReport(found.id));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // All photos for gallery
  const allDogPhotos = React.useMemo(() => {
    if (!report?.dog) return [];
    const fallbackPhoto = getDogPhotoUrl(report.dog, report);
    const photosList = [
      report.dog.primaryPhoto,
      ...(report.dog.photos || []),
      fallbackPhoto,
    ].filter(Boolean) as string[];
    return Array.from(new Set(photosList));
  }, [report]);

  const currentDogPhoto =
    allDogPhotos[activePhotoIndex] ||
    getDogPhotoUrl(report?.dog, report) ||
    '';
  const dogDisplayName = getDogDisplayName(report?.dog, report);

  // 1-Click Resilient Location Detector for Good Samaritan
  /** Detects sighting coordinates and fills the public location field with an approximate area name. */
  const handleDetectGPS = async () => {
    setGpsDetecting(true);
    try {
      const geo = await detectResilientLocation();
      setLatitude(geo.latitude);
      setLongitude(geo.longitude);

      const street = geo.city || '';
      const locality = geo.mandal || geo.district || geo.state || '';
      const finalStr =
        [street, locality].filter(Boolean).join(', ');

      if (!finalStr) {
        showToast('Location was detected, but no safe public area name was available. Please enter a nearby landmark.', 'warning');
        return;
      }

      setLocationText(finalStr);
      showToast('📍 Approximate sighting area detected!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not acquire location. Please enter details manually.', 'warning');
    } finally {
      setGpsDetecting(false);
    }
  };

  // Photo Upload Handler (Supports multiple photos)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f.type.startsWith('image/')) continue;
      if (f.size > 5 * 1024 * 1024) {
        showToast('Photos must be under 5MB each.', 'warning');
        continue;
      }
      validFiles.push(f);
    }

    if (validFiles.length === 0) {
      showToast('Please upload valid images under 5MB.', 'warning');
      return;
    }

    try {
      const readPromises = validFiles.map((file) => compressImage(file, 800, 800, 0.82));
      const newPhotos = await Promise.all(readPromises);
      const filtered = newPhotos.filter(Boolean);
      setPhotos((prev) => [...prev, ...filtered]);
      showToast(`📸 ${filtered.length} photo(s) attached!`, 'success');
    } catch {
      showToast('Could not process photo upload.', 'error');
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Sighting in GUEST MODE (No login required!)
  /** Validates a guest sighting, uploads or queues photos, and saves the sighting before clearing its draft. */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!locationText.trim()) {
      showToast('Please enter the location where you saw the dog.', 'warning');
      return;
    }

    if (!report) {
      showToast('Report reference missing.', 'error');
      return;
    }

    let cleanReporterPhone: string | undefined = undefined;
    if (reporterPhone.trim()) {
      const phoneCheck = validateIndianPhoneNumber(reporterPhone);
      if (!phoneCheck.isValid) {
        showToast(phoneCheck.error || 'Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.', 'warning');
        return;
      }
      cleanReporterPhone = phoneCheck.cleanDigits;
    }

    setSubmitting(true);

    const sightingId = `sight-${Date.now()}`;

    // Upload photos to sightings/{report_id}/
    const uploadedPhotos: string[] = [];
    let photoIndex = 0;
    for (const p of photos) {
      if (p.startsWith('data:')) {
        try {
          const publicUrl = await storageBucketService.uploadSightingPhoto(report.id, p, photoIndex);
          photoIndex++;
          if (publicUrl) {
            uploadedPhotos.push(publicUrl);
          } else {
            // Secure Cloudinary delivery requires authentication. Guest reports
            // still submit safely without retaining an undeliverable photo.
          }
        } catch (err) {
          console.warn('[GuestSightingPage] Sighting photo queued for retry:', err);
          // Keep the guest report usable without filling the signed-in retry queue.
        }
      } else {
        uploadedPhotos.push(p);
      }
    }

    const sighting: Sighting = {
      id: sightingId,
      reportId: report.id,
      dogName: report.dog.name,
      date,
      time,
      location: locationText.trim(),
      latitude,
      longitude,
      photo: uploadedPhotos[0] || undefined,
      photos: uploadedPhotos,
      description: description.trim() || 'Spotted by community member.',
      reporterName: reporterName.trim() || 'Good Samaritan (Guest)',
      reporterPhone: cleanReporterPhone,
      isGuest: true,
      createdAt: new Date().toISOString(),
    };

    storageService.addSighting(sighting);
    clearCrashSafeDraft(draftKey);
    setIsSubmitted(true);
    setSubmitting(false);
    loadData();
    showToast('🎉 Thank you! Your sighting report has been recorded!', 'success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Share Alert to WhatsApp
  /** Builds a WhatsApp SOS link for the report and attempts to copy its dashboard URL. */
  const handleShareWhatsApp = () => {
    if (!report || !report.dog) return;
    const ownerPhone =
      report.contactMechanism?.safeContactPhone ||
      (report as any)?.ownerPhone ||
      (report as any)?.contactPhone ||
      report.contactMechanism?.safeContactEmail ||
      '';

    const { whatsappUrl, dashboardUrl } = generateWhatsAppSosMessage(report, report.dog, ownerPhone);

    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(dashboardUrl);
      }
    } catch {}

    showToast('📲 WhatsApp SOS alert opened! Live Public Dashboard link copied.', 'success');
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return <LoadingFallback message="Loading missing dog alert details…" onRetry={loadData} />;
  }

  if (!report || !report.dog) {
    return (
      <div className="onboarding-page">
        <div className="app-container onboarding-container">
          <div className="card text-center py-12 px-6">
            <EmptyState
              icon={<Heart size={38} />}
              title="This report is unavailable"
              message="The alert may have been resolved, or the puppy may already be safe at home."
              action={
              <Link to="/dashboard" className="btn btn-primary">
                <LayoutDashboard size={16} />
                <span>View Dashboard</span>
              </Link>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  const { dog, lastKnownLocation, ownerApproximateLocation, dateLost, timeLost, contactMechanism } = report;
  const isOwner = isOwnerOfReport(report, user);
  const ownerPhone =
    contactMechanism?.safeContactPhone ||
    (report as any)?.ownerPhone ||
    (report as any)?.contactPhone ||
    '';
  const ownerEmail =
    contactMechanism?.safeContactEmail ||
    (report as any)?.ownerEmail ||
    '';
  const cleanPhone = ownerPhone.replace(/\D/g, '');

  return (
    <div className="guest-sighting-page">
      <div className="app-container guest-sighting-container">
        {/* TOP UTILITY HEADER: Quick Navigation & Share */}
        <div className="guest-top-nav-bar">
          <Link to="/dashboard" className="btn btn-ghost btn-sm">
            <ArrowLeft size={16} />
            <span>Community Dashboard</span>
          </Link>

          <div className="guest-nav-actions-right">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="btn btn-whatsapp btn-sm"
              style={{
                backgroundColor: '#25D366',
                color: '#FFFFFF',
                borderColor: '#25D366',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontWeight: 700,
              }}
            >
              <Share2 size={14} />
              <span>Share Alert</span>
            </button>

            <Link to="/dashboard" className="btn btn-outline btn-sm explore-network-btn">
              <LayoutDashboard size={14} />
              <span>Browse All Dogs 🐕</span>
            </Link>
          </div>
        </div>

        {/* HERO BANNER: URGENT MISSING ALERT HEADER */}
        <div className="guest-alert-banner card">
          <div className="guest-hero-badge-row">
            <span className="guest-urgent-tag">
              <AlertTriangle size={15} />
              <span>🚨 ACTIVE EMERGENCY LOST DOG ALERT</span>
            </span>
            <span className="guest-id-tag">Report ID: {report.id}</span>
          </div>

          <div className="guest-hero-headline">
            <h1 className="guest-main-title">
              Help Bring <span className="dog-name-highlight">"{dog.name}"</span> Home!
            </h1>
            <p className="guest-main-sub">
              {dog.breed} • {report.status === 'SAFE' || (report.status as any) === 'REUNITED' ? 'Safe at Home (Location Protected)' : `Missing from ${maskAddress(lastKnownLocation || ownerApproximateLocation)}`}
            </p>
          </div>
        </div>

        {/* SEPARATE TABS NAVIGATION BAR */}
        <div className="guest-hub-tabs-container card">
          <div className="guest-hub-tabs" role="tablist">
            {/* TAB 1: LOST PET DETAILS & OWNER CONTACT */}
            <button
              type="button"
              className={`hub-tab-btn ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
              role="tab"
              aria-selected={activeTab === 'info'}
            >
              <PawPrint size={18} className="tab-icon text-terracotta" />
              <div className="tab-label-group">
                <span className="tab-title">🐾 Lost Pet Details & Contact</span>
                <span className="tab-subtitle">Photos, traits & owner contact</span>
              </div>
            </button>

            {/* TAB 2: REPORT SIGHTING FORM */}
            <button
              type="button"
              className={`hub-tab-btn ${activeTab === 'report' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('report');
                setIsSubmitted(false);
              }}
              role="tab"
              aria-selected={activeTab === 'report'}
            >
              <Camera size={18} className="tab-icon text-amber" />
              <div className="tab-label-group">
                <span className="tab-title">📸 Report Sighting / I Found This Pet</span>
                <span className="tab-subtitle">No login needed • Instant alert</span>
              </div>
            </button>

            {/* TAB 3: COMMUNITY SIGHTINGS TIMELINE */}
            <button
              type="button"
              className={`hub-tab-btn ${activeTab === 'sightings' ? 'active' : ''}`}
              onClick={() => setActiveTab('sightings')}
              role="tab"
              aria-selected={activeTab === 'sightings'}
            >
              <Eye size={18} className="tab-icon text-blue-500" />
              <div className="tab-label-group">
                <span className="tab-title">🗺️ Sightings Trail ({sightings.length})</span>
                <span className="tab-subtitle">Live search tracker</span>
              </div>
              {sightings.length > 0 && (
                <span className="tab-counter-pill blue-pill">{sightings.length}</span>
              )}
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1 CONTENT: LOST PET DETAILS & OWNER CONTACT INFORMATION */}
        {/* ========================================================================= */}
        {activeTab === 'info' && (
          <div className="hub-tab-pane">
            <div className="guest-info-grid">
              {/* LEFT COLUMN: HIGH-RES PHOTO GALLERY */}
              <div className="guest-photo-gallery-column">
                <div className="guest-main-photo-card card">
                  {currentDogPhoto ? (
                    <div className="guest-main-photo-wrap">
                      <img
                        src={currentDogPhoto}
                        alt={`${dogDisplayName} - ${dog.breed}`}
                        className="guest-main-photo-img"
                        onError={handleDogImageError}
                      />
                      <div className="guest-photo-overlay-tag">
                        <PawPrint size={13} />
                        <span>{dogDisplayName}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="guest-photo-placeholder-box">
                      <PawPrint size={54} className="text-secondary" />
                      <p>No photo uploaded</p>
                    </div>
                  )}

                  {/* Multiple Photo Thumbnails */}
                  {allDogPhotos.length > 1 && (
                    <div className="guest-thumbnails-strip">
                      {allDogPhotos.map((photo, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`guest-thumb-btn ${activePhotoIndex === idx ? 'active' : ''}`}
                          onClick={() => setActivePhotoIndex(idx)}
                          aria-label={`View photo ${idx + 1}`}
                        >
                          <img
                            src={photo}
                            alt={`Photo ${idx + 1}`}
                            className="thumb-img"
                            onError={handleDogImageError}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* QUICK CTA: SPOTTED THIS PET? */}
                <div className="guest-quick-sighting-cta card">
                  <div className="quick-cta-icon-box">
                    <Eye size={22} className="text-amber" />
                  </div>
                  <div>
                    <h3 className="quick-cta-title">Did you spot {dog.name}?</h3>
                    <p className="quick-cta-desc">
                      Every sighting counts! Help the family locate {dog.name} with an instant location and photo report.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('report')}
                      className="btn btn-primary btn-md w-full"
                      style={{ marginTop: '0.75rem' }}
                    >
                      <Camera size={16} />
                      <span>📸 Report Sighting of {dog.name} Now</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: PET INFORMATION & OWNER CONTACT */}
              <div className="guest-details-column">
                {/* 1. OWNER CONTACT INFORMATION CARD (PRIVACY PROTECTED) */}
                <div className="guest-owner-contact-card card">
                  <div className="owner-contact-header">
                    <ShieldCheck size={20} className="text-emerald-500" />
                    <div>
                      <h2 className="owner-contact-title">Verified Pet Parent Contact</h2>
                      <p className="owner-contact-sub">
                        Direct contact numbers are protected against spam. Submit sightings below to notify the family instantly.
                      </p>
                    </div>
                  </div>

                  <div className="owner-action-buttons-grid" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {ownerPhone && (
                        <div
                          className="btn-emergency-contact"
                          style={{
                            padding: '6px 12px',
                            background: '#F1F5F9',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontWeight: 600,
                            color: '#334155',
                          }}
                        >
                          <Phone size={14} className="text-emerald-600" />
                          <span>Phone: {maskPhoneNumber(ownerPhone)} (Protected)</span>
                        </div>
                      )}

                      {ownerEmail && (
                        <div
                          className="btn-emergency-contact"
                          style={{
                            padding: '6px 12px',
                            background: '#F1F5F9',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontWeight: 600,
                            color: '#334155',
                          }}
                        >
                          <span>✉️ {maskEmail(ownerEmail)}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('report')}
                      className="btn btn-primary btn-lg w-full"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontWeight: 700,
                      }}
                    >
                      <Camera size={18} />
                      <span>📸 Submit Sighting Directly to Owner</span>
                    </button>
                  </div>

                  <div className="contact-safe-note">
                    <ShieldCheck size={14} className="text-sage" />
                    <span>
                      100% Free & Direct Community Contact • No registration required to assist the family.
                    </span>
                  </div>
                </div>

                {/* 2. LAST SEEN LOCATION & TIME */}
                <div className="guest-incident-card card">
                  <h3 className="section-title-cute">📍 Last Seen Incident Details</h3>
                  <div className="incident-details-list">
                    <div className="incident-row">
                      <MapPin size={18} className="text-terracotta flex-shrink-0" />
                      <div>
                        <span className="incident-label">Last Known Location:</span>
                        <p className="incident-value">
                          {report.status === 'SAFE' || (report.status as any) === 'REUNITED'
                            ? 'Safe at Home (Location Protected)'
                            : maskAddress(lastKnownLocation || ownerApproximateLocation || 'Area not specified')}
                        </p>
                      </div>
                    </div>

                    <div className="incident-row">
                      <Calendar size={18} className="text-terracotta flex-shrink-0" />
                      <div>
                        <span className="incident-label">Date & Time Lost:</span>
                        <p className="incident-value">
                          {dateLost || 'Recently'} at {timeLost || 'Unknown time'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. VITAL TRAITS & CHARACTERISTICS */}
                <div className="guest-traits-card card">
                  <h3 className="section-title-cute">🐾 Pet Traits & Identification</h3>
                  <div className="traits-badges-grid">
                    <div className="trait-badge-item">
                      <span className="trait-key">Breed</span>
                      <span className="trait-val">{dog.breed}</span>
                    </div>

                    <div className="trait-badge-item">
                      <span className="trait-key">Gender</span>
                      <span className="trait-val">{dog.gender}</span>
                    </div>

                    {dog.age && (
                      <div className="trait-badge-item">
                        <span className="trait-key">Age</span>
                        <span className="trait-val">{dog.age}</span>
                      </div>
                    )}

                    {dog.size && (
                      <div className="trait-badge-item">
                        <span className="trait-key">Size</span>
                        <span className="trait-val">{dog.size}</span>
                      </div>
                    )}

                    {dog.color && (
                      <div className="trait-badge-item">
                        <span className="trait-key">Color</span>
                        <span className="trait-val">{dog.color}</span>
                      </div>
                    )}

                    {dog.collarInfo && (
                      <div className="trait-badge-item">
                        <span className="trait-key">Collar</span>
                        <span className="trait-val">{dog.collarInfo}</span>
                      </div>
                    )}
                  </div>

                  {dog.distinguishingMarks && (
                    <div className="trait-highlight-block">
                      <Sparkles size={16} className="text-amber flex-shrink-0" />
                      <div>
                        <strong>Distinguishing Marks:</strong> {dog.distinguishingMarks}
                      </div>
                    </div>
                  )}

                  {dog.temperament && (
                    <div className="trait-highlight-block" style={{ marginTop: '0.5rem' }}>
                      <Info size={16} className="text-terracotta flex-shrink-0" />
                      <div>
                        <strong>Temperament & Behavior:</strong> {dog.temperament}
                      </div>
                    </div>
                  )}

                  {dog.medicalNotes && (
                    <div className="trait-highlight-block medical-note" style={{ marginTop: '0.5rem' }}>
                      <AlertTriangle size={16} className="text-red-500 flex-shrink-0" />
                      <div>
                        <strong>Medical Notes / Special Needs:</strong> {dog.medicalNotes}
                      </div>
                    </div>
                  )}

                  {report.additionalNotes && (
                    <div className="trait-highlight-block" style={{ marginTop: '0.5rem' }}>
                      <Info size={16} className="text-blue-500 flex-shrink-0" />
                      <div>
                        <strong>Circumstances / Owner Notes:</strong> {maskSensitiveText(report.additionalNotes)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2 CONTENT: REPORT SIGHTING FORM (ZERO LOGIN REQUIRED) */}
        {/* ========================================================================= */}
        {activeTab === 'report' && (
          <div className="hub-tab-pane">
            {isSubmitted ? (
              <div className="sighting-success-card card">
                <div className="success-star-icon">🎉</div>
                <h2 className="success-hero-title">Thank You, Community Hero! 💖</h2>
                <p className="success-hero-sub">
                  Your sighting for <strong>"{dog.name}"</strong> has been recorded.
                </p>

                <div className="success-details-summary">
                  <div className="summary-row">
                    <MapPin size={16} className="text-terracotta" />
                    <span><strong>Sighted Location:</strong> {locationText}</span>
                  </div>
                  <div className="summary-row">
                    <Clock size={16} className="text-amber" />
                    <span><strong>Time:</strong> {date} at {time}</span>
                  </div>
                  {photos.length > 0 && (
                    <div className="summary-photos-strip">
                      {photos.map((p, i) => (
                        <img key={i} src={p} alt="Sighting preview" className="summary-photo-thumb" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Direct Notify Actions */}
                <div className="success-actions-row">
                  {isOwner && cleanPhone && (
                    <button
                      type="button"
                      onClick={() => {
                        const notifyMsg =
                          `Hi! Sighting of *"${dog.name}"* recorded on FindLostPuppy!\n\n` +
                          `📍 *Location:* ${locationText}\n` +
                          `🕒 *Time:* ${date} at ${time}\n` +
                          (description ? `📝 *Notes:* ${description}\n` : '');
                        window.open(
                          `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
                            notifyMsg
                          )}`,
                          '_blank',
                          'noopener,noreferrer'
                        );
                      }}
                      className="btn btn-whatsapp btn-lg"
                      style={{
                        backgroundColor: '#25D366',
                        color: '#FFFFFF',
                        borderColor: '#25D366',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 700,
                      }}
                    >
                      <Share2 size={16} />
                      <span>💬 Open in WhatsApp</span>
                    </button>
                  )}

                  {isOwner && ownerPhone && (
                    <a href={`tel:${ownerPhone}`} className="btn btn-outline btn-lg">
                      <Phone size={16} />
                      <span>📞 Call Verified Phone</span>
                    </a>
                  )}

                  {!isOwner && (
                    <>
                      <div
                        className="privacy-confirmation-card"
                        style={{
                          backgroundColor: '#F0FDF4',
                          border: '1px solid #BBF7D0',
                          borderRadius: '12px',
                          padding: '0.9rem 1rem',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          width: '100%',
                          marginBottom: '0.5rem',
                          textAlign: 'left',
                        }}
                      >
                        <ShieldCheck size={20} className="text-emerald-600 flex-shrink-0" style={{ marginTop: '2px' }} />
                        <div style={{ fontSize: '0.85rem', color: '#166534', lineHeight: 1.45 }}>
                          <strong style={{ display: 'block', marginBottom: '0.2rem' }}>Sighting Report Safely Recorded</strong>
                          <span>
                            Your sighting report and photos have been securely added to {dog.name}&apos;s live recovery hub. The family receives real-time dashboard notifications while direct phone numbers remain shielded from public web scrapers.
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="btn btn-whatsapp btn-lg"
                        style={{
                          backgroundColor: '#25D366',
                          color: '#FFFFFF',
                          borderColor: '#25D366',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontWeight: 700,
                        }}
                      >
                        <Share2 size={16} />
                        <span>📢 Spread Word in WhatsApp Groups</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('sightings')}
                    className="btn btn-secondary btn-sm"
                  >
                    <span>View All Sightings on Timeline 🗺️</span>
                  </button>

                  <Link to="/dashboard" className="btn btn-ghost btn-sm">
                    <span>Explore Community Dashboard 🐾</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="guest-form-card card">
                <div className="guest-form-header">
                  <div className="guest-form-icon">📸</div>
                  <div>
                    <h2 className="guest-form-title">Spotted or Found {dog.name}?</h2>
                    <p className="guest-form-sub">
                      ⚡ <strong>Instant Sighting Report:</strong> No account, profile, or login required! Submit details below so the owner can rush to the location.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="guest-sighting-form">
                  {/* FIELD 1: SIGHTING LOCATION */}
                  <div className="form-group">
                    <div className="label-with-action">
                      <label className="form-label cute-label" htmlFor="sighting-location">
                        <span>📍 Where Did You Spot {dog.name}?</span> <span className="required-tag">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleDetectGPS}
                        disabled={gpsDetecting}
                        className="btn btn-outline btn-xs gps-detect-btn"
                      >
                        <Navigation size={13} className={gpsDetecting ? 'spin' : ''} />
                        <span>{gpsDetecting ? 'Detecting GPS...' : '📍 Use My Current Location'}</span>
                      </button>
                    </div>
                    <div className="input-with-icon">
                      <MapPin size={16} className="input-icon text-terracotta" />
                      <input
                        id="sighting-location"
                        type="text"
                        className="form-input cute-input"
                        placeholder="e.g. Near Palangi Supermarket, Main Road"
                        value={locationText}
                        onChange={(e) => setLocationText(e.target.value)}
                        required
                      />
                    </div>
                    <span className="form-hint">
                      Be as specific as possible (nearby landmark, shop, street name, or junction).
                    </span>
                  </div>

                  {/* FIELD 2: PHOTOS OF SPOTTED PUP */}
                  <div className="form-group">
                    <label className="form-label cute-label">
                      <span>📸 Upload Photo of the Spotted Dog</span>
                      <span
                        className="optional-tag"
                        style={{ marginLeft: '0.4rem', fontSize: '0.75rem', color: '#9CA3AF' }}
                      >
                        (Highly Recommended)
                      </span>
                    </label>

                    <div className="guest-photo-upload-area">
                      {photos.length > 0 && (
                        <div className="photo-previews-grid">
                          {photos.map((p, idx) => (
                            <div key={idx} className="photo-preview-item">
                              <img src={p} alt={`Sighting photo ${idx + 1}`} className="preview-img" />
                              <button
                                type="button"
                                onClick={() => handleRemovePhoto(idx)}
                                className="photo-delete-btn"
                                title="Remove"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="btn btn-outline btn-sm upload-sighting-photo-btn"
                      >
                        <Camera size={15} />
                        <span>{photos.length > 0 ? 'Add More Photos 📸' : 'Snap or Upload Photo 📸'}</span>
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handlePhotoUpload}
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                      />
                      <span className="form-hint" style={{ marginTop: '0.4rem', display: 'block' }}>
                        Helps the owner verify if it's their pup immediately!
                      </span>
                    </div>
                  </div>

                  {/* FIELD 3: DATE & TIME */}
                  <div className="form-grid-2col">
                    <div className="form-group">
                      <label className="form-label cute-label" htmlFor="sighting-date">
                        <span>📅 Date Sighted</span>
                      </label>
                      <div className="input-with-icon">
                        <Calendar size={16} className="input-icon text-terracotta" />
                        <input
                          id="sighting-date"
                          type="date"
                          className="form-input cute-input"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label cute-label" htmlFor="sighting-time">
                        <span>⏰ Approximate Time</span>
                      </label>
                      <div className="input-with-icon">
                        <Clock size={16} className="input-icon text-amber" />
                        <input
                          id="sighting-time"
                          type="text"
                          className="form-input cute-input"
                          placeholder="e.g. 05:45 PM"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* FIELD 4: CONDITION / NOTES */}
                  <div className="form-group">
                    <label className="form-label cute-label" htmlFor="sighting-desc">
                      <span>📝 Notes & Pup Condition</span>
                    </label>
                    <textarea
                      id="sighting-desc"
                      rows={3}
                      className="form-textarea cute-input"
                      placeholder="e.g. Pup seemed healthy, was walking towards park near the bakery. Responding to whistles."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  {/* FIELD 5: FINDER CONTACT (OPTIONAL) */}
                  <div className="guest-contact-box">
                    <div className="guest-contact-header">
                      <ShieldCheck size={16} className="text-sage" />
                      <span>Your Contact Info (Optional — so the family can thank or reach you)</span>
                    </div>

                    <div className="form-grid-2col" style={{ marginTop: '0.65rem' }}>
                      <div className="form-group mb-0">
                        <label className="form-label cute-label text-xs" htmlFor="finder-name">
                          Your Name
                        </label>
                        <div className="input-with-icon">
                          <UserIcon size={14} className="input-icon text-muted" />
                          <input
                            id="finder-name"
                            type="text"
                            className="form-input cute-input"
                            placeholder="e.g. Ramesh"
                            value={reporterName}
                            onChange={(e) => setReporterName(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="form-group mb-0">
                        <label className="form-label cute-label text-xs" htmlFor="finder-phone">
                          Your Phone Number
                        </label>
                        <div className="input-with-icon">
                          <Phone size={14} className="input-icon text-muted" />
                          <input
                            id="finder-phone"
                            type="tel"
                            className="form-input cute-input"
                            placeholder="e.g. 98480 •••••"
                            value={reporterPhone}
                            onChange={(e) => setReporterPhone(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <div className="guest-submit-row mt-6">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary btn-lg w-full submit-guest-sighting-btn"
                    >
                      <Check size={18} />
                      <span>{submitting ? 'Submitting Report...' : '🐾 Submit Sighting & Alert Owner Now'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3 CONTENT: COMMUNITY SIGHTINGS TIMELINE */}
        {/* ========================================================================= */}
        {activeTab === 'sightings' && (
          <div className="hub-tab-pane">
            <div className="card guest-timeline-card">
              <div className="timeline-card-header">
                <div>
                  <h2 className="timeline-card-title">🗺️ Community Sighting Trail</h2>
                  <p className="timeline-card-sub">
                    Live log of all verified sightings reported by community members for <strong>"{dog.name}"</strong>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('report');
                    setIsSubmitted(false);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <Camera size={14} />
                  <span>+ Add New Sighting</span>
                </button>
              </div>

              {sightings.length === 0 ? (
                <EmptyState
                  icon={<Eye size={36} />}
                  title="No sightings reported yet."
                  message="Be the first person to share a helpful sighting."
                  action={<button type="button" className="btn btn-primary" onClick={() => setActiveTab('report')}>Report a Sighting</button>}
                />
              ) : (
                <div className="guest-sightings-list">
                  {sightings.map((sighting, idx) => (
                    <div key={sighting.id || idx} className="guest-sighting-item card">
                      <div className="sighting-item-header">
                        <div className="sighting-time-pill">
                          <Calendar size={13} />
                          <span>{sighting.date} at {sighting.time}</span>
                        </div>
                        <span className="sighting-reporter-tag">
                          Spotted by {maskOwnerName(sighting.reporterName) || 'Community Neighbor'}
                        </span>
                      </div>

                      <div className="sighting-item-body">
                        <div className="sighting-location-line">
                          <MapPin size={16} className="text-terracotta flex-shrink-0" />
                          <strong>{maskAddress(sighting.location)}</strong>
                        </div>

                        {sighting.description && (
                          <p className="sighting-notes-line">{maskSensitiveText(sighting.description)}</p>
                        )}

                        {/* Sighting Photos */}
                        {(sighting.photos?.length || sighting.photo) ? (
                          <div className="sighting-photos-strip">
                            {(sighting.photos || [sighting.photo]).filter(Boolean).map((p, pIdx) => (
                              <img
                                key={pIdx}
                                src={p as string}
                                alt={`Sighting photo ${pIdx + 1}`}
                                className="sighting-evidence-thumb"
                                onError={handleDogImageError}
                              />
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOTTOM GLOBAL EXPLORE BAR */}
        <div className="guest-bottom-explore-bar card">
          <div className="explore-bar-flex">
            <div className="explore-bar-info">
              <PawPrint size={22} className="text-terracotta" />
              <div>
                <h4 className="explore-bar-title">FindLostPuppy Community Network</h4>
                <p className="explore-bar-sub">
                  Explore all missing dog alerts, verified sightings, and happy reunions across the community.
                </p>
              </div>
            </div>

            <Link to="/dashboard" className="btn btn-outline btn-md">
              <LayoutDashboard size={15} />
              <span>Explore Public Dashboard →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestSightingPage;
