import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Camera,
  Upload,
  Download,
  X,
  MapPin,
  Heart,
  Landmark,
  Building2,
  Home,
  Navigation,
  Check,
  AlertCircle,
  Phone,
  User as UserIcon,
  Mail,
  ShieldCheck,
  Dog,
  Bone,
  Calendar,
  VenusAndMars,
  Ruler,
  FileText,
  Trash2,
  ChevronDown,
  Shield,
  Stethoscope,
  Eye,
  RefreshCw,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Edit3,
  CheckCircle2,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { phoneAuthService } from '../services/phoneAuthService';
import { activityAuditService } from '../services/activityAuditService';
import { PhoneVerificationModal } from '../components/PhoneVerificationModal';
import { storageBucketService, isUploadablePhoto, isCloudinaryUrl } from '../services/storageBucketService';
import { locationService } from '../services/locationService';
import { compressImage } from '../utils/imageCompressor';
import { DOG_AGE_OPTIONS, DOG_SIZE_OPTIONS } from '../data/dogBreeds';
import { getAllBreedItems } from '../utils/breedAssetHelper';
import { validateIndianPhoneNumber } from '../utils/phoneValidator';
import { maskPhoneNumber, maskEmail } from '../utils/privacyUtils';
import { BackButton } from '../components/ui/back-button';
import { PetProfileSelector, type SelectorOption } from '../components/PetProfileSelector';
import { AdoptionShareModal } from '../components/AdoptionShareModal';
import { PermissionRationaleModal } from '../components/PermissionRationaleModal';
import { useLocationDetection, type LocationDetectionResult } from '../hooks/useLocationDetection';
import { adoptionApiService } from '../services/adoptionApiService';
import type { DogGender, DogSize, AdoptionPet, LocationLocality, ExtractedPetItem } from '../types';
import './PetDetails.css';

export const AdoptionDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { showToast } = useToast();

  // Check if editing an existing adoption pet (only when explicitly provided via navigation state)
  const stateAdoptionPetId = (location.state as any)?.adoptionPetId;
  const existingAdoptionPet = useMemo(() => {
    if (stateAdoptionPetId) {
      return storageService.getAdoptionPetById(stateAdoptionPetId);
    }
    return undefined;
  }, [stateAdoptionPetId]);

  const isEditingExisting = Boolean(existingAdoptionPet?.id);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(user ? '/choice' : '/homepage');
    }
  };

  // Form State: Pet Details (Initially clean and empty; only filled from image or user entry)
  const [petName, setPetName] = useState(existingAdoptionPet?.petName || '');
  const [breed, setBreed] = useState(existingAdoptionPet?.breed || '');
  const [gender, setGender] = useState<DogGender | ''>(existingAdoptionPet?.gender || '');
  const [age, setAge] = useState(existingAdoptionPet?.age || '');
  const [size, setSize] = useState<DogSize | ''>(existingAdoptionPet?.size || '');
  const [description, setDescription] = useState(existingAdoptionPet?.description || '');
  const [healthNotes, setHealthNotes] = useState(existingAdoptionPet?.healthNotes || '');
  const [vaccinated, setVaccinated] = useState<boolean | null>(existingAdoptionPet?.vaccinated ?? null);
  const [dewormed, setDewormed] = useState<boolean | null>(existingAdoptionPet?.dewormed ?? null);
  const [spayedOrNeutered, setSpayedOrNeutered] = useState<boolean | null>(existingAdoptionPet?.spayedOrNeutered ?? null);

  // Form State: Photo
  const [photo, setPhoto] = useState<string>(existingAdoptionPet?.photo || '');
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State: Single Adoption Pet Photo

  // Form State: Adoption Poster / Flyer (synced with single pet photo)
  const [flyerPhoto, setFlyerPhoto] = useState<string>(existingAdoptionPet?.flyerPhoto || existingAdoptionPet?.photo || '');
  const [isFlyerLightboxOpen, setIsFlyerLightboxOpen] = useState(false);

  // Step Progression State: 1: Pet Details | 2: Caretaker Contact | 3: Pet Location
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  const handleProceedToStep2 = () => {
    if (!petName.trim()) {
      setErrorMsg('Please enter the pet name.');
      showToast('Please enter the pet name', 'error');
      return;
    }
    if (!breed.trim()) {
      setErrorMsg('Please select a dog breed.');
      showToast('Please select a dog breed', 'error');
      return;
    }
    if (!age.trim()) {
      setErrorMsg('Please select pet age / life stage.');
      showToast('Please select age', 'error');
      return;
    }
    if (!gender) {
      setErrorMsg('Please select gender.');
      showToast('Please select gender', 'error');
      return;
    }
    if (!size) {
      setErrorMsg('Please select approximate size.');
      showToast('Please select size', 'error');
      return;
    }
    setErrorMsg(null);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToStep3 = () => {
    if (!contactName.trim()) {
      setErrorMsg('Please enter caretaker name.');
      showToast('Please enter caretaker name', 'error');
      setIsEditingCaretaker(true);
      return;
    }
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (!contactPhone.trim() || cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit caretaker phone number.');
      showToast('Please enter a valid 10-digit phone number', 'error');
      setIsEditingCaretaker(true);
      return;
    }
    if (!contactEmail.trim()) {
      setErrorMsg('Please enter caretaker email address.');
      showToast('Please enter caretaker email address', 'error');
      setIsEditingCaretaker(true);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim())) {
      setErrorMsg('Please enter a valid email address (e.g. caretaker@example.com).');
      showToast('Please enter a valid email address', 'error');
      setIsEditingCaretaker(true);
      return;
    }
    if (!isPhoneVerified) {
      setErrorMsg('Please verify your caretaker mobile number via SMS OTP before continuing to Location.');
      showToast('Caretaker mobile verification is required to prevent fraudulent postings.', 'warning');
      setIsPhoneModalOpen(true);
      return;
    }
    setErrorMsg(null);
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ownerProfile = user ? storageService.getOwnerProfileByUserId(user.id, user.email) : null;
  const initialVerifiedPhone = ownerProfile?.isPhoneVerified
    ? ownerProfile.phone
    : (user?.phoneVerified ? user.phone : '');

  // Form State: Caretaker Contact Info (explicitly entered by user or loaded from existing listing/owner profile)
  const [contactName, setContactName] = useState(
    existingAdoptionPet?.contactName || ownerProfile?.fullName || user?.name || ''
  );
  const [contactPhone, setContactPhone] = useState(
    existingAdoptionPet?.contactPhone || initialVerifiedPhone || ownerProfile?.phone || user?.phone || ''
  );
  const [contactEmail, setContactEmail] = useState(
    existingAdoptionPet?.contactEmail || ownerProfile?.email || user?.email || ''
  );
  const [isPhoneVerified, setIsPhoneVerified] = useState<boolean>(() => {
    return Boolean(existingAdoptionPet?.isPhoneVerified || ownerProfile?.isPhoneVerified || user?.phoneVerified);
  });
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState<boolean>(false);
  const [isSendingCaretakerOtp, setIsSendingCaretakerOtp] = useState<boolean>(false);
  const [isEditingCaretaker, setIsEditingCaretaker] = useState<boolean>(() => {
    return !(existingAdoptionPet?.contactName && existingAdoptionPet?.contactPhone);
  });

  const handleTriggerCaretakerOtp = async () => {
    const phoneCheck = validateIndianPhoneNumber(contactPhone);
    if (!phoneCheck.isValid) {
      setErrorMsg(phoneCheck.error || 'Please enter a valid 10-digit Indian phone number.');
      showToast(phoneCheck.error || 'Please enter a valid 10-digit Indian phone number.', 'warning');
      return;
    }
    setIsSendingCaretakerOtp(true);
    try {
      const res = await phoneAuthService.sendOtp(phoneCheck.cleanDigits);
      if (res.success) {
        setIsPhoneModalOpen(true);
        showToast(res.message || 'OTP verification code sent via SMS!', 'info');
      } else {
        setErrorMsg(res.error || 'Failed to send SMS OTP.');
        showToast(res.error || 'Failed to send SMS OTP.', 'error');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error triggering SMS verification.');
    } finally {
      setIsSendingCaretakerOtp(false);
    }
  };

  const handleCaretakerOtpSuccess = (verifiedPhone: string) => {
    setIsPhoneVerified(true);
    setContactPhone(verifiedPhone);
    setErrorMsg(null);
    showToast(`Caretaker phone +91 ${verifiedPhone} verified successfully! 🛡️`, 'success');

    // Also sync to active user's owner profile if logged in
    if (user) {
      const p = storageService.getOwnerProfileByUserId(user.id, user.email);
      if (p) {
        const updated = {
          ...p,
          phone: verifiedPhone,
          isPhoneVerified: true,
          phoneVerifiedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        storageService.saveOwnerProfile(updated, false);
        authService.updateCurrentUser({ phone: verifiedPhone, phoneVerified: true });
      }
    }
  };

  // Form State: Location (initially empty; auto-detects and fills automatically, or prefilled if editing)
  const [state, setState] = useState(existingAdoptionPet?.state || '');
  const [district, setDistrict] = useState(existingAdoptionPet?.district || '');
  const [mandalOrMunicipality, setMandalOrMunicipality] = useState(existingAdoptionPet?.mandal || '');
  const [city, setCity] = useState(existingAdoptionPet?.village || existingAdoptionPet?.city || '');
  const [pinCode, setPinCode] = useState(existingAdoptionPet?.pinCode || '');
  const [latitude, setLatitude] = useState<number | undefined>(existingAdoptionPet?.latitude);
  const [longitude, setLongitude] = useState<number | undefined>(existingAdoptionPet?.longitude);

  // Interactive Selector Modals: 'breed' | 'age' | 'gender' | 'size' | 'medical' | null
  const [activeModal, setActiveModal] = useState<'breed' | 'age' | 'gender' | 'size' | 'medical' | null>(null);

  // Interactive Text Modals for Pet Details & Caretaker: 'name' | 'description' | 'healthNotes' | 'contactName' | 'contactPhone' | 'contactEmail' | 'pinCode' | null
  const [activeTextModal, setActiveTextModal] = useState<
    'name' | 'description' | 'healthNotes' | 'contactName' | 'contactPhone' | 'contactEmail' | 'pinCode' | null
  >(null);
  const [textModalValue, setTextModalValue] = useState('');

  // Location Selector Modals: 'state' | 'district' | 'mandal' | 'city' | null
  const [activeLocationModal, setActiveLocationModal] = useState<'state' | 'district' | 'mandal' | 'city' | null>(null);

  // Field Confidence State
  const [fieldConfidences, setFieldConfidences] = useState<Record<string, number>>({});

  // Location Hint & Permission Rationale State
  const [locationHint, setLocationHint] = useState<string>('');
  const [locationPermissionDenied, setLocationPermissionDenied] = useState<boolean>(false);
  const submissionIdRef = useRef<string>('');

  const [localities, setLocalities] = useState<LocationLocality[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Adoption Share Card Modal
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [createdOrUpdatedPet, setCreatedOrUpdatedPet] = useState<AdoptionPet | null>(null);

  // Reset Form: Clears all form fields, photos, and location
  const handleResetForm = () => {
    setCurrentStep(1);
    setPetName('');
    setBreed('');
    setGender('');
    setAge('');
    setSize('');
    setDescription('');
    setHealthNotes('');
    setVaccinated(null);
    setDewormed(null);
    setSpayedOrNeutered(null);
    setPhoto('');
    setFlyerPhoto('');
    setFieldConfidences({});
    setLocationHint('');
    setLocationPermissionDenied(false);
    submissionIdRef.current = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setState('');
    setDistrict('');
    setMandalOrMunicipality('');
    setCity('');
    setPinCode('');
    setLatitude(undefined);
    setLongitude(undefined);
    setLocalities([]);
    setErrorMsg(null);
    showToast('🔄 All adoption details and selections have been reset.', 'info');
  };

  // Load localities dynamically when district and mandal change
  useEffect(() => {
    let active = true;
    if (state && district && mandalOrMunicipality) {
      const distObj = locationService.getDistrict(state, district);
      if (distObj) {
        const subObj = locationService.getSubDistrict(distObj.districtCode, mandalOrMunicipality);
        if (subObj) {
          locationService
            .getLocalities(distObj.districtCode, subObj.subDistrictCode)
            .then((list) => {
              if (active) setLocalities(list);
            })
            .catch(() => {
              if (active) setLocalities([]);
            });
          return () => {
            active = false;
          };
        }
      }
    }
    return () => {
      active = false;
    };
  }, [state, district, mandalOrMunicipality]);

  // Options for Breed Selector (with images/avatars)
  const breedOptions: SelectorOption[] = useMemo(() => {
    return getAllBreedItems().map((b) => ({
      id: b.name,
      label: b.name,
      avatarUrl: b.avatarUrl,
      letter: b.letter,
    }));
  }, []);

  // Options for Age Selector
  const ageOptions: SelectorOption[] = useMemo(() => {
    return DOG_AGE_OPTIONS.map((opt) => ({
      id: opt,
      label: opt,
      icon: <Calendar size={18} />,
    }));
  }, []);

  // Options for Gender Selector
  const genderOptions: SelectorOption[] = useMemo(() => [
    { id: 'Male', label: 'Male', icon: <span style={{ fontSize: '18px', fontWeight: 'bold' }}>♂</span> },
    { id: 'Female', label: 'Female', icon: <span style={{ fontSize: '18px', fontWeight: 'bold' }}>♀</span> },
  ], []);

  // Options for Size Selector
  const sizeOptions: SelectorOption[] = useMemo(() => {
    return DOG_SIZE_OPTIONS.map((opt) => ({
      id: opt.value,
      label: opt.value,
      secondaryLabel: opt.label.replace(/^.* - /, ''),
      icon: <Ruler size={18} />,
    }));
  }, []);

  // Options for Location Selectors (Restricted to Telangana, Andhra Pradesh, and Karnataka)
  const stateOptions = useMemo(() => {
    return locationService.getAdoptionStates().map((s) => ({
      id: s.name,
      value: s.name,
      label: s.name,
      secondaryLabel: `${locationService.getDistricts(s.code).length} Districts`,
    }));
  }, []);

  const districtOptions = useMemo(() => {
    if (!state) return [];
    return locationService.getDistricts(state).map((d) => ({
      id: d.districtName,
      value: d.districtName,
      label: d.districtName,
      secondaryLabel: `${locationService.getSubDistricts(d.districtCode).length} Mandals/Taluks`,
    }));
  }, [state]);

  const mandalOptions = useMemo(() => {
    if (!district || !state) return [];
    return locationService.getSubDistricts(district, state).map((m) => ({
      id: m.subDistrictName,
      value: m.subDistrictName,
      label: m.subDistrictName,
    }));
  }, [district, state]);

  const villageOptions = useMemo(() => {
    if (!localities || localities.length === 0) {
      return city ? [{ id: city, value: city, label: city }] : [];
    }
    return localities.map((l) => ({
      id: l.localityName,
      value: l.localityName,
      label: l.localityName,
      secondaryLabel: l.localityType ? l.localityType.replace('_', ' ') : undefined,
    }));
  }, [localities, city]);

  // Open Text Modal (acts identically to PetDetails.tsx)
  const openTextModal = (
    field: 'name' | 'description' | 'healthNotes' | 'contactName' | 'contactPhone' | 'contactEmail' | 'pinCode'
  ) => {
    setActiveTextModal(field);
    if (field === 'name') setTextModalValue(petName);
    else if (field === 'description') setTextModalValue(description);
    else if (field === 'healthNotes') setTextModalValue(healthNotes);
    else if (field === 'contactName') setTextModalValue(contactName);
    else if (field === 'contactPhone') setTextModalValue(contactPhone);
    else if (field === 'contactEmail') setTextModalValue(contactEmail);
    else if (field === 'pinCode') setTextModalValue(pinCode);
  };

  // Track manual edits
  const markFieldEdited = (_field: string) => {
    // Manual entry mode active
  };

  const handleTextModalUpdate = () => {
    if (activeTextModal === 'name') {
      const trimmed = textModalValue.trim();
      setPetName(trimmed);
      markFieldEdited('petName');
    } else if (activeTextModal === 'description') {
      setDescription(textModalValue.trim());
      markFieldEdited('description');
    } else if (activeTextModal === 'healthNotes') {
      setHealthNotes(textModalValue.trim());
      markFieldEdited('healthNotes');
    } else if (activeTextModal === 'contactName') {
      setContactName(textModalValue.trim());
      markFieldEdited('contactName');
    } else if (activeTextModal === 'contactPhone') {
      setContactPhone(textModalValue.trim());
      markFieldEdited('contactPhone');
    } else if (activeTextModal === 'contactEmail') {
      setContactEmail(textModalValue.trim());
      markFieldEdited('contactEmail');
    } else if (activeTextModal === 'pinCode') {
      setPinCode(textModalValue.trim());
      markFieldEdited('pinCode');
    }
    setActiveTextModal(null);
  };

  // Helper for rendering AI-filled badges (Clean manual entry - no AI badges)
  const renderFieldAIBadge = (_fieldName: string) => null;

  // Handle Photo Upload
  const handlePhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP).', 'error');
      return;
    }

    try {
      setIsCompressing(true);
      const compressed = await compressImage(file, 1000, 1000, 0.85);
      setPhoto(compressed);
      setFlyerPhoto(compressed);
      markFieldEdited('photo');
      activityAuditService.logActivity(
        'FLYER_UPLOADED',
        'Pet adoption photo uploaded',
        `File: ${file.name || 'Image'} (${(file.size / 1024).toFixed(1)} KB)`
      );
      showToast('🐾 Pet image uploaded successfully!', 'success');
    } catch (err) {
      console.warn('Image compression error:', err);
      showToast('Could not process photo. Please try a different photo.', 'error');
    } finally {
      setIsCompressing(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setPhoto('');
    setFlyerPhoto('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Photo removed.', 'info');
  };


  // Auto-lookup postal pincode for village / mandal
  const resolvePinCodeForLocality = async (
    villageName: string,
    mandalName?: string,
    distName?: string
  ) => {
    if (!villageName) return;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(
        `https://api.postalpincode.in/postoffice/${encodeURIComponent(villageName.trim())}`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.Status === 'Success' && Array.isArray(data[0].PostOffice)) {
          const poList = data[0].PostOffice;
          const match =
            poList.find(
              (p: any) =>
                (distName && p.District?.toLowerCase() === distName.toLowerCase()) ||
                (mandalName && p.Block?.toLowerCase() === mandalName.toLowerCase())
            ) || poList[0];
          if (match?.Pincode) {
            setPinCode(match.Pincode);
          }
        }
      }
    } catch (err) {
      console.warn('Locality PIN lookup error:', err);
    }
  };

  // Location Detection using useLocationDetection hook (following Location.tsx component logic)
  const handleLocationDetected = useCallback(
    (result: LocationDetectionResult) => {
      const { geo, match, detectedState, detectedDistrict, detectedMandal, detectedCity, detectedPin } = result;

      setLatitude(geo.latitude);
      setLongitude(geo.longitude);

      const effectiveState = match?.state?.name || detectedState || state || 'Andhra Pradesh';
      const effectiveDistrict = match?.district?.districtName || detectedDistrict || district;
      const effectiveMandal = match?.subDistrict?.subDistrictName || detectedMandal || mandalOrMunicipality;
      const effectiveCity = match?.locality?.localityName || detectedCity || city;
      const effectivePin = detectedPin && /^\d{6}$/.test(detectedPin.trim()) ? detectedPin.trim() : pinCode;

      setState(effectiveState);
      if (effectiveDistrict) setDistrict(effectiveDistrict);
      if (effectiveMandal) setMandalOrMunicipality(effectiveMandal);
      if (effectiveCity) setCity(effectiveCity);
      if (effectivePin) setPinCode(effectivePin);
      setLocationPermissionDenied(false);

      showToast(`📍 Location detected: ${effectiveCity || effectiveMandal || effectiveDistrict || effectiveState}`, 'success');
    },
    [state, district, mandalOrMunicipality, city, pinCode, showToast]
  );

  const {
    detecting: isDetectingLocation,
    showPermissionRationaleModal,
    setShowPermissionRationaleModal,
    showPermissionBlockedModal,
    setShowPermissionBlockedModal,
    showTurnOnModal,
    setShowTurnOnModal,
    triggerDetectLocation,
    handlePermissionRationaleContinue,
    handleOpenLocationSettings,
  } = useLocationDetection({
    onSuccess: handleLocationDetected,
    onError: () => {
      setLocationPermissionDenied(true);
    },
  });

  // Submit Handler: Supports batch submissions for multi-pet posters & single pet submissions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    const finalPetName = petName.trim();

    // Validation
    const finalPhoto = photo || flyerPhoto;
    if (!finalPhoto) {
      const msg = 'Please upload a photo of the pet for adoption.';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }
    if (!finalPetName) {
      setErrorMsg('Please provide a name for the pet (e.g. Bella, Bruno, or Indie Puppy).');
      showToast('Please provide a name for the pet.', 'error');
      return;
    }
    if (!state || !district) {
      setErrorMsg('Please select State and District where the pet is available.');
      showToast('Please select State and District.', 'error');
      return;
    }
    if (!contactName.trim()) {
      setErrorMsg('Please enter the caretaker full name.');
      showToast('Caretaker name is required.', 'error');
      setCurrentStep(2);
      setIsEditingCaretaker(true);
      return;
    }
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (!contactPhone.trim() || cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit caretaker phone number.');
      showToast('Caretaker phone number is required.', 'error');
      setCurrentStep(2);
      setIsEditingCaretaker(true);
      return;
    }
    if (!contactEmail.trim()) {
      setErrorMsg('Please enter the caretaker email address.');
      showToast('Caretaker email address is required.', 'error');
      setCurrentStep(2);
      setIsEditingCaretaker(true);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim())) {
      setErrorMsg('Please enter a valid email address (e.g. caretaker@example.com).');
      showToast('Please enter a valid email address.', 'error');
      setCurrentStep(2);
      setIsEditingCaretaker(true);
      return;
    }
    if (!isPhoneVerified) {
      setErrorMsg('Caretaker phone verification is required before publishing. Please verify your mobile number via SMS OTP.');
      showToast('Caretaker phone verification is required to prevent fake listings.', 'warning');
      setCurrentStep(2);
      setIsPhoneModalOpen(true);
      return;
    }

    try {
      setIsSubmitting(true);
      const now = new Date().toISOString();
      const locationParts = [city, mandalOrMunicipality, district, state].filter(Boolean);
      const deduplicatedParts = locationParts.filter((item, index) => locationParts.indexOf(item) === index);
      const approxLocation = deduplicatedParts.join(', ');

      const listingGroupId = submissionIdRef.current || `ADOPT_GRP_${Date.now()}`;
      submissionIdRef.current = listingGroupId;


      // Sync active pet before packaging
      const currentPetItem: ExtractedPetItem = {
        petName: finalPetName,
        breed,
        gender: (gender as DogGender) || null,
        age: age.trim() || 'Young',
        size: (size as DogSize) || null,
        photo: finalPhoto,
        description: description.trim() || 'Friendly dog looking for a loving forever family.',
        healthNotes: healthNotes.trim() || '',
        vaccinated: typeof vaccinated === 'boolean' ? vaccinated : undefined,
        dewormed: typeof dewormed === 'boolean' ? dewormed : undefined,
        spayedOrNeutered: typeof spayedOrNeutered === 'boolean' ? spayedOrNeutered : undefined,
      };

      const petsToSaveList: ExtractedPetItem[] = [currentPetItem];

      // Prepare AdoptionPet records with strict duplicate prevention and upsert linking
      const existingMatchMap = new Map<string, AdoptionPet>();
      const savedPets: AdoptionPet[] = petsToSaveList.map((p, idx) => {
        const petNameToMatch = p.petName || finalPetName || 'Pet 1';
        const existingMatch =
          (isEditingExisting && existingAdoptionPet?.id && idx === 0 ? existingAdoptionPet : null) ||
          storageService.findMatchingAdoptionPet({
            id: p.id,
            userId: user?.id,
            petName: petNameToMatch,
            rawContactPhone: contactPhone.trim(),
            contactPhone: contactPhone.trim(),
            contactEmail: contactEmail.trim(),
            flyerPhoto: flyerPhoto || undefined,
            listingGroupId,
          });

        const petId = existingMatch?.id || `ADOPT-${Date.now()}-${idx}`;
        if (existingMatch) {
          existingMatchMap.set(petId, existingMatch);
        }

        return {
          id: petId,
          userId: user?.id || existingMatch?.userId,
          listingGroupId,
          petName: petNameToMatch,
          breed: p.breed || breed || 'Indie / Desi Dog',
          gender: (p.gender as DogGender) || (gender as DogGender) || 'Male',
          age: p.age || age || 'Young',
          size: (p.size as DogSize) || (size as DogSize) || 'Medium (10-25kg)',
          photo: p.photo || finalPhoto,
          photos: [p.photo || finalPhoto],
          flyerPhoto: flyerPhoto || existingMatch?.flyerPhoto || undefined,
          isFlyerUpload: Boolean(flyerPhoto || existingMatch?.flyerPhoto),
          description: p.description || description || 'Friendly dog looking for a loving forever family.',
          healthNotes: p.healthNotes || healthNotes || '',
          vaccinated: typeof p.vaccinated === 'boolean' ? p.vaccinated : (typeof vaccinated === 'boolean' ? vaccinated : false),
          dewormed: typeof p.dewormed === 'boolean' ? p.dewormed : (typeof dewormed === 'boolean' ? dewormed : false),
          spayedOrNeutered: typeof p.spayedOrNeutered === 'boolean' ? p.spayedOrNeutered : (typeof spayedOrNeutered === 'boolean' ? spayedOrNeutered : false),
          state,
          district,
          mandal: mandalOrMunicipality,
          village: city,
          city,
          pinCode,
          latitude,
          longitude,
          approximateLocation: approxLocation,
          locationHint: locationHint || undefined,
          contactName: contactName.trim(),
          contactPhone: maskPhoneNumber(contactPhone.trim()),
          contactEmail: contactEmail.trim() ? maskEmail(contactEmail.trim()) : '',
          rawContactPhone: contactPhone.trim(),
          rawContactEmail: contactEmail.trim(),
          isPhoneVerified: true,
          fieldConfidence: fieldConfidences,
          status: 'AVAILABLE',
          createdAt: existingMatch?.createdAt || existingAdoptionPet?.createdAt || now,
          updatedAt: now,
        };
      });

      // 1. Upload flyer to Cloudinary once for the entire adoption group (no duplicates)
      let finalCloudFlyer = flyerPhoto;
      const prevGroupFlyer = existingAdoptionPet?.flyerPhoto;
      if (flyerPhoto && isUploadablePhoto(flyerPhoto)) {
        try {
          const uploadedFlyer = await storageBucketService.uploadAdoptionFlyer(
            listingGroupId,
            flyerPhoto,
            prevGroupFlyer
          );
          if (uploadedFlyer) {
            if (prevGroupFlyer && prevGroupFlyer !== uploadedFlyer && isCloudinaryUrl(prevGroupFlyer)) {
              await storageBucketService.deleteMedia(prevGroupFlyer).catch(() => {});
            }
            finalCloudFlyer = uploadedFlyer;
            setFlyerPhoto(uploadedFlyer);
          }
        } catch (flyerErr) {
          console.warn('[Adoption] Flyer upload notice:', flyerErr);
        }
      }

      // 2. Upload individual pet photos once (SCD Type 1 - old photo purged if replaced)
      for (const petRecord of savedPets) {
        if (finalCloudFlyer && isCloudinaryUrl(finalCloudFlyer)) {
          petRecord.flyerPhoto = finalCloudFlyer;
        }

        const prevMatch = existingMatchMap.get(petRecord.id) || existingAdoptionPet;
        const prevPhoto = prevMatch?.photo;

        if (petRecord.photo && isUploadablePhoto(petRecord.photo)) {
          try {
            const cloudUrl = await storageBucketService.uploadAdoptionPetPhoto(
              petRecord.id,
              petRecord.photo,
              0,
              prevPhoto
            );
            if (cloudUrl) {
              if (prevPhoto && prevPhoto !== cloudUrl && isCloudinaryUrl(prevPhoto)) {
                await storageBucketService.deleteMedia(prevPhoto).catch(() => {});
              }
              petRecord.photo = cloudUrl;
              petRecord.photos = [cloudUrl];
            }
          } catch (photoErr) {
            console.warn('[Adoption] Pet photo upload notice:', photoErr);
          }
        } else if (!petRecord.photo && finalCloudFlyer) {
          petRecord.photo = finalCloudFlyer;
          petRecord.photos = [finalCloudFlyer];
        }

        // Save to local storage with final Cloudinary URLs
        storageService.addAdoptionPet(petRecord);
      }

      // 3. Save via backend API service / Firestore sync with final Cloudinary URLs (no re-uploads)
      await adoptionApiService.saveAdoptionListings({
        submissionId: listingGroupId,
        pets: savedPets,
        caretaker: {
          name: contactName.trim(),
          phone: contactPhone.trim(),
          email: contactEmail.trim(),
        },
        location: {
          state,
          district,
          mandal: mandalOrMunicipality,
          village: city,
          city,
          pinCode,
          latitude,
          longitude,
          locationHint: locationHint || undefined,
        },
        flyerPhoto: finalCloudFlyer || undefined,
        userId: user?.id,
      });

      const primarySaved = savedPets[0];
      setCreatedOrUpdatedPet(primarySaved);

      activityAuditService.logActivity(
        'ADOPTION_CREATED',
        `Adoption Pet Published: ${finalPetName}`,
        `Location: ${approxLocation || state}. Caretaker: ${contactName.trim()} (+91 ${contactPhone.trim()})`,
        { petId: primarySaved.id, listingGroupId, state, district }
      );

      const successMsg =
        savedPets.length > 1
          ? `🎉 All ${savedPets.length} pets saved for adoption! (Existing records updated, no duplicates created)`
          : `🎉 "${finalPetName}" adoption details updated successfully! (No duplicates created)`;

      showToast(successMsg, 'success');

      navigate('/homepage', {
        state: {
          tab: 'ADOPTION',
          adoptionSuccess: true,
          petName: primarySaved.petName,
          adoptionPetId: primarySaved.id,
        },
        replace: true,
      });
    } catch (err: any) {
      console.error('Failed to submit adoption pet:', err);
      setErrorMsg('Failed to save adoption pet details. Please try again.');
      showToast('Error submitting adoption details.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const medicalSummary = [
    vaccinated ? 'Vaccinated' : vaccinated === false ? 'Not Vaccinated' : null,
    dewormed ? 'Dewormed' : dewormed === false ? 'Not Dewormed' : null,
    spayedOrNeutered ? 'Neutered / Spayed' : null,
  ].filter(Boolean).join(' • ') || 'Select medical status';

  // SECURITY RESTRICTION: Block adoption portal for everyone
  const ADOPTION_TEMPORARILY_BLOCKED = true;

  if (ADOPTION_TEMPORARILY_BLOCKED) {
    return (
      <div className="onboarding-page onboarding-adoption-page">
        <div className="app-container onboarding-container" style={{ maxWidth: '640px', margin: '0 auto', paddingBottom: '3rem' }}>
          <section className="onboarding-card card owner-theme-card adoption-portal-blocked-card" style={{ border: '1.5px solid rgba(244, 114, 182, 0.4)', background: 'linear-gradient(180deg, #1C101A 0%, #100812 100%)', textAlign: 'center', padding: '2.5rem 1.5rem' }}>
            <div className="adoption-portal-blocked-icon-wrap" style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(236, 72, 153, 0.15)', border: '1.5px solid rgba(244, 114, 182, 0.4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', color: '#F472B6', boxShadow: '0 0 24px rgba(236, 72, 153, 0.25)' }}>
              <Lock size={38} />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <span className="adoption-security-tag-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '999px', background: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(248, 113, 113, 0.35)', color: '#FCA5A5', fontSize: '0.78rem', fontWeight: 700 }}>
                <Lock size={12} /> Restricted for Everyone
              </span>
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
              Adoption Portal Temporarily Restricted
            </h2>

            <p style={{ fontSize: '0.92rem', color: '#CBD5E1', lineHeight: '1.6', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
              For security reasons, data privacy, and animal welfare compliance, community adoption submissions are currently blocked for everyone.
            </p>

            <div style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(244, 114, 182, 0.25)', borderRadius: '14px', padding: '1rem', maxWidth: '440px', margin: '0 auto 1.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#F472B6', fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>
                <span className="adoption-status-pulsing-dot" />
                <span>Working on this soon</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#E2E8F0', lineHeight: '1.5' }}>
                We are actively developing verified rescue shelter partnerships with official compliance standards.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/homepage')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.75rem 1.6rem', borderRadius: '12px', background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)', border: 'none', color: '#FFFFFF', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 18px rgba(236, 72, 153, 0.35)' }}
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding-page onboarding-adoption-page">
      <div className="app-container onboarding-container" style={{ maxWidth: '640px', margin: '0 auto', paddingBottom: '3rem' }}>
        <section className="onboarding-card card owner-theme-card" style={{ border: '1.5px solid rgba(236, 72, 153, 0.35)', background: 'linear-gradient(180deg, #181119 0%, #0F0B10 100%)' }}>
          {/* TOP NAV BAR */}
          <div className="onboarding-top-nav-row">
            <div className="onboarding-top-nav-left">
              <BackButton
                onClick={handleBack}
                title="Go Back"
                aria-label="Go Back"
              />
            </div>
            <div className="section-card-title-block onboarding-top-nav-title">
              <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}>
                <Heart size={24} style={{ color: '#F472B6', fill: '#F472B6' }} />
                <span>Adoption Pet</span>
              </h1>
            </div>
            <button
              type="button"
              className="onboarding-exit-btn onboarding-top-nav-close"
              onClick={handleBack}
              aria-label="Cancel and return"
              title="Return to previous screen"
            >
              <X size={19} />
            </button>
          </div>

          <p style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', margin: '-0.3rem 0 1.25rem' }}>
            {isEditingExisting
              ? `Review or update adoption listing details for ${existingAdoptionPet?.petName || 'your pet'}.`
              : 'List a loving pet looking for a forever home. Adopters in your area can connect safely.'}
          </p>

          {errorMsg && (
            <div
              className="alert alert-error"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                marginBottom: '1rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#FCA5A5',
              }}
            >
              <AlertCircle size={18} />
              <span style={{ fontSize: '0.85rem' }}>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* 3-STEP PROGRESS HEADER */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.25rem', padding: '0 0.5rem' }}>
              {[
                { num: 1, label: '1. Pet Details' },
                { num: 2, label: '2. Caretaker' },
                { num: 3, label: '3. Location' },
              ].map((s) => {
                const isCurrent = currentStep === s.num;
                const isDone = currentStep > s.num;
                return (
                  <div
                    key={s.num}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: isDone ? 'pointer' : 'default',
                    }}
                    onClick={() => {
                      if (isDone) setCurrentStep(s.num as 1 | 2 | 3);
                    }}
                  >
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isCurrent
                          ? 'linear-gradient(135deg, #EC4899, #BE185D)'
                          : isDone
                          ? 'rgba(16, 185, 129, 0.25)'
                          : 'rgba(255, 255, 255, 0.08)',
                        border: isCurrent
                          ? '2px solid #F472B6'
                          : isDone
                          ? '1.5px solid #10B981'
                          : '1px solid rgba(255, 255, 255, 0.15)',
                        color: isCurrent ? '#FFFFFF' : isDone ? '#34D399' : '#94A3B8',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        boxShadow: isCurrent ? '0 0 12px rgba(236, 72, 153, 0.5)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {isDone ? <Check size={15} /> : s.num}
                    </div>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: isCurrent ? 700 : 500,
                        color: isCurrent ? '#F472B6' : isDone ? '#34D399' : '#64748B',
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 🐾 CONTAINER 1: 1. PET DETAILS */}
            {currentStep === 1 && (
              <div className="adoption-step-container">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(244, 114, 182, 0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Dog size={20} style={{ color: '#F472B6' }} />
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#FDF2F8' }}>
                      1. Pet Details
                    </h3>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        borderRadius: '8px',
                        color: '#CBD5E1',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '3px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                      title="Reset Form"
                    >
                      <RotateCcw size={11} /> Reset
                    </button>
                    <span style={{ fontSize: '0.72rem', color: '#F472B6', background: 'rgba(236,72,153,0.15)', border: '1px solid rgba(236,72,153,0.3)', padding: '2px 8px', borderRadius: '999px', fontWeight: 700 }}>
                      Step 1 of 3
                    </span>
                  </div>
                </div>

                {/* 📸 DEDICATED PET IMAGE COMPONENT (CLEAN MANUAL FLOW) */}
                <div className="adoption-dedicated-image-card">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handlePhotoFile}
                  />

                  {!photo ? (
                    <div
                      className="adoption-image-upload-dropzone"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="adoption-image-icon-badge">
                        <Dog size={28} />
                      </div>
                      <h4 className="adoption-image-upload-title">Dog / Pet Image</h4>
                      <p className="adoption-image-upload-desc">
                        Upload a clear photo of the dog(s) for adoption. Tap below to upload from your device or take a photo.
                      </p>
                      <div className="adoption-image-upload-actions">
                        <button
                          type="button"
                          className="adoption-image-btn primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                        >
                          <Upload size={16} />
                          <span>Upload Pet Image</span>
                        </button>
                        <button
                          type="button"
                          className="adoption-image-btn secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                        >
                          <Camera size={16} />
                          <span>Take Photo</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="adoption-image-preview-wrapper">
                      <div
                        className="adoption-image-preview-frame"
                        onClick={() => setIsFlyerLightboxOpen(true)}
                        title="View photo"
                      >
                        <img
                          src={photo}
                          alt={petName || 'Adoption Dog'}
                          className="adoption-image-preview-img"
                        />
                      </div>

                      <div className="adoption-image-toolbar centered">
                        <div className="adoption-image-buttons-group">
                          {/* VIEW BUTTON - OPENS POP-UP LIGHTBOX */}
                          <button
                            type="button"
                            className="adoption-toolbar-btn view-btn"
                            onClick={() => setIsFlyerLightboxOpen(true)}
                            title="View image in full-screen modal"
                            aria-label="View Dog Image"
                          >
                            <Eye size={15} />
                            <span>View</span>
                          </button>

                          {/* CHANGE BUTTON */}
                          <button
                            type="button"
                            className="adoption-toolbar-btn change-btn"
                            onClick={() => fileInputRef.current?.click()}
                            title="Change photo"
                            aria-label="Change Photo"
                          >
                            <Upload size={14} />
                            <span>Change</span>
                          </button>

                          {/* REMOVE BUTTON */}
                          <button
                            type="button"
                            className="adoption-toolbar-btn remove-btn"
                            onClick={handleRemovePhoto}
                            title="Remove photo"
                            aria-label="Remove Photo"
                          >
                            <Trash2 size={14} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {isCompressing && (
                    <div className="adoption-image-compressing-overlay">
                      <span>Optimizing image...</span>
                    </div>
                  )}
                </div>

                    {/* Pet Details Input Bars */}
                    <div className="pet-info-rows-container">
                      {/* ROW 1: Pet Name */}
                      <div
                        className="pet-info-row"
                        onClick={() => openTextModal('name')}
                      >
                        <div
                          className="pet-info-icon-tile"
                          style={{
                            background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))',
                            borderColor: 'rgba(244,114,182,0.4)',
                            color: '#F472B6',
                          }}
                        >
                          <Dog size={20} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Pet Name <span className="required-star" style={{ color: '#F472B6' }}>*</span>
                          </span>
                          <span className={`pet-info-value ${!petName ? 'placeholder' : ''}`}>
                            {petName || 'Enter pet name'}
                          </span>
                        </div>
                      </div>

                      {/* ROW 2: Breed */}
                      <div className="pet-info-row" onClick={() => setActiveModal('breed')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <Bone size={20} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Breed <span className="required-star" style={{ color: '#F472B6' }}>*</span>
                            {renderFieldAIBadge('breed')}
                          </span>
                          <span className={`pet-info-value ${!breed ? 'placeholder' : ''}`}>
                            {breed || 'Select breed'}
                          </span>
                        </div>
                        <div className="pet-info-action">
                          <ChevronDown size={18} />
                        </div>
                      </div>

                      {/* ROW 3: Age / Life Stage */}
                      <div className="pet-info-row" onClick={() => setActiveModal('age')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <Calendar size={19} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Age / Life Stage <span className="required-star" style={{ color: '#F472B6' }}>*</span>
                            {renderFieldAIBadge('age')}
                          </span>
                          <span className={`pet-info-value ${!age ? 'placeholder' : ''}`}>
                            {age || 'Select age'}
                          </span>
                        </div>
                        <div className="pet-info-action">
                          <ChevronDown size={18} />
                        </div>
                      </div>

                      {/* ROW 4: Gender */}
                      <div className="pet-info-row" onClick={() => setActiveModal('gender')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <VenusAndMars size={19} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Gender <span className="required-star" style={{ color: '#F472B6' }}>*</span>
                            {renderFieldAIBadge('gender')}
                          </span>
                          <span className={`pet-info-value ${!gender ? 'placeholder' : ''}`}>
                            {gender || 'Select Gender'}
                          </span>
                        </div>
                        <div className="pet-info-action">
                          <ChevronDown size={18} />
                        </div>
                      </div>

                      {/* ROW 5: Size Category */}
                      <div className="pet-info-row" onClick={() => setActiveModal('size')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <Ruler size={19} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Approximate Size <span className="required-star" style={{ color: '#F472B6' }}>*</span>
                            {renderFieldAIBadge('size')}
                          </span>
                          <span className={`pet-info-value ${!size ? 'placeholder' : ''}`}>
                            {size || 'Select size'}
                          </span>
                        </div>
                        <div className="pet-info-action">
                          <ChevronDown size={18} />
                        </div>
                      </div>

                      {/* ROW 6: Medical & Vaccination Status */}
                      <div className="pet-info-row" onClick={() => setActiveModal('medical')}>
                        <div
                          className="pet-info-icon-tile"
                          style={{
                            background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))',
                            borderColor: 'rgba(244,114,182,0.4)',
                            color: '#F472B6',
                          }}
                        >
                          <ShieldCheck size={20} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Medical & Care Status
                            {renderFieldAIBadge('vaccinated')}
                          </span>
                          <span className={`pet-info-value ${!vaccinated && !dewormed && !spayedOrNeutered ? 'placeholder' : ''}`}>
                            {medicalSummary}
                          </span>
                        </div>
                        <div className="pet-info-action">
                          <ChevronDown size={18} />
                        </div>
                      </div>

                      {/* ROW 7: About Pet / Adoption Story */}
                      <div className="pet-info-row" onClick={() => openTextModal('description')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <FileText size={19} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            About Pet / Adoption Story
                            {renderFieldAIBadge('description')}
                          </span>
                          <span className={`pet-info-value ${!description ? 'placeholder' : ''}`}>
                            {description || 'Tell adopters about pet temperament, habits...'}
                          </span>
                        </div>
                      </div>

                      {/* ROW 8: Health Notes */}
                      <div className="pet-info-row" onClick={() => openTextModal('healthNotes')}>
                        <div className="pet-info-icon-tile" style={{ background: 'linear-gradient(145deg, rgba(236,72,153,0.3), rgba(190,24,93,0.2))', borderColor: 'rgba(244,114,182,0.4)', color: '#F472B6' }}>
                          <Stethoscope size={19} />
                        </div>
                        <div className="pet-info-content">
                          <span className="pet-info-label">
                            Health & Medical Notes (Optional)
                            {renderFieldAIBadge('healthNotes')}
                          </span>
                          <span className={`pet-info-value ${!healthNotes ? 'placeholder' : ''}`}>
                            {healthNotes || 'Any special diet, treatments, or health needs'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Step 1 Action Button */}
                    <div style={{ marginTop: '1.5rem' }}>
                      <button
                        type="button"
                        onClick={handleProceedToStep2}
                        style={{
                          width: '100%',
                          padding: '0.92rem 1.25rem',
                          borderRadius: '16px',
                          background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
                          border: 'none',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.98rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          boxShadow: '0 4px 18px rgba(236, 72, 153, 0.42)',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <span>Continue to Caretaker Contact Information</span>
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {/* 📞 CONTAINER 2: 2. CARETAKER CONTACT INFORMATION */}
                {currentStep === 2 && (
                  <div className="adoption-step-container">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(244, 114, 182, 0.2)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <UserIcon size={20} style={{ color: '#F472B6' }} />
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#FDF2F8' }}>
                          2. Caretaker Contact Information
                        </h3>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#10B981', background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', padding: '2px 8px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Shield size={11} /> Masked for Privacy
                      </span>
                    </div>

                    {/* Rescuer Legal & Privacy Protection Notice */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '8px',
                        padding: '0.65rem 0.85rem',
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(52, 211, 153, 0.28)',
                        borderRadius: '10px',
                        fontSize: '0.74rem',
                        color: '#6EE7B7',
                        lineHeight: 1.4,
                        marginBottom: '1rem',
                      }}
                    >
                      <ShieldCheck size={16} style={{ color: '#34D399', flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ display: 'block', color: '#34D399', marginBottom: '2px' }}>
                          AWBI Safe Adoption & Rescuer Privacy Protection
                        </strong>
                        <span>
                          To prevent unauthorized commercial breeding and protect rescuer privacy, your personal phone and email will be permanently masked (+91 ••••• ••14). Adopters can only see your authorized locality for in-person adoption verification.
                        </span>
                      </div>
                    </div>

                    {!isEditingCaretaker && contactName && contactPhone ? (
                      <div className="owner-profile-view-wrap" style={{ marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                        <div className="owner-view-details-card adoption-theme-card">
                          <div className="owner-view-row">
                            <div className="owner-view-icon-badge adoption-pink-badge">
                              <UserIcon size={20} />
                            </div>
                            <div className="owner-view-data">
                              <span className="owner-view-label">Name</span>
                              <span className="owner-view-value">{contactName}</span>
                            </div>
                          </div>

                          <div className="owner-view-row">
                            <div className="owner-view-icon-badge adoption-pink-badge">
                              <Phone size={20} />
                            </div>
                            <div className="owner-view-data">
                              <span className="owner-view-label">Phone Number</span>
                              <div className="owner-view-phone-row" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                <span className="owner-view-value">
                                  {validateIndianPhoneNumber(contactPhone).isValid
                                    ? `+91 ${validateIndianPhoneNumber(contactPhone).cleanDigits}`
                                    : (contactPhone ? `+91 ${contactPhone}` : 'Not provided')}
                                </span>
                                {contactPhone && isPhoneVerified ? (
                                  <span
                                    className="owner-view-verified-pill"
                                    style={{
                                      backgroundColor: 'rgba(34, 197, 94, 0.15)',
                                      color: '#16a34a',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '3px 8px',
                                      borderRadius: '999px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                    }}
                                  >
                                    <ShieldCheck size={13} />
                                    <span>Verified Caretaker 🛡️</span>
                                  </span>
                                ) : contactPhone && validateIndianPhoneNumber(contactPhone).isValid ? (
                                  <button
                                    type="button"
                                    onClick={handleTriggerCaretakerOtp}
                                    disabled={isSendingCaretakerOtp}
                                    style={{
                                      padding: '3px 10px',
                                      borderRadius: '999px',
                                      backgroundColor: 'rgba(244, 114, 182, 0.12)',
                                      color: '#db2777',
                                      border: '1px solid rgba(244, 114, 182, 0.35)',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                    }}
                                  >
                                    {isSendingCaretakerOtp ? <RefreshCw size={12} className="animate-spin" /> : <ShieldAlert size={12} />}
                                    <span>Verify via OTP</span>
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          {contactEmail && (
                            <div className="owner-view-row">
                              <div className="owner-view-icon-badge adoption-pink-badge">
                                <Mail size={20} />
                              </div>
                              <div className="owner-view-data">
                                <span className="owner-view-label">Email Address</span>
                                <span className="owner-view-value">{contactEmail}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                          <button
                            type="button"
                            onClick={() => setIsEditingCaretaker(true)}
                            className="owner-modify-btn adoption-modify-btn"
                          >
                            <Edit3 size={16} />
                            <span>Modify Details</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="owner-combined-fields" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                        {/* Name input */}
                        <div className="owner-modern-form-group">
                          <label className="owner-modern-label" htmlFor="adoption-caretaker-name">
                            <span>Name</span>
                            <span className="required-tag" style={{ color: '#F472B6', marginLeft: '3px' }}>*</span>
                          </label>
                          <div className="owner-modern-input-wrapper adoption-modern-input-wrapper">
                            <div className="owner-input-icon-prefix">
                              <UserIcon size={18} />
                            </div>
                            <input
                              id="adoption-caretaker-name"
                              type="text"
                              required
                              className="owner-modern-input"
                              placeholder="e.g. Jaya Krishna"
                              value={contactName}
                              onChange={(e) => setContactName(e.target.value)}
                            />
                          </div>
                        </div>

                        {/* Phone input */}
                        <div className="owner-modern-form-group">
                          <label className="owner-modern-label" htmlFor="adoption-caretaker-phone">
                            <span>Phone Number</span>
                            <span className="required-tag" style={{ color: '#F472B6', marginLeft: '3px' }}>*</span>
                          </label>
                          <div className={`owner-modern-input-wrapper adoption-modern-input-wrapper ${contactPhone && contactPhone.length === 10 && !validateIndianPhoneNumber(contactPhone).isValid ? 'input-error' : ''}`}>
                            <div className="owner-input-badge-prefix">
                              <span>+91</span>
                            </div>
                            <input
                              id="adoption-caretaker-phone"
                              type="tel"
                              required
                              className="owner-modern-input"
                              placeholder="98765 43210"
                              value={contactPhone.replace(/^\+?91/, '').trim()}
                              maxLength={10}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                setContactPhone(val);
                                if (val !== ownerProfile?.phone || !ownerProfile?.isPhoneVerified) {
                                  setIsPhoneVerified(false);
                                }
                              }}
                            />
                          </div>
                          {isPhoneVerified ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a', fontSize: '0.82rem', fontWeight: 700, marginTop: '0.45rem' }}>
                              <ShieldCheck size={15} />
                              <span>Verified Caretaker Mobile (+91 {contactPhone}) 🛡️</span>
                            </div>
                          ) : contactPhone.trim().length === 10 && validateIndianPhoneNumber(contactPhone).isValid ? (
                            <div style={{ marginTop: '0.65rem', padding: '10px 14px', borderRadius: '12px', backgroundColor: 'rgba(244, 114, 182, 0.08)', border: '1px solid rgba(244, 114, 182, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main, #0f172a)', fontSize: '0.82rem', fontWeight: 600 }}>
                                <ShieldAlert size={15} style={{ color: '#db2777' }} />
                                <span>SMS OTP verification required for pet adoption</span>
                              </div>
                              <button
                                type="button"
                                onClick={handleTriggerCaretakerOtp}
                                disabled={isSendingCaretakerOtp}
                                style={{
                                  padding: '6px 14px',
                                  borderRadius: '8px',
                                  backgroundColor: '#db2777',
                                  color: '#ffffff',
                                  border: 'none',
                                  fontSize: '0.82rem',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  cursor: 'pointer',
                                }}
                              >
                                {isSendingCaretakerOtp ? <RefreshCw size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
                                <span>Verify via SMS OTP</span>
                              </button>
                            </div>
                          ) : (
                            <span className="form-hint" style={{ marginTop: '0.35rem', display: 'block', fontSize: '0.78rem', color: '#94A3B8' }}>
                              Protected with privacy masking on public listings.
                            </span>
                          )}
                        </div>

                        {/* Email input */}
                        <div className="owner-modern-form-group">
                          <label className="owner-modern-label" htmlFor="adoption-caretaker-email">
                            <span>Email Address</span>
                            <span className="required-tag" style={{ color: '#F472B6', marginLeft: '3px' }}>*</span>
                          </label>
                          <div className="owner-modern-input-wrapper adoption-modern-input-wrapper">
                            <div className="owner-input-icon-prefix">
                              <Mail size={18} />
                            </div>
                            <input
                              id="adoption-caretaker-email"
                              type="email"
                              required
                              className="owner-modern-input"
                              placeholder="e.g. caretaker@example.com"
                              value={contactEmail}
                              onChange={(e) => setContactEmail(e.target.value)}
                            />
                          </div>
                        </div>

                        {/* Save Caretaker Details action button to toggle into view mode */}
                        {contactName.trim() && contactPhone.trim().length === 10 && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (!contactName.trim()) {
                                  showToast('Please enter caretaker name', 'error');
                                  return;
                                }
                                if (!validateIndianPhoneNumber(contactPhone).isValid) {
                                  showToast('Please enter a valid 10-digit phone number', 'error');
                                  return;
                                }
                                setIsEditingCaretaker(false);
                              }}
                              className="adoption-save-details-btn"
                            >
                              <Check size={16} />
                              <span>Save Caretaker Details</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}


                    {/* Step 2 Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.5rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setCurrentStep(1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{
                          flex: 1,
                          padding: '0.9rem 1rem',
                          borderRadius: '16px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: '1.5px solid rgba(255, 255, 255, 0.16)',
                          color: '#E2E8F0',
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleProceedToStep3}
                        style={{
                          flex: 2,
                          padding: '0.9rem 1.25rem',
                          borderRadius: '16px',
                          background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
                          border: 'none',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.96rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          boxShadow: '0 4px 18px rgba(236, 72, 153, 0.42)',
                        }}
                      >
                        <span>Continue to Pet Location</span>
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </div>
                )}

                {/* 📍 CONTAINER 3: 3. PET LOCATION */}
                {currentStep === 3 && (
                  <div className="adoption-step-container">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(244, 114, 182, 0.2)' }}>
                      <MapPin size={20} style={{ color: '#F472B6' }} />
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#FDF2F8' }}>
                        3. Pet Location
                      </h3>
                    </div>

                    {/* Centered Detect Location Button */}
                    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: '1.25rem' }}>
                      <button
                        type="button"
                        onClick={() => triggerDetectLocation()}
                        disabled={isDetectingLocation}
                        className="adoption-detect-location-btn"
                      >
                        <Navigation size={14} className={isDetectingLocation ? 'spin' : ''} />
                        <span>{isDetectingLocation ? 'Detecting Location...' : 'Detect Location'}</span>
                      </button>
                    </div>

                    {/* Location Permission Denied Warning Banner */}
                    {locationPermissionDenied && (
                      <div className="adoption-permission-denied-banner">
                        <AlertCircle size={16} style={{ flexShrink: 0, color: '#F59E0B' }} />
                        <span>Location permission is off. Please select manually.</span>
                      </div>
                    )}

                    {/* Poster Location Hint Banner */}
                    {locationHint && (
                      <div className="poster-location-hint-banner">
                        <MapPin size={18} style={{ color: '#FF7900', flexShrink: 0 }} />
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.86rem', color: '#FFFFFF', marginBottom: '2px' }}>
                            Poster mentions: {locationHint}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: '#E2E8F0', opacity: 0.9 }}>
                            Select your State and District below to confirm the adoption area, or tap Detect Location.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 2×2 Location Grid */}
                    <div className="loc-grid-2x2">
                      {/* 1. STATE SQUARE */}
                      <button
                        type="button"
                        className="loc-grid-square loc-gsq-state"
                        onClick={() => setActiveLocationModal('state')}
                        title="Click to select State"
                      >
                        <div className="loc-gsq-top">
                          <div className="loc-gsq-icon">
                            <Landmark size={20} />
                          </div>
                          <span className="loc-gsq-label">State</span>
                        </div>
                        <div className="loc-gsq-value-wrap">
                          <strong className="loc-gsq-value">{state || <span className="loc-gsq-placeholder">Select State</span>}</strong>
                        </div>
                      </button>

                      {/* 2. DISTRICT SQUARE */}
                      <button
                        type="button"
                        className="loc-grid-square loc-gsq-district"
                        onClick={() => setActiveLocationModal('district')}
                        title="Click to select District"
                      >
                        <div className="loc-gsq-top">
                          <div className="loc-gsq-icon">
                            <Building2 size={20} />
                          </div>
                          <span className="loc-gsq-label">District</span>
                        </div>
                        <div className="loc-gsq-value-wrap">
                          <strong className="loc-gsq-value">
                            {district || <span className="loc-gsq-placeholder">Select District</span>}
                          </strong>
                        </div>
                      </button>

                      {/* 3. MANDAL SQUARE */}
                      <button
                        type="button"
                        className="loc-grid-square loc-gsq-mandal"
                        onClick={() => setActiveLocationModal('mandal')}
                        title="Click to select Mandal"
                      >
                        <div className="loc-gsq-top">
                          <div className="loc-gsq-icon">
                            <MapPin size={20} />
                          </div>
                          <span className="loc-gsq-label">Mandal</span>
                        </div>
                        <div className="loc-gsq-value-wrap">
                          <strong className="loc-gsq-value">
                            {mandalOrMunicipality || <span className="loc-gsq-placeholder">Select Mandal</span>}
                          </strong>
                        </div>
                      </button>

                      {/* 4. VILLAGE / LOCALITY SQUARE */}
                      <button
                        type="button"
                        className="loc-grid-square loc-gsq-home"
                        onClick={() => setActiveLocationModal('city')}
                        title="Click to select Village / Locality"
                      >
                        <div className="loc-gsq-top">
                          <div className="loc-gsq-icon">
                            <Home size={20} />
                          </div>
                          <span className="loc-gsq-label">Village / Locality</span>
                        </div>
                        <div className="loc-gsq-value-wrap">
                          <strong className="loc-gsq-value">
                            {city || <span className="loc-gsq-placeholder">Select Village</span>}
                          </strong>
                          <span
                            className="loc-gsq-pin-pill"
                            onClick={(e) => {
                              e.stopPropagation();
                              openTextModal('pinCode');
                            }}
                            title="Click to edit PIN Code"
                          >
                            <MapPin size={11} style={{ opacity: 0.85 }} />
                            <span>{pinCode ? `PIN ${pinCode}` : 'PIN Code'}</span>
                          </span>
                        </div>
                      </button>
                    </div>

                    {/* Step 3 Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.5rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setCurrentStep(2);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{
                          flex: 1,
                          padding: '0.9rem 1rem',
                          borderRadius: '16px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: '1.5px solid rgba(255, 255, 255, 0.16)',
                          color: '#E2E8F0',
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                          flex: 2,
                          padding: '0.9rem 1.25rem',
                          borderRadius: '16px',
                          background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
                          border: 'none',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.98rem',
                          cursor: isSubmitting ? 'wait' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          boxShadow: '0 4px 18px rgba(236, 72, 153, 0.45)',
                          opacity: isSubmitting ? 0.7 : 1,
                        }}
                      >
                        {isSubmitting ? (
                          <>
                            <RefreshCw size={18} className="animate-spin" />
                            <span>Saving Adoption Pet...</span>
                          </>
                        ) : (
                          <>
                            <Heart size={18} style={{ fill: '#FFFFFF' }} />
                            <span>{isEditingExisting ? 'Save & Update Adoption Pet' : 'Complete & Post for Adoption'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', marginTop: '1rem' }}>
                      <button
                        type="button"
                        onClick={handleBack}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'rgba(255, 255, 255, 0.65)',
                          fontSize: '0.86rem',
                          cursor: 'pointer',
                          padding: '0.3rem',
                        }}
                      >
                        Cancel and go back
                      </button>

                      {isEditingExisting && (
                        <button
                          type="button"
                          onClick={() => {
                            navigate('/adoption-details', { state: { isNew: true }, replace: true });
                            setPetName('');
                            setPhoto('');
                            setDescription('');
                            setHealthNotes('');
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#F472B6',
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                            padding: '0.2rem',
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                          }}
                        >
                          + Post a new / different pet for adoption instead
                        </button>
                      )}
                    </div>
                  </div>
                )}
          </form>
        </section>
      </div>

      {/* POPUP SELECTORS (SAME COMPONENT & MODALS USED IN PET DETAILS) */}

      {/* 1. Breed Selector Popup */}
      <PetProfileSelector
        isOpen={activeModal === 'breed'}
        onClose={() => setActiveModal(null)}
        title="Select Dog Breed"
        options={breedOptions}
        selectedValue={breed}
        onSelect={(val) => {
          setBreed(val);
          markFieldEdited('breed');
        }}
        searchable={true}
        searchPlaceholder="Search breeds (e.g. Indie, Golden, Lab)..."
        theme="pink"
      />

      {/* 2. Age Selector Popup */}
      <PetProfileSelector
        isOpen={activeModal === 'age'}
        onClose={() => setActiveModal(null)}
        title="Select Age / Life Stage"
        options={ageOptions}
        selectedValue={age}
        onSelect={(val) => {
          setAge(val);
          markFieldEdited('age');
        }}
        searchable={true}
        searchPlaceholder="Search age category..."
        theme="pink"
      />

      {/* 3. Gender Selector Popup */}
      <PetProfileSelector
        isOpen={activeModal === 'gender'}
        onClose={() => setActiveModal(null)}
        title="Select Gender"
        options={genderOptions}
        selectedValue={gender}
        onSelect={(val) => {
          setGender(val as DogGender);
          markFieldEdited('gender');
        }}
        searchable={false}
        theme="pink"
      />

      {/* 4. Size Category Selector Popup */}
      <PetProfileSelector
        isOpen={activeModal === 'size'}
        onClose={() => setActiveModal(null)}
        title="Select Size Category"
        options={sizeOptions}
        selectedValue={size}
        onSelect={(val) => {
          setSize(val as DogSize);
          markFieldEdited('size');
        }}
        searchable={true}
        searchPlaceholder="Search size..."
        theme="pink"
      />

      {/* 5. Medical & Vaccination Modal */}
      {activeModal === 'medical' && createPortal(
        <div className="pet-text-modal-overlay adoption-pink-theme" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true">
          <div
            className="pet-text-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '420px',
              width: 'min(calc(100vw - 32px), 420px)',
              margin: 'auto',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
            }}
          >
            <div className="pet-text-modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} style={{ color: '#F472B6' }} />
                <span>Medical & Care Status</span>
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: '1rem 0' }}>
              <button
                type="button"
                onClick={() => {
                  setVaccinated(!vaccinated);
                  markFieldEdited('vaccinated');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '14px',
                  background: vaccinated ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                  border: vaccinated ? '1.5px solid #F472B6' : '1.5px solid rgba(255,255,255,0.1)',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={20} style={{ color: vaccinated ? '#F472B6' : '#9CA3AF' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Vaccinated</span>
                </div>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: vaccinated ? '#EC4899' : 'transparent', border: '1.5px solid ' + (vaccinated ? '#EC4899' : '#6B7280'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {vaccinated && <Check size={15} color="#FFF" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDewormed(!dewormed);
                  markFieldEdited('dewormed');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '14px',
                  background: dewormed ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                  border: dewormed ? '1.5px solid #F472B6' : '1.5px solid rgba(255,255,255,0.1)',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Check size={20} style={{ color: dewormed ? '#F472B6' : '#9CA3AF' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Dewormed</span>
                </div>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: dewormed ? '#EC4899' : 'transparent', border: '1.5px solid ' + (dewormed ? '#EC4899' : '#6B7280'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {dewormed && <Check size={15} color="#FFF" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSpayedOrNeutered(!spayedOrNeutered);
                  markFieldEdited('spayedOrNeutered');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '14px',
                  background: spayedOrNeutered ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.05)',
                  border: spayedOrNeutered ? '1.5px solid #F472B6' : '1.5px solid rgba(255,255,255,0.1)',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Check size={20} style={{ color: spayedOrNeutered ? '#F472B6' : '#9CA3AF' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Spayed / Neutered</span>
                </div>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: spayedOrNeutered ? '#EC4899' : 'transparent', border: '1.5px solid ' + (spayedOrNeutered ? '#EC4899' : '#6B7280'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {spayedOrNeutered && <Check size={15} color="#FFF" />}
                </div>
              </button>
            </div>
            <button
              type="button"
              className="pet-text-modal-update-btn"
              onClick={() => setActiveModal(null)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <Check size={17} />
              <span>Done</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* 6. Active Text Modal (Same focused interactive editor used in PetDetails.tsx) */}
      {activeTextModal && createPortal(
        <div className="pet-text-modal-overlay adoption-pink-theme" onClick={() => setActiveTextModal(null)} role="dialog" aria-modal="true">
          <div
            className="pet-text-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '440px',
              width: 'min(calc(100vw - 32px), 440px)',
              margin: 'auto',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
            }}
          >
            <div className="pet-text-modal-header">
              <h3>
                {activeTextModal === 'name' ? 'Pet Name' :
                 activeTextModal === 'description' ? 'About Pet / Adoption Story' :
                 activeTextModal === 'healthNotes' ? 'Health & Medical Notes' :
                 activeTextModal === 'contactName' ? 'Caretaker Full Name' :
                 activeTextModal === 'contactPhone' ? 'Caretaker Phone Number' :
                 activeTextModal === 'contactEmail' ? 'Caretaker Email Address' :
                 'PIN Code'}
              </h3>
              <button type="button" onClick={() => setActiveTextModal(null)} aria-label="Close editor">
                <X size={18} />
              </button>
            </div>

            {activeTextModal === 'description' || activeTextModal === 'healthNotes' ? (
              <textarea
                className="pet-text-modal-textarea"
                value={textModalValue}
                placeholder={
                  activeTextModal === 'description'
                    ? 'Tell adopters about pet temperament, habits, friendliness with children or other pets...'
                    : 'Any special diet, allergies, recent vaccination dates, or medical history...'
                }
                autoFocus
                rows={4}
                onChange={(e) => setTextModalValue(e.target.value)}
              />
            ) : activeTextModal === 'contactPhone' ? (
              <div style={{ margin: '0.85rem 0 0.5rem' }}>
                <div className="owner-modern-input-wrapper adoption-modern-input-wrapper">
                  <div className="owner-input-badge-prefix">
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    className="owner-modern-input"
                    value={textModalValue.replace(/^\+?91/, '').trim()}
                    maxLength={10}
                    placeholder="98765 43210"
                    autoFocus
                    onChange={(e) => setTextModalValue(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleTextModalUpdate();
                      }
                    }}
                  />
                </div>
                {textModalValue.trim().length === 10 && validateIndianPhoneNumber(textModalValue).isValid ? (
                  <span className="phone-validation-success" style={{ color: '#22C55E', fontSize: '0.82rem', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                    <CheckCircle2 size={14} />
                    <span>Valid 10-digit Indian Mobile: {validateIndianPhoneNumber(textModalValue).formatted}</span>
                  </span>
                ) : (
                  <span className="form-hint" style={{ marginTop: '0.35rem', display: 'block', fontSize: '0.78rem', color: '#94A3B8' }}>
                    Enter 10-digit Indian mobile number without +91.
                  </span>
                )}
              </div>
            ) : (
              <div style={{ margin: '0.85rem 0 0.5rem' }}>
                <div className="owner-modern-input-wrapper adoption-modern-input-wrapper">
                  <div className="owner-input-icon-prefix">
                    {activeTextModal === 'name' ? (
                      <Dog size={18} />
                    ) : activeTextModal === 'contactEmail' ? (
                      <Mail size={18} />
                    ) : activeTextModal === 'pinCode' ? (
                      <MapPin size={18} />
                    ) : (
                      <UserIcon size={18} />
                    )}
                  </div>
                  <input
                    type={activeTextModal === 'pinCode' ? 'number' : activeTextModal === 'contactEmail' ? 'email' : 'text'}
                    className="owner-modern-input"
                    value={textModalValue}
                    maxLength={activeTextModal === 'pinCode' ? 6 : undefined}
                    placeholder={
                      activeTextModal === 'name' ? 'Enter pet name' :
                      activeTextModal === 'contactName' ? 'e.g. Rahul Sharma' :
                      activeTextModal === 'pinCode' ? 'e.g. 534216' :
                      'e.g. caretaker@example.com'
                    }
                    autoFocus
                    onChange={(e) => setTextModalValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleTextModalUpdate();
                      }
                    }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              className="pet-text-modal-update-btn"
              onClick={handleTextModalUpdate}
            >
              <Check size={17} />
              <span>Update</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* 7. Location Cascading Selectors (State, District, Mandal, Village) */}
      <PetProfileSelector
        isOpen={activeLocationModal === 'state'}
        onClose={() => setActiveLocationModal(null)}
        title="Select State"
        options={stateOptions}
        selectedValue={state}
        onSelect={(val) => {
          setState(val);
          setDistrict('');
          setMandalOrMunicipality('');
          setCity('');
        }}
        searchable={true}
        searchPlaceholder="Search state..."
        theme="pink"
      />

      <PetProfileSelector
        isOpen={activeLocationModal === 'district'}
        onClose={() => setActiveLocationModal(null)}
        title="Select District"
        options={districtOptions}
        selectedValue={district}
        onSelect={(val) => {
          setDistrict(val);
          setMandalOrMunicipality('');
          setCity('');
        }}
        searchable={true}
        searchPlaceholder="Search district..."
        theme="pink"
      />

      <PetProfileSelector
        isOpen={activeLocationModal === 'mandal'}
        onClose={() => setActiveLocationModal(null)}
        title="Select Mandal / Municipality"
        options={mandalOptions}
        selectedValue={mandalOrMunicipality}
        onSelect={(val) => {
          setMandalOrMunicipality(val);
          setCity('');
        }}
        searchable={true}
        searchPlaceholder="Search mandal..."
        theme="pink"
      />

      <PetProfileSelector
        isOpen={activeLocationModal === 'city'}
        onClose={() => setActiveLocationModal(null)}
        title="Select Village / Locality"
        options={villageOptions}
        selectedValue={city}
        onSelect={(val) => {
          setCity(val);
          resolvePinCodeForLocality(val, mandalOrMunicipality, district);
        }}
        searchable={true}
        searchPlaceholder="Search village or locality..."
        theme="pink"
      />

      {/* 8. Public Adoption Share Card Modal (Image, WhatsApp, Native Share) */}
      <AdoptionShareModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          navigate('/homepage', {
            state: {
              tab: 'ADOPTION',
              adoptionSuccess: true,
              petName: createdOrUpdatedPet?.petName,
              adoptionPetId: createdOrUpdatedPet?.id,
            },
            replace: true,
          });
        }}
        pet={createdOrUpdatedPet || existingAdoptionPet || null}
        onContinue={() => {
          setIsShareModalOpen(false);
          navigate('/homepage', {
            state: {
              tab: 'ADOPTION',
              adoptionSuccess: true,
              petName: createdOrUpdatedPet?.petName,
              adoptionPetId: createdOrUpdatedPet?.id,
            },
            replace: true,
          });
        }}
        continueLabel="View in Adoption Dashboard"
      />

      {/* 9. Full-Screen Adoption Pet Image Lightbox Pop-up Modal */}
      {isFlyerLightboxOpen && (photo || flyerPhoto) && createPortal(
        <div
          className="adoption-lightbox-overlay"
          onClick={() => setIsFlyerLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="adoption-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar: Icon + Title + Close Button */}
            <div className="adoption-lightbox-header">
              <div className="adoption-lightbox-title">
                <Dog size={20} style={{ color: '#F472B6' }} />
                <span>{petName ? `${petName}'s Photo` : 'Adoption Pet Image'}</span>
              </div>
              <button
                type="button"
                className="adoption-lightbox-close-circle"
                onClick={() => setIsFlyerLightboxOpen(false)}
                aria-label="Close Preview"
              >
                <X size={18} />
              </button>
            </div>

            {/* Image Frame with Pink Accent Border */}
            <div className="adoption-lightbox-image-frame">
              <img
                src={photo || flyerPhoto}
                alt={petName || 'Adoption Pet'}
                className="adoption-lightbox-img"
              />
            </div>

            {/* Bottom Actions: Download Image & Close */}
            <div className="adoption-lightbox-actions">
              <a
                href={photo || flyerPhoto}
                download={`adoption_${(petName || 'dog').toLowerCase().replace(/\s+/g, '_')}.jpg`}
                className="adoption-lightbox-download-btn"
              >
                <Download size={16} />
                <span>Download Image</span>
              </a>

              <button
                type="button"
                onClick={() => setIsFlyerLightboxOpen(false)}
                className="adoption-lightbox-close-btn"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 10. Turn On Location Modal (when device GPS is off) */}
      <PermissionRationaleModal
        isOpen={showTurnOnModal}
        title="Turn On Location / లొకేషన్ ఆన్ చేయండి"
        message="Location is turned off on your device. Turn it on to auto-detect your pet adoption area."
        continueLabel="Open Settings"
        cancelLabel="Not Now"
        onCancel={() => {
          setShowTurnOnModal(false);
          setLocationPermissionDenied(true);
        }}
        onContinue={handleOpenLocationSettings}
        theme="pink"
      />

      {/* 11. In-App Pre-Permission Rationale Modal (Location.tsx component pattern) */}
      <PermissionRationaleModal
        isOpen={showPermissionRationaleModal}
        title="Location Access / లొకేషన్ వివరాలు"
        message="Location access is needed to detect pet adoption area (State, District, Mandal, and Locality) automatically. Your exact coordinates are never publicly shown."
        continueLabel="Continue"
        cancelLabel="Not Now"
        onCancel={() => {
          setShowPermissionRationaleModal(false);
          setLocationPermissionDenied(true);
        }}
        onContinue={handlePermissionRationaleContinue}
        theme="pink"
      />

      {/* 12. In-App Permission Blocked Modal */}
      <PermissionRationaleModal
        isOpen={showPermissionBlockedModal}
        title="Location Access Needed"
        message="Location access is needed. Please ensure location is turned on in your device settings to detect adoption location automatically."
        continueLabel="Open Settings"
        cancelLabel="Select Location Manually"
        onCancel={() => {
          setShowPermissionBlockedModal(false);
          setLocationPermissionDenied(true);
          if (!state) setActiveLocationModal('state');
        }}
        onContinue={handleOpenLocationSettings}
        theme="pink"
      />

      {/* 📱 Caretaker 6-Digit SMS OTP Verification Modal */}
      <PhoneVerificationModal
        isOpen={isPhoneModalOpen}
        phoneNumber={validateIndianPhoneNumber(contactPhone).cleanDigits || contactPhone}
        onClose={() => setIsPhoneModalOpen(false)}
        onSuccess={handleCaretakerOtpSuccess}
        onChangePhoneNumber={() => {
          setIsEditingCaretaker(true);
        }}
      />
    </div>
  );
};
