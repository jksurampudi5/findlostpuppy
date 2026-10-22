import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  PawPrint,
  AlertTriangle,
  Eye,
  RefreshCw,
  Download,
  Upload,
  Search,
  Check,
  Trash2,
  Share2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
  ExternalLink,
  Copy,
  Heart,
  Cloud,
  CheckCircle2,
  Clock,
  Lightbulb,
  Star,
  HeartHandshake,
  Zap,
  ShieldCheck,
  Activity,
  Smartphone,
  Ban,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { storageService } from '../services/storageService';
import { storageBucketService } from '../services/storageBucketService';
import { activityAuditService } from '../services/activityAuditService';
import { StatusBadge } from '../components/StatusBadge';
import { AdminShortcuts } from '../components/admin/AdminShortcuts';
import { LoadingButton } from '../components/ui/LoadingButton';
import type {
  User,
  DogProfile,
  LostReport,
  Sighting,
  ReportStatus,
  AppSuggestion,
  OwnerProfile,
  AdoptionPet,
  VerificationAudit,
  ActivityLog,
  DailySmsQuotaState,
} from '../types';
import { getDogPhotoUrl, getDogDisplayName, handleDogImageError, resolveGenericMediaUrl } from '../utils/dogPhotoHelper';
import { generateWhatsAppSosMessage } from '../utils/shareHelper';
import { triggerStarCelebration } from '../utils/confettiHelper';
import { validateIndianPhoneNumber } from '../utils/phoneValidator';
import { evaluateUserIndianResidency } from '../utils/indianRegionValidator';
import { maskPhoneNumber, maskEmail, maskAdoptionAgentName } from '../utils/privacyUtils';

/** Displays administrative records, synchronization controls, and confirmed cleanup actions. */
export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<
    'members' | 'pets' | 'alerts' | 'sightings' | 'adoptions' | 'suggestions' | 'backup' | 'shortcuts' | 'audits'
  >('members');
  const [searchQuery, setSearchQuery] = useState('');

  // Data states
  const [users, setUsers] = useState<User[]>([]);
  const [, setProfiles] = useState<OwnerProfile[]>([]);
  const [pets, setPets] = useState<DogProfile[]>([]);
  const [reports, setReports] = useState<LostReport[]>([]);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [suggestions, setSuggestions] = useState<AppSuggestion[]>([]);
  const [adoptionPets, setAdoptionPets] = useState<AdoptionPet[]>([]);
  const [audits, setAudits] = useState<VerificationAudit[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [smsQuota, setSmsQuota] = useState<DailySmsQuotaState>({
    date: '',
    usedCount: 0,
    maxLimit: 10,
    remaining: 10,
  });
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING' | 'LOCKED_OUT'>('ALL');
  const [activityFilter, setActivityFilter] = useState<string>('ALL');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const loadAllAdminData = () => {
    setUsers(storageService.getAllRegisteredUsers());
    setProfiles(storageService.getAllOwnerProfiles());
    setPets(storageService.getAllPets());
    setReports(storageService.getAllReports());
    setSightings(storageService.getAllSightings());
    setSuggestions(storageService.getAllSuggestions());
    setAdoptionPets(storageService.getAllAdoptionPets());
    setAudits(activityAuditService.getAllAudits());
    setActivities(activityAuditService.getAllActivities());
    setSmsQuota(activityAuditService.getDailySmsQuota());
  };

  useEffect(() => {
    loadAllAdminData();

    const handleDataUpdate = () => {
      loadAllAdminData();
    };

    window.addEventListener('findlostpuppy_reports_updated', handleDataUpdate);
    window.addEventListener('findlostpuppy_session_updated', handleDataUpdate);
    window.addEventListener('findlostpuppy_adoption_pets_updated', handleDataUpdate);
    window.addEventListener('findlostpuppy_verification_audits_updated', handleDataUpdate);
    window.addEventListener('findlostpuppy_activity_logs_updated', handleDataUpdate);
    window.addEventListener('findlostpuppy_sms_quota_updated', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);

    return () => {
      window.removeEventListener('findlostpuppy_reports_updated', handleDataUpdate);
      window.removeEventListener('findlostpuppy_session_updated', handleDataUpdate);
      window.removeEventListener('findlostpuppy_adoption_pets_updated', handleDataUpdate);
      window.removeEventListener('findlostpuppy_verification_audits_updated', handleDataUpdate);
      window.removeEventListener('findlostpuppy_activity_logs_updated', handleDataUpdate);
      window.removeEventListener('findlostpuppy_sms_quota_updated', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
    };
  }, []);

  // Quick Manual Firebase Sync
  /** Pulls Firebase data, refreshes the admin lists, and reports whether cloud data or local cache was used. */
  const handleManualSync = async () => {
    setIsSyncing(true);
    showToast('🔄 Syncing with Firebase Cloud Database...', 'info');
    try {
      const firebaseSuccess = await storageService.pullFromFirebase();
      loadAllAdminData();
      if (firebaseSuccess) {
        setLastSyncedAt(new Date().toISOString());
        showToast('✅ Firebase Cloud Sync Complete! All pet records updated.', 'success');
      } else {
        showToast('⚠️ Sync completed with local cache.', 'info');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Export Complete Backup JSON
  const handleExportBackup = () => {
    setIsExporting(true);
    try {
      const jsonStr = storageService.exportFullDatabaseJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `findlostpuppy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('📥 Complete Community Database exported successfully!', 'success');
    } catch {
      showToast('Failed to export backup JSON.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Import / Merge Backup JSON
  /** Reads a selected JSON backup, imports its records, and refreshes the admin lists on success. */
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const res = storageService.importFullDatabaseJSON(text);
        if (res.success) {
          const counts = res.importedCounts || {};
          showToast(
            `✅ Backup imported! Added: ${counts.users || 0} users, ${counts.pets || 0} pets, ${counts.reports || 0} alerts.`,
            'success'
          );
          loadAllAdminData();
        } else {
          showToast(`❌ Import failed: ${res.error}`, 'error');
        }
      } catch (err: any) {
        showToast(`❌ Error reading file: ${err.message}`, 'error');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  // Reset all test data from Firebase & Local to start fresh
  const [isWiping, setIsWiping] = useState(false);
  const [isWipingCloudinary, setIsWipingCloudinary] = useState(false);
  const [isClearingLegacyMedia, setIsClearingLegacyMedia] = useState(false);
  /** Confirms removal of legacy photo references and reports the cleanup result. */
  const handleClearLegacyMedia = async () => {
    const confirmed = window.confirm(
      'Remove all legacy owner, pet, report, and sighting photo references? Authenticated Cloudinary images and Sonu will be preserved.'
    );
    if (!confirmed) return;
    setIsClearingLegacyMedia(true);
    try {
      const cleared = await storageService.clearLegacyMediaReferences();
      loadAllAdminData();
      showToast(`${cleared} legacy photo reference${cleared === 1 ? '' : 's'} removed.`, 'success');
    } catch {
      showToast('Could not clear legacy photo references.', 'error');
    } finally {
      setIsClearingLegacyMedia(false);
    }
  };
  /** Requires typed confirmation before requesting Cloudinary image deletion and reporting its result. */
  const handleClearCloudinaryImages = async () => {
    const typedConfirmation = window.prompt(
      'Permanently delete every image in the connected Cloudinary environment. Type DELETE ALL FINDLOSTPUPPY MEDIA to continue.'
    );
    if (typedConfirmation !== 'DELETE ALL FINDLOSTPUPPY MEDIA') {
      showToast('Cloudinary cleanup cancelled.', 'info');
      return;
    }
    setIsWipingCloudinary(true);
    try {
      const deleted = await storageBucketService.hardResetCloudinary();
      if (!deleted) throw new Error('RESET_FAILED');
      storageBucketService.clearQueue();
      showToast('All Cloudinary images were permanently deleted.', 'success');
    } catch {
      showToast('Cloudinary cleanup failed. No app records were changed.', 'error');
    } finally {
      setIsWipingCloudinary(false);
    }
  };
  const [isPurgingNonIndian, setIsPurgingNonIndian] = useState(false);

  /** Master Hard Reset: Completely purges all data across Cloudinary, Firestore, and LocalStorage at once. */
  const handleMasterHardReset = async () => {
    const confirmed = window.confirm(
      '🚨 MASTER HARD RESET CONFIRMATION:\n\nAre you sure you want to completely wipe all data at one go across:\n1. ☁️ Cloudinary (All uploaded photos)\n2. 🔥 Firestore Database (All user profiles, pets, alerts, sightings)\n3. 💾 LocalStorage & Session Cache (All records)\n\nThis will give you a 100% fresh clean slate at one go (preserving only memorial dog Sonu).'
    );
    if (!confirmed) return;

    setIsWiping(true);
    showToast('⏳ Initiating Master Hard Reset across Cloudinary, Firestore & LocalStorage...', 'info');
    try {
      await storageService.clearAllAdminTestData();
      loadAllAdminData();
      showToast(
        `✅ Master Hard Reset Complete! All records wiped from Cloudinary, Firestore, and LocalStorage.`,
        'success'
      );
    } catch (err: any) {
      console.error('[Admin] Master Hard Reset error:', err);
      showToast('Master hard reset encountered an issue: ' + (err?.message || 'Check connection.'), 'error');
    } finally {
      setIsWiping(false);
    }
  };

  /** Enforces Indian-only policy: Scans and purges any users/profiles that have non-Indian locations, coordinates, fake Indian phones, or bot profiles. */
  const handlePurgeNonIndianUsers = async () => {
    const confirmed = window.confirm(
      '🇮🇳 ENFORCE INDIAN TERRITORIAL POLICY:\n\nScan all user records and permanently remove/block all non-Indian accounts (including users with locations in USA/California, fake Indian phone numbers, or unverified test bots)?'
    );
    if (!confirmed) return;

    setIsPurgingNonIndian(true);
    try {
      const result = storageService.purgeNonIndianUsers();
      loadAllAdminData();
      if (result.purgedCount > 0) {
        showToast(`🇮🇳 Successfully purged and blacklisted ${result.purgedCount} non-Indian account(s).`, 'success');
      } else {
        showToast('🇮🇳 All registered users adhere to Indian territorial & telecom standards! 0 non-Indian users found.', 'success');
      }
    } catch (err: any) {
      showToast('Error purging non-Indian users.', 'error');
    } finally {
      setIsPurgingNonIndian(false);
    }
  };

  // Actions on Pet & Report Status
  /** Toggles a report's safety status through the admin storage action and refreshes the records. */
  const handleToggleReportStatus = (reportId: string, currentStatus: ReportStatus) => {
    const nextStatus = currentStatus === 'LOST' ? 'SAFE' : 'LOST';
    storageService.updateReportStatus(reportId, nextStatus);
    if (nextStatus === 'SAFE') {
      triggerStarCelebration();
      showToast('🏡 Pup marked as Safe at Home!', 'success');
    } else {
      showToast('🚨 Alert marked as actively Missing.', 'info');
    }
    loadAllAdminData();
  };

  /** Confirms user deletion, runs the admin storage action, and refreshes the records. */
  const handleDeleteUser = (userId: string, userName: string, userEmail?: string) => {
    const confirmed = window.confirm(`Admin Action: Permanently delete user "${userName}" and all associated data? This cannot be undone.`);
    if (!confirmed) return;

    // Optimistic UI update — remove immediately from the list
    setUsers((prev) => prev.filter((u) => u.id !== userId && u.email?.toLowerCase() !== userEmail?.toLowerCase()));
    setProfiles((prev) => prev.filter((p) => p.userId !== userId && p.email?.toLowerCase() !== userEmail?.toLowerCase()));

    const success = storageService.deleteUserAsAdmin(userId, userEmail);
    if (success) {
      showToast(`🗑️ User ${userName} deleted permanently.`, 'info');
    } else {
      showToast(`⚠️ Could not delete ${userName}. Please try again.`, 'warning');
      // Roll back optimistic update
      loadAllAdminData();
    }
  };

  /** Confirms pet deletion, runs the admin storage action, and refreshes the records. */
  const handleDeletePet = (petId: string, petName: string) => {
    const confirmed = window.confirm(`Admin Action: Remove pet profile "${petName}"?`);
    if (!confirmed) return;

    storageService.deletePetAsAdmin(petId);
    showToast(`🗑️ Pet ${petName} removed.`, 'info');
    loadAllAdminData();
  };

  /** Confirms report deletion, runs the admin storage action, and refreshes the records. */
  const handleDeleteAlert = (reportId: string, dogName: string) => {
    const confirmed = window.confirm(`Admin Action: Remove missing alert for "${dogName}"?`);
    if (!confirmed) return;

    storageService.deleteReport(reportId);
    showToast(`🗑️ Alert for ${dogName} removed.`, 'info');
    loadAllAdminData();
  };

  /** Confirms sighting deletion, runs the admin storage action, and refreshes the records. */
  const handleDeleteSighting = (sightingId: string) => {
    const confirmed = window.confirm('Admin Action: Delete this sighting report?');
    if (!confirmed) return;

    storageService.deleteSightingAsAdmin(sightingId);
    showToast('🗑️ Sighting deleted.', 'info');
    loadAllAdminData();
  };

  // Copy helper
  const copyToClipboard = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast(`📋 Copied ${label} to clipboard!`, 'info');
    }
  };

  // Filtered lists
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter((u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q));
  }, [users, searchQuery]);

  // Count non-Indian accounts
  const nonIndianUsersCount = useMemo(() => {
    return users.filter((u) => {
      const profile = storageService.getOwnerProfileByUserId(u.id, u.email);
      const phone = profile?.phone || u.phone || '';
      const location = profile?.approximateArea || profile?.district || profile?.city || '-';
      const residency = evaluateUserIndianResidency({
        id: u.id,
        email: u.email,
        name: u.name,
        phone,
        location,
        state: profile?.state,
        district: profile?.district,
        city: profile?.city,
        approximateArea: profile?.approximateArea,
        latitude: profile?.latitude,
        longitude: profile?.longitude,
        isAdmin: u.isAdmin || u.email?.toLowerCase() === 'jksurampudi5@gmail.com',
      });
      return residency.isNonIndian;
    }).length;
  }, [users]);

  const filteredPets = useMemo(() => {
    if (!searchQuery.trim()) return pets;
    const q = searchQuery.toLowerCase();
    return pets.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.breed?.toLowerCase().includes(q) ||
        p.color?.toLowerCase().includes(q) ||
        p.distinguishingMarks?.toLowerCase().includes(q)
    );
  }, [pets, searchQuery]);

  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reports;
    const q = searchQuery.toLowerCase();
    return reports.filter(
      (r) =>
        r.dog?.name?.toLowerCase().includes(q) ||
        r.dog?.breed?.toLowerCase().includes(q) ||
        (r.lastKnownLocation || '').toLowerCase().includes(q) ||
        (r.ownerApproximateLocation || '').toLowerCase().includes(q) ||
        r.contactMechanism?.safeContactPhone?.includes(q) ||
        r.contactMechanism?.safeContactEmail?.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

  const filteredSightings = useMemo(() => {
    if (!searchQuery.trim()) return sightings;
    const q = searchQuery.toLowerCase();
    return sightings.filter(
      (s) =>
        s.dogName?.toLowerCase().includes(q) ||
        s.location?.toLowerCase().includes(q) ||
        s.reporterName?.toLowerCase().includes(q) ||
        s.reporterPhone?.includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [sightings, searchQuery]);

  const filteredSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return suggestions;
    const q = searchQuery.toLowerCase();
    return suggestions.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.userName?.toLowerCase().includes(q) ||
        s.userEmail?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q) ||
        s.status?.toLowerCase().includes(q)
    );
  }, [suggestions, searchQuery]);

  const filteredAdoptions = useMemo(() => {
    if (!searchQuery.trim()) return adoptionPets;
    const q = searchQuery.toLowerCase();
    return adoptionPets.filter(
      (a) =>
        a.petName?.toLowerCase().includes(q) ||
        a.breed?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.contactName?.toLowerCase().includes(q) ||
        a.contactEmail?.toLowerCase().includes(q) ||
        a.contactPhone?.includes(q) ||
        a.city?.toLowerCase().includes(q) ||
        a.state?.toLowerCase().includes(q) ||
        a.district?.toLowerCase().includes(q)
    );
  }, [adoptionPets, searchQuery]);

  const filteredAudits = useMemo(() => {
    return audits.filter((a) => {
      if (auditFilter !== 'ALL' && a.status !== auditFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        a.phoneNumber.includes(q) ||
        (a.userName && a.userName.toLowerCase().includes(q)) ||
        (a.userEmail && a.userEmail.toLowerCase().includes(q)) ||
        (a.notes && a.notes.toLowerCase().includes(q))
      );
    });
  }, [audits, auditFilter, searchQuery]);

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      if (activityFilter !== 'ALL' && !act.action.startsWith(activityFilter)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        act.title.toLowerCase().includes(q) ||
        (act.details && act.details.toLowerCase().includes(q)) ||
        (act.userName && act.userName.toLowerCase().includes(q)) ||
        (act.userPhone && act.userPhone.includes(q))
      );
    });
  }, [activities, activityFilter, searchQuery]);

  const handleDeleteAdoptionPet = (petId: string, petName: string) => {
    const confirmed = window.confirm(`Admin Action: Permanently delete adoption listing for "${petName}"? This will remove the listing and its images from Cloudinary and Firebase.`);
    if (!confirmed) return;
    storageService.deleteAdoptionPetAsAdmin(petId);
    loadAllAdminData();
    showToast(`🗑️ Adoption post "${petName}" deleted permanently.`, 'info');
  };

  const handleDeleteSuggestion = (id: string) => {
    if (window.confirm('Delete this user suggestion?')) {
      storageService.deleteSuggestion(id);
      loadAllAdminData();
      showToast('Suggestion removed.', 'info');
    }
  };

  const handleUpdateSuggestionStatus = (id: string, newStatus: AppSuggestion['status']) => {
    storageService.updateSuggestionStatus(id, newStatus);
    loadAllAdminData();
    showToast(`Status updated to ${newStatus}`, 'success');
  };

  const missingReportsCount = useMemo(() => reports.filter((r) => r.status === 'LOST').length, [reports]);
  const safeReportsCount = useMemo(() => reports.filter((r) => r.status === 'SAFE').length, [reports]);

  if (!isAdmin) {
    return (
      <div className="admin-portal-page">
        <div className="app-container" style={{ maxWidth: 640, margin: '4rem auto', textAlign: 'center' }}>
          <div className="card" style={{ padding: '3rem 2rem' }}>
            <div className="auth-paw-icon-bubble" style={{ background: '#E06D44', margin: '0 auto 1.5rem auto' }}>
              <Shield size={36} color="#ffffff" />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              Administrator Authorization Required
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '2rem' }}>
              {user
                ? `The signed-in account (${user.email}) does not have administrative privileges. Please sign in with an authorized admin email (e.g. jksurampudi5@gmail.com).`
                : 'Please sign in with an authorized administrator account to access community rosters and administrative controls.'}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/owner" className="btn btn-primary">
                🐾 {user ? 'Switch Account' : 'Sign In as Admin'}
              </Link>
              <Link to="/dashboard" className="btn btn-secondary">
                ← Return to Community Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-portal-page">
      {/* Admin Top Header Banner */}
      <div className="admin-header-banner">
        <div className="app-container">
          <div className="admin-header-flex">
            <div className="admin-title-wrap">
              <div className="admin-shield-icon">
                <Shield size={32} />
              </div>
              <div>
                <div className="admin-badge-row">
                  <span className="admin-master-badge">🛡️ Designated Admin Portal</span>
                  {navigator.onLine ? (
                    <span className="cloud-status-pill online">
                      <CheckCircle2 size={12} />
                      <span>Firebase Online</span>
                    </span>
                  ) : (
                    <span className="cloud-status-pill offline">
                      <span>Offline Mode</span>
                    </span>
                  )}
                </div>
                <h1 className="admin-page-title">Community Admin Operations & Roster</h1>
                <p className="admin-page-subtitle">
                  Authorized Administrator: <strong>{user?.email || 'jksurampudi5@gmail.com'}</strong> • Real-time cross-device member tracking, pet registry, and emergency alerts.
                </p>
              </div>
            </div>

            <div className="admin-header-actions">
              <button
                type="button"
                onClick={() => setActiveTab('shortcuts')}
                className="btn btn-sm"
                style={{
                  background: 'linear-gradient(135deg, #FF7900, #E65100)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: '6px 14px',
                  boxShadow: '0 2px 8px rgba(255, 121, 0, 0.4)',
                  cursor: 'pointer',
                }}
                title="Open Master Shortcuts & Flow Launcher"
              >
                <Zap size={15} />
                <span>Admin Shortcuts ⚡</span>
              </button>
              <button
                type="button"
                onClick={handleClearLegacyMedia}
                disabled={isClearingLegacyMedia}
                className="btn btn-outline btn-sm admin-wipe-btn"
                title="Clear old non-Cloudinary photo references while preserving authenticated images and Sonu"
              >
                <Trash2 size={15} />
                <span>{isClearingLegacyMedia ? 'Clearing Legacy Photos...' : 'Clear Legacy Photo References'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearCloudinaryImages}
                disabled={isWipingCloudinary}
                className="btn btn-outline btn-sm admin-wipe-btn"
                style={{ borderColor: 'rgba(239, 68, 68, 0.65)', color: '#EF4444' }}
                title="Permanently delete all images from Cloudinary without changing app records"
              >
                <Trash2 size={15} />
                <span>{isWipingCloudinary ? 'Deleting Images...' : 'Delete All Cloudinary Images'}</span>
              </button>

              <LoadingButton
                variant="secondary"
                size="sm"
                isLoading={isSyncing}
                loadingText="Syncing..."
                icon={<RefreshCw size={15} />}
                onClick={handleManualSync}
                title="Sync latest reports and members from Firebase"
              >
                <span>Sync Firebase</span>
              </LoadingButton>

              <button
                type="button"
                onClick={handleExportBackup}
                disabled={isExporting}
                className="btn btn-outline btn-sm"
                title="Export complete database backup JSON"
              >
                <Download size={15} />
                <span>Export JSON</span>
              </button>

              <label className="btn btn-primary btn-sm admin-import-btn" title="Import community backup JSON">
                <Upload size={15} />
                <span>{isImporting ? 'Importing...' : 'Import Data'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  style={{ display: 'none' }}
                />
              </label>

              <button
                type="button"
                onClick={handlePurgeNonIndianUsers}
                disabled={isPurgingNonIndian}
                className="btn btn-outline btn-sm"
                style={{
                  borderColor: 'rgba(245, 158, 11, 0.6)',
                  color: '#D97706',
                  background: 'rgba(245, 158, 11, 0.08)',
                }}
                title="Remove any users or profiles not complying with Indian telecom (+91) standards"
              >
                <span>🇮🇳 {isPurgingNonIndian ? 'Purging...' : 'Purge Non-Indian Users'}</span>
              </button>

              <button
                type="button"
                onClick={handleMasterHardReset}
                disabled={isWiping}
                className="btn btn-outline btn-sm admin-wipe-btn"
                style={{
                  borderColor: 'rgba(239, 68, 68, 0.75)',
                  color: '#EF4444',
                  background: 'rgba(239, 68, 68, 0.12)',
                  fontWeight: 700,
                }}
                title="Wipe all data from Cloudinary, Firestore, and LocalStorage in one go"
              >
                <Trash2 size={15} />
                <span>{isWiping ? 'Hard Resetting...' : '🚨 Master Hard Reset (All Data)'}</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="admin-metrics-grid">
            <div
              className={`admin-metric-card ${activeTab === 'members' ? 'active' : ''}`}
              onClick={() => setActiveTab('members')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-blue-50 text-blue-600">
                <Users size={22} />
              </div>
              <div>
                <span className="admin-metric-num">{users.length}</span>
                <span className="admin-metric-label">Enrolled Members</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'pets' ? 'active' : ''}`}
              onClick={() => setActiveTab('pets')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-purple-50 text-purple-600">
                <PawPrint size={22} />
              </div>
              <div>
                <span className="admin-metric-num">{pets.length}</span>
                <span className="admin-metric-label">Registered Pets</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('alerts')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-red-50 text-red-600">
                <AlertTriangle size={22} />
              </div>
              <div>
                <span className="admin-metric-num text-red-600">{missingReportsCount}</span>
                <span className="admin-metric-label">Active Missing Alerts</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('alerts')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-emerald-50 text-emerald-600">
                <Heart size={22} />
              </div>
              <div>
                <span className="admin-metric-num text-emerald-600">{safeReportsCount}</span>
                <span className="admin-metric-label">Safe at Home</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'sightings' ? 'active' : ''}`}
              onClick={() => setActiveTab('sightings')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-amber-50 text-amber-600">
                <Eye size={22} />
              </div>
              <div>
                <span className="admin-metric-num">{sightings.length}</span>
                <span className="admin-metric-label">Sightings Logged</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'adoptions' ? 'active' : ''}`}
              onClick={() => setActiveTab('adoptions')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-pink-50 text-pink-600">
                <HeartHandshake size={22} />
              </div>
              <div>
                <span className="admin-metric-num text-pink-600">{adoptionPets.length}</span>
                <span className="admin-metric-label">Adoption Posts</span>
              </div>
            </div>

            <div
              className={`admin-metric-card ${activeTab === 'audits' ? 'active' : ''}`}
              onClick={() => setActiveTab('audits')}
              role="button"
              tabIndex={0}
            >
              <div className="metric-icon-wrap bg-emerald-50 text-emerald-600">
                <ShieldCheck size={22} />
              </div>
              <div>
                <span className="admin-metric-num text-emerald-600">{smsQuota.remaining} / {smsQuota.maxLimit}</span>
                <span className="admin-metric-label">Daily SMS Left</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Admin Content Container */}
      <div className="app-container admin-main-container">
        {/* Tab Navigation & Search Bar */}
        <div className="admin-nav-bar card">
          <div className="admin-tabs" role="tablist">
            <button
              className={`admin-tab-btn ${activeTab === 'members' ? 'active' : ''}`}
              onClick={() => setActiveTab('members')}
              role="tab"
            >
              <Users size={17} />
              <span>👥 Enrolled Pet Parents</span>
              <span className="admin-count-pill">{users.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'pets' ? 'active' : ''}`}
              onClick={() => setActiveTab('pets')}
              role="tab"
            >
              <PawPrint size={17} />
              <span>🐶 All Pets Registry</span>
              <span className="admin-count-pill">{pets.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'alerts' ? 'active' : ''}`}
              onClick={() => setActiveTab('alerts')}
              role="tab"
            >
              <AlertTriangle size={17} />
              <span>🚨 Missing Pet Alerts</span>
              <span className="admin-count-pill red-pill">{missingReportsCount}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'sightings' ? 'active' : ''}`}
              onClick={() => setActiveTab('sightings')}
              role="tab"
            >
              <Eye size={17} />
              <span>👁️ Sightings Log</span>
              <span className="admin-count-pill">{sightings.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'suggestions' ? 'active' : ''}`}
              onClick={() => setActiveTab('suggestions')}
              role="tab"
            >
              <Lightbulb size={17} />
              <span>💡 Suggestions</span>
              <span className="admin-count-pill amber-pill">{suggestions.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'backup' ? 'active' : ''}`}
              onClick={() => setActiveTab('backup')}
              role="tab"
            >
              <Cloud size={17} />
              <span>☁️ Firebase & Backups</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'adoptions' ? 'active' : ''}`}
              onClick={() => setActiveTab('adoptions')}
              role="tab"
            >
              <HeartHandshake size={17} />
              <span>🐾 Community Adoptions</span>
              <span className="admin-count-pill purple-pill">{adoptionPets.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'audits' ? 'active' : ''}`}
              onClick={() => setActiveTab('audits')}
              role="tab"
              style={{
                background: activeTab === 'audits' ? 'linear-gradient(135deg, #059669, #047857)' : undefined,
                color: activeTab === 'audits' ? '#FFFFFF' : undefined,
                fontWeight: activeTab === 'audits' ? 700 : undefined,
              }}
            >
              <ShieldCheck size={17} />
              <span>🛡️ Security & Audits</span>
              <span className="admin-count-pill green-pill">{audits.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'shortcuts' ? 'active' : ''}`}
              onClick={() => setActiveTab('shortcuts')}
              role="tab"
              style={{
                background: activeTab === 'shortcuts' ? 'linear-gradient(135deg, #FF7900, #E65100)' : undefined,
                color: activeTab === 'shortcuts' ? '#FFFFFF' : undefined,
                fontWeight: activeTab === 'shortcuts' ? 700 : undefined,
              }}
            >
              <Zap size={17} />
              <span>⚡ Admin Shortcuts</span>
            </button>
          </div>

          {activeTab !== 'backup' && activeTab !== 'shortcuts' && (
            <div className="admin-search-wrapper">
              <Search size={16} className="admin-search-icon" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="admin-search-input"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="search-clear-btn">
                  ×
                </button>
              )}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: ENROLLED MEMBERS & PET PARENTS */}
        {/* ========================================================================= */}
        {activeTab === 'members' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">Enrolled Pet Parents & Users</h2>
                <p className="admin-section-desc">
                  All signed-in community members, verified contact details, addresses, and pet ownership links.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                {nonIndianUsersCount > 0 && (
                  <button
                    type="button"
                    onClick={handlePurgeNonIndianUsers}
                    disabled={isPurgingNonIndian}
                    className="btn btn-sm"
                    style={{
                      background: 'rgba(239, 68, 68, 0.16)',
                      border: '1px solid rgba(239, 68, 68, 0.45)',
                      color: '#F87171',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                    title="Permanently remove and block all non-Indian accounts"
                  >
                    <span>🚫 Purge All Non-Indian Accounts ({nonIndianUsersCount})</span>
                  </button>
                )}
                <span className="results-count-badge">
                  Showing {filteredUsers.length} of {users.length} enrolled users
                </span>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="empty-state-card card">
                <Users size={44} className="empty-icon text-gray-400" />
                <h3>No Enrolled Members Found</h3>
                <p>{searchQuery ? `No users match "${searchQuery}".` : 'No users have enrolled yet.'}</p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>User / Parent</th>
                      <th>Email Contact</th>
                      <th>Phone</th>
                      <th>Location / District</th>
                      <th>Registered Pets</th>
                      <th>Joined Date</th>
                      <th>Last Login</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u, idx) => {
                      const profile = storageService.getOwnerProfileByUserId(u.id, u.email);
                      const userPet = storageService.getPetProfileByUserId(u.id);
                      const userReports = storageService.getReportsByOwner(u.id);
                      const phone = profile?.phone || u.phone || '';
                      const location = profile?.approximateArea || profile?.district || profile?.city || '-';

                      const residency = evaluateUserIndianResidency({
                        id: u.id,
                        email: u.email,
                        name: u.name,
                        phone,
                        location,
                        state: profile?.state,
                        district: profile?.district,
                        city: profile?.city,
                        approximateArea: profile?.approximateArea,
                        latitude: profile?.latitude,
                        longitude: profile?.longitude,
                        isAdmin: u.isAdmin || u.email?.toLowerCase() === 'jksurampudi5@gmail.com',
                      });

                      const isAdmin = u.isAdmin || u.email?.toLowerCase() === 'jksurampudi5@gmail.com';
                      const isNonIndian = residency.isNonIndian;
                      const phoneCheck = phone ? validateIndianPhoneNumber(phone) : { isValid: false };
                      const isVerifiedIndian = !isNonIndian && phoneCheck.isValid;

                      return (
                        <tr key={`${u.id}-${u.email || idx}`}>
                          <td>
                            <div className="user-identity-cell">
                              <div className="admin-avatar-circle">
                                {profile?.photo ? (
                                  <img src={profile.photo} alt={u.name} className="admin-avatar-img" />
                                ) : (
                                  <span>{u.name?.charAt(0).toUpperCase() || 'U'}</span>
                                )}
                              </div>
                              <div>
                                <strong className="user-name-text">{u.name}</strong>
                                <span className="user-id-subtext">ID: {u.id}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="contact-cell">
                              <a href={`mailto:${u.email}`} className="email-link">
                                <Mail size={13} />
                                <span>{u.email}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(u.email, 'Email')}
                                className="copy-icon-btn"
                                title="Copy email"
                              >
                                <Copy size={12} />
                              </button>
                            </div>
                          </td>
                          <td>
                            {phone ? (
                              <div className="contact-cell">
                                <a href={`tel:${phone}`} className="phone-link">
                                  <Phone size={13} />
                                  <span>{phone}</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(phone, 'Phone')}
                                  className="copy-icon-btn"
                                  title="Copy phone"
                                >
                                  <Copy size={12} />
                                </button>
                                {!isAdmin && (
                                  <span
                                    className={`indian-verify-badge ${isVerifiedIndian ? 'verified' : 'unverified'}`}
                                    title={isVerifiedIndian ? 'Valid Indian phone (+91)' : residency.reason}
                                  >
                                    {isVerifiedIndian ? '🇮🇳' : isNonIndian ? '⛔' : '⚠️'}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-400 non-indian-tag" title={residency.reason}>
                                {isNonIndian ? 'Non-Indian ⛔' : 'No phone ⚠️'}
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="location-cell">
                              <MapPin size={13} className={isNonIndian ? 'text-red-400' : 'text-terracotta'} />
                              <span style={isNonIndian ? { color: '#FCA5A5' } : undefined}>
                                {location}
                              </span>
                              {isNonIndian && (
                                <span
                                  className="non-indian-loc-tag"
                                  style={{ marginLeft: '4px', fontSize: '11px', color: '#F87171', fontWeight: 700 }}
                                  title={residency.reason}
                                >
                                  ⛔
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="pets-summary-cell">
                              {userPet ? (
                                <span className="pet-tag-badge">
                                  🐾 {userPet.name} ({userPet.breed})
                                </span>
                              ) : userReports.length > 0 ? (
                                <span className="pet-tag-badge">
                                  🐾 {userReports[0].dog.name}
                                </span>
                              ) : (
                                <span className="text-gray-400">None yet</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="date-cell">
                              <Calendar size={13} />
                              <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="date-cell">
                              {u.lastLoginAt ? (
                                <>
                                  <Clock size={13} />
                                  <span>{new Date(u.lastLoginAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                                </>
                              ) : (
                                <span className="text-gray-400">Never</span>
                              )}
                            </div>
                          </td>
                          <td>
                            {isAdmin ? (
                              <span className="role-badge admin-role">Admin 🛡️</span>
                            ) : isNonIndian ? (
                              <span className="role-badge non-indian-role" title={residency.reason}>Non-Indian ⛔</span>
                            ) : isVerifiedIndian ? (
                              <span className="role-badge member-role">Member 🇮🇳</span>
                            ) : (
                              <span className="role-badge unverified-role" title="No phone number — Indian status unverified">Member ⚠️</span>
                            )}
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id, u.name, u.email)}
                                className="admin-delete-btn"
                                title={isNonIndian ? `Block & Delete Non-Indian ${u.name}` : `Delete user ${u.name}`}
                                disabled={u.email?.toLowerCase() === 'jksurampudi5@gmail.com'}
                                style={isNonIndian ? { borderColor: '#EF4444', background: 'rgba(239, 68, 68, 0.22)' } : undefined}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ALL REGISTERED PETS */}
        {/* ========================================================================= */}
        {activeTab === 'pets' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">All Registered Community Pets</h2>
                <p className="admin-section-desc">
                  Master registry of dogs, distinguishing features, microchips, owner contact details, and safety status.
                </p>
              </div>
              <span className="results-count-badge">
                Showing {filteredPets.length} of {pets.length} pets
              </span>
            </div>

            {filteredPets.length === 0 ? (
              <div className="empty-state-card card">
                <PawPrint size={44} className="empty-icon text-gray-400" />
                <h3>No Registered Pets Found</h3>
                <p>{searchQuery ? `No pets match "${searchQuery}".` : 'No pet profiles registered yet.'}</p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Pet Photo & Name</th>
                      <th>Breed / Traits</th>
                      <th>Gender / Age / Size</th>
                      <th>Owner Contact</th>
                      <th>Safety Status</th>
                      <th>Quick Status Override</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPets.map((pet) => {
                      const linkedReport = reports.find(
                        (r) => r.dogId === pet.id || (r.dog && r.dog.name?.toLowerCase() === pet.name?.toLowerCase())
                      );
                      const isLost = linkedReport?.status === 'LOST';
                      const ownerProfile = storageService.getOwnerProfileByUserId(pet.ownerId);

                      return (
                        <tr key={pet.id}>
                          <td>
                            <div className="pet-identity-cell">
                              <img
                                src={pet.primaryPhoto || getDogPhotoUrl(pet, linkedReport || undefined)}
                                alt={pet.name}
                                className="admin-pet-thumb"
                                onError={handleDogImageError}
                              />
                              <div>
                                <strong className="pet-name-title">{pet.name}</strong>
                                <span className="pet-color-sub">{pet.color}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>
                              <strong>{pet.breed}</strong>
                              {pet.distinguishingMarks && (
                                <p className="pet-marks-text">
                                  <Sparkles size={11} className="text-amber-500 inline mr-1" />
                                  {pet.distinguishingMarks}
                                </p>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="attributes-stack">
                              <span className="attribute-pill">{pet.gender}</span>
                              <span className="attribute-pill">{pet.age}</span>
                              <span className="attribute-pill">{pet.size}</span>
                            </div>
                          </td>
                          <td>
                            <div>
                              <strong className="block text-sm">{ownerProfile?.fullName || 'Pet Parent'}</strong>
                              {ownerProfile?.phone && (
                                <a href={`tel:${ownerProfile.phone}`} className="phone-link text-xs">
                                  📞 {ownerProfile.phone}
                                </a>
                              )}
                              {ownerProfile?.email && (
                                <a href={`mailto:${ownerProfile.email}`} className="email-link text-xs block">
                                  ✉️ {ownerProfile.email}
                                </a>
                              )}
                            </div>
                          </td>
                          <td>
                            {isLost ? (
                              <StatusBadge status="LOST" size="sm" />
                            ) : (
                              <StatusBadge status="SAFE" size="sm" />
                            )}
                          </td>
                          <td>
                            {linkedReport ? (
                              <button
                                type="button"
                                onClick={() => handleToggleReportStatus(linkedReport.id, linkedReport.status)}
                                className={`btn btn-sm ${isLost ? 'btn-success-soft' : 'btn-danger-soft'}`}
                                title="Toggle pet status"
                              >
                                {isLost ? 'Mark Safe 🏡' : 'Mark Lost 🚨'}
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">Safe (No active alert)</span>
                            )}
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              {linkedReport && (
                                <Link
                                  to={`/dog/${linkedReport.id}`}
                                  className="btn btn-ghost btn-sm text-terracotta"
                                  title="View Live Flyer"
                                >
                                  <ExternalLink size={15} />
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeletePet(pet.id, pet.name)}
                                className="admin-delete-btn"
                                title="Delete pet profile"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: MISSING PET ALERTS & SOS MONITOR */}
        {/* ========================================================================= */}
        {activeTab === 'alerts' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">🚨 Active Missing Dog Alerts & Safety Status</h2>
                <p className="admin-section-desc">
                  Real-time missing pet emergency broadcast directory with instant WhatsApp SOS links and owner direct hotlines.
                </p>
              </div>
              <span className="results-count-badge red-badge">
                {missingReportsCount} Actively Missing • {safeReportsCount} Safe at Home
              </span>
            </div>

            {filteredReports.length === 0 ? (
              <div className="empty-state-card card">
                <AlertTriangle size={44} className="empty-icon text-red-500" />
                <h3>No Missing Pet Alerts</h3>
                <p>{searchQuery ? `No reports match "${searchQuery}".` : 'No lost dog reports found.'}</p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Dog Photo & Name</th>
                      <th>Last Seen Location</th>
                      <th>Lost Date / Time</th>
                      <th>Owner Emergency Contact</th>
                      <th>Sightings</th>
                      <th>WhatsApp SOS</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report) => {
                      const isLost = report.status === 'LOST';
                      const displayName = getDogDisplayName(report.dog, report);
                      const photoUrl = getDogPhotoUrl(report.dog, report);
                      const phone = report.contactMechanism?.safeContactPhone;
                      const email = report.contactMechanism?.safeContactEmail;

                      return (
                        <tr key={report.id} className={isLost ? 'row-alert-lost' : 'row-alert-safe'}>
                          <td>
                            <StatusBadge status={report.status} size="sm" />
                          </td>
                          <td>
                            <div className="pet-identity-cell">
                              <img
                                src={photoUrl}
                                alt={displayName}
                                className="admin-pet-thumb"
                                onError={handleDogImageError}
                              />
                              <div>
                                <strong className="pet-name-title">{displayName}</strong>
                                <span className="pet-color-sub">
                                  #{report.id.split('-').pop()} • {report.dog?.breed}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="location-cell">
                              <MapPin size={13} className="text-terracotta" />
                              <span>{report.lastKnownLocation || report.ownerApproximateLocation}</span>
                            </div>
                          </td>
                          <td>
                            <div className="date-cell">
                              <Calendar size={13} />
                              <span>
                                {report.dateLost} ({report.timeLost})
                              </span>
                            </div>
                          </td>
                          <td>
                            <div>
                              {phone ? (
                                <a href={`tel:${phone}`} className="phone-link text-xs font-bold block">
                                  📞 {phone}
                                </a>
                              ) : (
                                <span className="text-xs text-gray-400">No phone</span>
                              )}
                              {email && (
                                <a href={`mailto:${email}`} className="email-link text-xs block">
                                  ✉️ {email}
                                </a>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="sightings-count-badge">
                              <Eye size={12} />
                              <span>{report.sightingCount || 0} sightings</span>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => {
                                const { whatsappUrl, dashboardUrl } = generateWhatsAppSosMessage(
                                  report,
                                  report.dog,
                                  phone
                                );
                                if (navigator.clipboard) navigator.clipboard.writeText(dashboardUrl);
                                showToast('📲 WhatsApp SOS alert opened & Dashboard link copied!', 'success');
                                window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
                              }}
                              className="btn btn-whatsapp btn-sm"
                              style={{
                                backgroundColor: '#25D366',
                                color: '#FFFFFF',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                              }}
                              title="Broadcast SOS on WhatsApp"
                            >
                              <Share2 size={13} />
                              <span>WhatsApp</span>
                            </button>
                          </td>
                          <td>
                            <div className="table-actions-cell">
                              <button
                                type="button"
                                onClick={() => handleToggleReportStatus(report.id, report.status)}
                                className={`btn btn-sm ${isLost ? 'btn-success-soft' : 'btn-danger-soft'}`}
                                title={isLost ? 'Mark Safe at Home' : 'Mark Missing'}
                              >
                                {isLost ? <Check size={14} /> : <AlertTriangle size={14} />}
                                <span>{isLost ? 'Safe' : 'Lost'}</span>
                              </button>

                              <Link
                                to={`/dog/${report.id}`}
                                className="btn btn-ghost btn-sm text-terracotta"
                                title="View Public Flyer"
                              >
                                <ExternalLink size={15} />
                              </Link>

                              <button
                                type="button"
                                onClick={() => handleDeleteAlert(report.id, displayName)}
                                className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                                title="Delete Alert"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: COMMUNITY SIGHTINGS */}
        {/* ========================================================================= */}
        {activeTab === 'sightings' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">Community Sighting Reports & Leads</h2>
                <p className="admin-section-desc">
                  Log of community sightings submitted by volunteers and neighbors across neighborhoods.
                </p>
              </div>
              <span className="results-count-badge amber-badge">
                Showing {filteredSightings.length} of {sightings.length} sightings
              </span>
            </div>

            {filteredSightings.length === 0 ? (
              <div className="empty-state-card card">
                <Eye size={44} className="empty-icon text-amber-500" />
                <h3>No Sightings Recorded</h3>
                <p>{searchQuery ? `No sightings match "${searchQuery}".` : 'No community sightings have been submitted yet.'}</p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Dog Name / Report ID</th>
                      <th>Sighted Location</th>
                      <th>Date / Time</th>
                      <th>Reporter Details</th>
                      <th>Notes / Clues</th>
                      <th>Photo</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSightings.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.dogName || 'Lost Dog'}</strong>
                          <span className="block text-xs text-gray-500">#{s.reportId}</span>
                        </td>
                        <td>
                          <div className="location-cell">
                            <MapPin size={13} className="text-terracotta" />
                            <span>{s.location}</span>
                          </div>
                        </td>
                        <td>
                          <div className="date-cell">
                            <Calendar size={13} />
                            <span>
                              {s.date} at {s.time}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>{s.reporterName || 'Anonymous Volunteer'}</strong>
                            {s.reporterPhone && (
                              <a href={`tel:${s.reporterPhone}`} className="phone-link text-xs block">
                                📞 {s.reporterPhone}
                              </a>
                            )}
                            {s.reporterEmail && (
                              <a href={`mailto:${s.reporterEmail}`} className="email-link text-xs block">
                                ✉️ {s.reporterEmail}
                              </a>
                            )}
                          </div>
                        </td>
                        <td>
                          <p className="sighting-desc-cell">{s.description || 'No additional notes'}</p>
                        </td>
                        <td>
                          {s.photo ? (
                            <img src={s.photo} alt="Sighting" className="admin-sighting-thumb" />
                          ) : (
                            <span className="text-xs text-gray-400">No photo</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteSighting(s.id)}
                            className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                            title="Delete sighting"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB: COMMUNITY ADOPTION LISTINGS & MODERATION */}
        {/* ========================================================================= */}
        {activeTab === 'adoptions' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">🐾 Community Adoption Listings</h2>
                <p className="admin-section-desc">
                  Review, moderate, and manage user-posted adoption and rescue dogs. Any post or inappropriate entry can be permanently deleted by admin.
                </p>
              </div>
              <span className="admin-count-pill purple-pill">
                {filteredAdoptions.length} {filteredAdoptions.length === 1 ? 'Adoption Listing' : 'Adoption Listings'}
              </span>
            </div>

            {filteredAdoptions.length === 0 ? (
              <div className="admin-empty-state card">
                <HeartHandshake size={48} className="text-gray-300 mx-auto mb-3" />
                <h3>No Adoption Dogs Found</h3>
                <p>
                  {searchQuery
                    ? 'No adoption listings matched your search query.'
                    : 'No community adoption dogs posted yet. When users post rescue dogs for adoption, they will appear here with full deletion and moderation controls.'}
                </p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Dog & Breed</th>
                      <th>Caretaker Details</th>
                      <th>Location</th>
                      <th>Age & Gender</th>
                      <th>Status</th>
                      <th>Photos</th>
                      <th>Posted Date</th>
                      <th>Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdoptions.map((pet) => (
                      <tr key={pet.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={resolveGenericMediaUrl(pet.photo)}
                              alt={pet.petName}
                              style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{pet.petName}</div>
                              <div style={{ fontSize: '11px', color: '#94A3B8' }}>{pet.breed || 'Companion'} • {pet.size || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{maskAdoptionAgentName(pet.contactName)}</div>
                          {(pet.contactPhone || pet.rawContactPhone) && (
                            <div style={{ fontSize: '12px', color: '#CBD5E1', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Phone size={12} /> {maskPhoneNumber(pet.contactPhone || pet.rawContactPhone)}
                            </div>
                          )}
                          {(pet.contactEmail || pet.rawContactEmail) && (
                            <div style={{ fontSize: '11px', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Mail size={12} /> {maskEmail(pet.contactEmail || pet.rawContactEmail)}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontSize: '12px', color: '#CBD5E1' }}>
                            {pet.city ? `${pet.city}, ` : ''}
                            {pet.district ? `${pet.district}, ` : ''}
                            {pet.state || 'India'}
                          </div>
                        </td>
                        <td>
                          <span className="admin-table-tag">{pet.gender || 'Unknown'}</span>
                          {pet.age ? (
                            <span style={{ fontSize: '12px', color: '#94A3B8', marginLeft: '6px' }}>
                              {pet.age}
                            </span>
                          ) : null}
                        </td>
                        <td>
                          <span className={`admin-status-pill ${pet.status === 'AVAILABLE' ? 'status-safe' : 'status-lost'}`}>
                            {pet.status}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                            {pet.photos?.length ? `${pet.photos.length} photos` : '1 photo'}
                          </span>
                        </td>
                        <td style={{ fontSize: '11px', color: '#94A3B8' }}>
                          {new Date(pet.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdoptionPet(pet.id, pet.petName)}
                            className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                            title={`Delete adoption listing for ${pet.petName}`}
                          >
                            <Trash2 size={15} />
                            <span style={{ marginLeft: '4px', fontSize: '12px', fontWeight: 600 }}>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: USER APP SUGGESTIONS & FEEDBACK */}
        {/* ========================================================================= */}
        {activeTab === 'suggestions' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">💡 Community App Suggestions & Feedback</h2>
                <p className="admin-section-desc">
                  Real-time feature requests, UX improvements, and bug submissions submitted by users across the application.
                </p>
              </div>
              <span className="admin-count-pill amber-pill">
                {filteredSuggestions.length} {filteredSuggestions.length === 1 ? 'Suggestion' : 'Suggestions'}
              </span>
            </div>

            {filteredSuggestions.length === 0 ? (
              <div className="admin-empty-state card">
                <Lightbulb size={48} className="text-gray-300 mx-auto mb-3" />
                <h3>No Suggestions Found</h3>
                <p>
                  {searchQuery
                    ? 'No suggestions matched your search filter.'
                    : 'No suggestions submitted yet. When users submit ideas from the floating widget or navigation menu, they will show up here!'}
                </p>
              </div>
            ) : (
              <div className="admin-table-wrapper card">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Category</th>
                      <th>Suggestion / Idea</th>
                      <th>Rating</th>
                      <th>Submitted By</th>
                      <th>Page / Device</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSuggestions.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <select
                            value={s.status}
                            onChange={(e) =>
                              handleUpdateSuggestionStatus(s.id, e.target.value as AppSuggestion['status'])
                            }
                            className="select select-xs"
                            style={{
                              fontWeight: 700,
                              background: '#161A20',
                              border: '1px solid rgba(255,255,255,0.15)',
                              color:
                                s.status === 'COMPLETED'
                                  ? '#4ADE80'
                                  : s.status === 'PLANNED'
                                    ? '#60A5FA'
                                    : s.status === 'REVIEWED'
                                      ? '#C084FC'
                                      : '#FB923C',
                            }}
                          >
                            <option value="NEW">NEW</option>
                            <option value="REVIEWED">REVIEWED</option>
                            <option value="PLANNED">PLANNED</option>
                            <option value="COMPLETED">COMPLETED</option>
                          </select>
                        </td>
                        <td>
                          <span
                            className="admin-badge"
                            style={{
                              backgroundColor:
                                s.category === 'feature'
                                  ? 'rgba(234, 88, 12, 0.2)'
                                  : s.category === 'improvement'
                                    ? 'rgba(37, 99, 235, 0.2)'
                                    : s.category === 'ui_ux'
                                      ? 'rgba(147, 51, 234, 0.2)'
                                      : s.category === 'bug'
                                        ? 'rgba(239, 68, 68, 0.2)'
                                        : s.category === 'praise'
                                          ? 'rgba(236, 72, 153, 0.2)'
                                          : 'rgba(255, 255, 255, 0.08)',
                              color:
                                s.category === 'feature'
                                  ? '#FB923C'
                                  : s.category === 'improvement'
                                    ? '#93C5FD'
                                    : s.category === 'ui_ux'
                                      ? '#D8B4FE'
                                      : s.category === 'bug'
                                        ? '#FCA5A5'
                                        : s.category === 'praise'
                                          ? '#F472B6'
                                          : '#CBD5E1',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              fontSize: '0.72rem',
                            }}
                          >
                            {s.category}
                          </span>
                        </td>
                        <td style={{ maxWidth: '300px' }}>
                          <div style={{ fontWeight: 700, color: '#FFFFFF', marginBottom: '3px' }}>
                            {s.title}
                          </div>
                          <div style={{ fontSize: '0.85rem', color: '#CBD5E1', whiteSpace: 'pre-wrap' }}>
                            {s.description}
                          </div>
                          {s.screenshotData && (
                            <a
                              href={s.screenshotData}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="admin-suggestion-screenshot-link"
                            >
                              View attached screen snippet
                            </a>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={14}
                                fill={(s.rating || 0) >= star ? '#F59E0B' : 'none'}
                                stroke={(s.rating || 0) >= star ? '#F59E0B' : '#475569'}
                              />
                            ))}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#FFFFFF' }}>{s.userName || 'Anonymous'}</div>
                          {s.userEmail && <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{s.userEmail}</div>}
                          {s.userPhone && <div style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{s.userPhone}</div>}
                        </td>
                        <td>
                          <code style={{ fontSize: '0.78rem', background: 'rgba(255, 255, 255, 0.08)', color: '#CBD5E1', padding: '2px 6px', borderRadius: '4px' }}>
                            {s.pageUrl}
                          </code>
                          {s.deviceInfo && (
                            <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '2px' }}>
                              {s.deviceInfo}
                            </div>
                          )}
                        </td>
                        <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {new Date(s.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteSuggestion(s.id)}
                            className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                            title="Delete suggestion"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: CLOUD SYNC & DATA BACKUP */}
        {/* ========================================================================= */}
        {activeTab === 'backup' && (
          <div className="admin-tab-content">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-title">☁️ Firebase & Database Management</h2>
                <p className="admin-section-desc">
                  Firebase synchronization, full database export/import backups, and cross-platform integrity verification.
                </p>
              </div>
            </div>

            <div className="admin-backup-grid">
              {/* Card 1: Firebase status */}
              <div className="backup-panel-card card">
                <div className="panel-card-header">
                  <Cloud size={24} className="text-blue-600" />
                  <h3 className="panel-card-title">Firebase Sync</h3>
                </div>
                <p className="panel-card-text">
                  Firebase synchronizes authorized missing pet alerts, registrations, and sightings across devices.
                </p>

                <div className="cloud-relay-stats-box">
                  <div className="relay-stat-item">
                    <span className="stat-label">Cloud Backend:</span>
                    <span className="stat-val text-emerald-600 font-bold">⚡ Firebase Database</span>
                  </div>
                  <div className="relay-stat-item">
                    <span className="stat-label">Sync Status:</span>
                    <span className="stat-val text-emerald-600 font-bold">● Firebase configured</span>
                  </div>
                  <div className="relay-stat-item">
                    <span className="stat-label">Last Synchronized:</span>
                    <span className="stat-val">
                      {lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : 'Not synced in this session'}
                    </span>
                  </div>
                  <div className="relay-stat-item">
                    <span className="stat-label">Network:</span>
                    <span className="stat-val">{navigator.onLine ? 'Online' : 'Offline'}</span>
                  </div>
                </div>

                <LoadingButton
                  variant="primary"
                  size="md"
                  isLoading={isSyncing}
                  loadingText="Synchronizing with Firebase…"
                  icon={<RefreshCw size={16} />}
                  onClick={handleManualSync}
                  style={{ width: '100%' }}
                >
                  <span>Sync Firebase Now</span>
                </LoadingButton>
              </div>

              {/* Card 2: JSON Backup & Restore */}
              <div className="backup-panel-card card">
                <div className="panel-card-header">
                  <Download size={24} className="text-terracotta" />
                  <h3 className="panel-card-title">JSON Data Backup & Restore</h3>
                </div>
                <p className="panel-card-text">
                  Download a complete portable snapshot of the entire registry (members, pet profiles, missing reports, and sightings) or upload a backup file from a friend's device.
                </p>

                <div className="backup-actions-stack">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    disabled={isExporting}
                    className="btn btn-outline btn-block"
                  >
                    <Download size={16} />
                    <span>Download Full Backup JSON</span>
                  </button>

                  <label className="btn btn-secondary btn-block admin-import-label">
                    <Upload size={16} />
                    <span>{isImporting ? 'Importing File...' : 'Upload & Merge Backup JSON'}</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              {/* Card 3: Master Hard Reset */}
              <div className="backup-panel-card card" style={{ borderColor: 'rgba(239, 68, 68, 0.4)', background: 'rgba(239, 68, 68, 0.03)' }}>
                <div className="panel-card-header">
                  <Trash2 size={24} className="text-red-600" />
                  <h3 className="panel-card-title text-red-600">🚨 Master Hard Reset (All Data)</h3>
                </div>
                <p className="panel-card-text">
                  Permanently deletes all records simultaneously across <strong>Cloudinary</strong> (all images), <strong>Firestore</strong> (all cloud collections), and <strong>LocalStorage</strong> (all cached tables) in one single action.
                </p>
                <div className="backup-actions-stack">
                  <button
                    type="button"
                    onClick={handleMasterHardReset}
                    disabled={isWiping}
                    className="btn btn-outline btn-block"
                    style={{
                      borderColor: '#EF4444',
                      color: '#EF4444',
                      background: 'rgba(239, 68, 68, 0.1)',
                      fontWeight: 700,
                    }}
                  >
                    <Trash2 size={16} />
                    <span>{isWiping ? 'Wiping All Data Everywhere...' : 'Wipe All Data (Cloudinary + Firestore + Local)'}</span>
                  </button>
                </div>
              </div>

              {/* Card 4: Indian Policy Compliance & Purge */}
              <div className="backup-panel-card card" style={{ borderColor: 'rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.03)' }}>
                <div className="panel-card-header">
                  <Shield size={24} className="text-amber-600" />
                  <h3 className="panel-card-title text-amber-600">🇮🇳 Indian DPDP Act Compliance & User Audit</h3>
                </div>
                <p className="panel-card-text">
                  FindLostPuppy is exclusively for Indian pet parents. Audit and purge any user accounts or profiles that do not comply with Indian telecom standards (+91 10-digit mobile number) or Indian territorial jurisdiction.
                </p>
                <div className="backup-actions-stack">
                  <button
                    type="button"
                    onClick={handlePurgeNonIndianUsers}
                    disabled={isPurgingNonIndian}
                    className="btn btn-outline btn-block"
                    style={{
                      borderColor: '#D97706',
                      color: '#D97706',
                      background: 'rgba(245, 158, 11, 0.1)',
                      fontWeight: 600,
                    }}
                  >
                    <span>🇮🇳 {isPurgingNonIndian ? 'Auditing & Purging...' : 'Purge Non-Indian Users Now'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* ========================================================================= */}
        {/* TAB 8: SECURITY, SMS OTP VERIFICATIONS & USER ACTIVITY AUDIT LOG */}
        {/* ========================================================================= */}
        {activeTab === 'audits' && (
          <div className="admin-tab-content" style={{ marginTop: '1.5rem' }}>
            {/* Top Quota and Summary Banner */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '16px',
                marginBottom: '24px',
              }}
            >
              {/* Daily SMS Pool Card */}
              <div
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontWeight: 700 }}>
                    <Smartphone size={20} />
                    <span>Daily SMS Quota (Spark Tier)</span>
                  </div>
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      backgroundColor: smsQuota.remaining > 2 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: smsQuota.remaining > 2 ? '#059669' : '#dc2626',
                    }}
                  >
                    {smsQuota.remaining} SMS Remaining
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main, #0f172a)' }}>
                    {smsQuota.usedCount}
                  </span>
                  <span style={{ fontSize: '1rem', color: 'var(--text-muted, #64748b)', fontWeight: 600 }}>
                    / {smsQuota.maxLimit} SMS Used Today
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div
                  style={{
                    height: '8px',
                    width: '100%',
                    backgroundColor: 'rgba(148, 163, 184, 0.2)',
                    borderRadius: '999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${(smsQuota.usedCount / smsQuota.maxLimit) * 100}%`,
                      backgroundColor: smsQuota.usedCount >= 8 ? '#dc2626' : '#059669',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', marginTop: '8px', display: 'block' }}>
                  Resets every 24 hours at midnight. Protects your Spark project from exceeding free limits.
                </span>
              </div>

              {/* Verified Owners Metric Card */}
              <div
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', fontWeight: 700, marginBottom: '12px' }}>
                  <ShieldCheck size={20} />
                  <span>Authenticated Phone Owners</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color: '#2563eb' }}>
                    {audits.filter((a) => a.status === 'VERIFIED').length}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted, #64748b)', fontWeight: 600 }}>
                    Verified Pet Caretakers
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', display: 'block' }}>
                  Max 2 OTP tries per user per day enforced. Failed users locked out for 24 hours.
                </span>
              </div>

              {/* Security Lockouts Card */}
              <div
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ea580c', fontWeight: 700, marginBottom: '12px' }}>
                  <Ban size={20} />
                  <span>24-Hour Attempt Lockouts</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color: '#ea580c' }}>
                    {audits.filter((a) => a.status === 'LOCKED_OUT').length}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted, #64748b)', fontWeight: 600 }}>
                    Numbers Temporarily Locked
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)', display: 'block' }}>
                  Protects your 10-SMS daily pool from abusers and spam bots.
                </span>
              </div>
            </div>

            {/* Split Grid: Left = Phone Audits Table, Right = Live Activity Timeline */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '24px' }}>
              {/* Left Column: Phone Verification Audits */}
              <div
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Smartphone size={18} color="#059669" />
                      <span>Phone Verification Records</span>
                    </h3>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Track who requested OTP, their tries count, and verification state
                    </p>
                  </div>
                  {/* Status Filter */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {(['ALL', 'VERIFIED', 'PENDING', 'LOCKED_OUT'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAuditFilter(st)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '8px',
                          border: auditFilter === st ? '2px solid #059669' : '1px solid var(--border-color, #e2e8f0)',
                          backgroundColor: auditFilter === st ? 'rgba(5, 150, 105, 0.12)' : 'transparent',
                          color: auditFilter === st ? '#059669' : 'var(--text-muted)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAudits.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <ShieldCheck size={36} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No phone verification audits recorded yet.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filteredAudits.map((a) => (
                      <div
                        key={a.id}
                        style={{
                          padding: '14px 16px',
                          borderRadius: '12px',
                          border: '1px solid var(--border-color, #e2e8f0)',
                          backgroundColor: 'var(--bg-subtle, rgba(248, 250, 252, 0.6))',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '12px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong style={{ fontSize: '0.96rem', letterSpacing: '0.02em' }}>
                              +91 {a.phoneNumber}
                            </strong>
                            <span
                              style={{
                                padding: '2px 8px',
                                borderRadius: '999px',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                backgroundColor:
                                  a.status === 'VERIFIED'
                                    ? 'rgba(16, 185, 129, 0.15)'
                                    : a.status === 'LOCKED_OUT'
                                    ? 'rgba(239, 68, 68, 0.15)'
                                    : 'rgba(234, 179, 8, 0.15)',
                                color:
                                  a.status === 'VERIFIED'
                                    ? '#059669'
                                    : a.status === 'LOCKED_OUT'
                                    ? '#dc2626'
                                    : '#b45309',
                              }}
                            >
                              {a.status === 'VERIFIED' ? '🛡️ Verified' : a.status === 'LOCKED_OUT' ? '⛔ Locked Out (2/2)' : '⏳ Pending'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {a.userName ? <span>{a.userName} • </span> : null}
                            {a.userEmail ? <span>{a.userEmail} • </span> : null}
                            <span>{new Date(a.lastAttemptAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              backgroundColor: 'rgba(148, 163, 184, 0.15)',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            Attempts: {a.attemptsToday}/2
                          </span>
                          {a.notes ? (
                            <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                              {a.notes}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Live User Activity Stream */}
              <div
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Activity size={18} color="#2563eb" />
                      <span>Live User Activity Stream</span>
                    </h3>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Real-time audit trail: who is doing what across the platform
                    </p>
                  </div>
                  {/* Category Filter */}
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {(['ALL', 'AUTH', 'OTP', 'FLYER', 'ADOPTION'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActivityFilter(cat)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: activityFilter === cat ? '2px solid #2563eb' : '1px solid var(--border-color, #e2e8f0)',
                          backgroundColor: activityFilter === cat ? 'rgba(37, 99, 235, 0.12)' : 'transparent',
                          color: activityFilter === cat ? '#2563eb' : 'var(--text-muted)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredActivities.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <Activity size={36} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>No user activities logged yet.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '550px', overflowY: 'auto' }}>
                    {filteredActivities.map((act) => (
                      <div
                        key={act.id}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '12px',
                          border: '1px solid var(--border-color, #e2e8f0)',
                          backgroundColor: 'var(--bg-card, #ffffff)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                        }}
                      >
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            backgroundColor:
                              act.action.includes('OTP_VERIFIED') || act.action.includes('ADOPTION')
                                ? 'rgba(16, 185, 129, 0.15)'
                                : act.action.includes('LOCKED_OUT') || act.action.includes('VIOLATION')
                                ? 'rgba(239, 68, 68, 0.15)'
                                : 'rgba(37, 99, 235, 0.12)',
                            color:
                              act.action.includes('OTP_VERIFIED') || act.action.includes('ADOPTION')
                                ? '#059669'
                                : act.action.includes('LOCKED_OUT') || act.action.includes('VIOLATION')
                                ? '#dc2626'
                                : '#2563eb',
                          }}
                        >
                          {act.action.includes('AUTH') ? (
                            <Users size={16} />
                          ) : act.action.includes('OTP') ? (
                            <Smartphone size={16} />
                          ) : act.action.includes('FLYER') ? (
                            <Upload size={16} />
                          ) : act.action.includes('ADOPTION') ? (
                            <HeartHandshake size={16} />
                          ) : (
                            <Activity size={16} />
                          )}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-main, #0f172a)' }}>
                              {act.title}
                            </strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                              {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {act.details ? (
                            <p style={{ margin: '3px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {act.details}
                            </p>
                          ) : null}
                          {act.userName || act.userEmail ? (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                              By: {act.userName || act.userEmail}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 9: ADMIN SHORTCUTS, FLOWS, SPEC PDFS, SKILLS & SECURITY */}
        {/* ========================================================================= */}
        {activeTab === 'shortcuts' && (
          <AdminShortcuts embedded />
        )}
      </div>
    </div>
  );
};
