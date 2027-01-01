import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Dog, LayoutDashboard, Sparkles, X, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { storageService } from '../services/storageService';
import { getDogPhotoUrl } from '../utils/dogPhotoHelper';
import { BackButton } from '../components/ui/back-button';
import { VillageDogTransition } from '../components/ui/VillageDogTransition';
import { AdoptionShareModal } from '../components/AdoptionShareModal';

/** Offers pet registration, adoption listing, or skip to dashboard. */
export const RegisteredPet: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setActiveOnboardingTab } = useAuth();

  const [isTransitioningBack, setIsTransitioningBack] = React.useState(false);
  const [isTransitioningForward, setIsTransitioningForward] = React.useState(false);
  const [isTransitioningSkip, setIsTransitioningSkip] = React.useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);

  const adoptionSuccess = Boolean((location.state as any)?.adoptionSuccess);
  const submittedPetName = (location.state as any)?.petName;
  const stateAdoptionPetId = (location.state as any)?.adoptionPetId;

  const existingPet = user ? storageService.getPetProfileByUserId(user.id, user.email) : null;
  const hasExistingPet = Boolean(existingPet?.id && (existingPet?.name || existingPet?.breed));

  // Existing adoption pet lookup
  const userAdoptionPets = user ? storageService.getAdoptionPetsByUserId(user.id, user.email, user.phone) : [];
  const existingAdoptionPet = stateAdoptionPetId
    ? storageService.getAdoptionPetById(stateAdoptionPetId) || userAdoptionPets[0]
    : userAdoptionPets[0];

  // Redirect to Owner Profile or Location if prerequisites are not yet complete
  React.useEffect(() => {
    if (user && !storageService.hasCompletedOwnerProfile(user.id, user.email)) {
      navigate('/owner', { replace: true });
    } else if (user && !storageService.hasCompletedLocation(user.id, user.email)) {
      navigate('/location', { replace: true });
    }
  }, [user, navigate]);

  const handleBack = () => {
    if (isTransitioningBack || isTransitioningForward || isTransitioningSkip) return;
    setIsTransitioningBack(true);
  };

  const handleBackTransitionComplete = () => {
    setIsTransitioningBack(false);
    setActiveOnboardingTab('location');
    navigate('/location');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const exitToDashboard = () => {
    if (isTransitioningBack || isTransitioningForward || isTransitioningSkip) return;
    setIsTransitioningSkip(true);
  };

  const goToPetDetails = () => {
    if (isTransitioningBack || isTransitioningForward || isTransitioningSkip) return;
    setIsTransitioningForward(true);
  };

  const handleForwardTransitionComplete = () => {
    setIsTransitioningForward(false);
    setActiveOnboardingTab('dog');
    navigate('/pet');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSkipTransitionComplete = () => {
    setIsTransitioningSkip(false);
    setActiveOnboardingTab('dashboard');
    navigate('/homepage');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="onboarding-page onboarding-choice-page">
      <div className="app-container onboarding-container">
        <section className="onboarding-card card owner-theme-card onboarding-choice-card">
          <div className="onboarding-top-nav-row">
            <div className="onboarding-top-nav-left">
              <BackButton
                onClick={handleBack}
                title="Go back to Location"
                aria-label="Back to Location"
              />
            </div>
            <div className="section-card-title-block onboarding-top-nav-title">
              <h1>Pet Choice</h1>
            </div>
            <button
              type="button"
              className="onboarding-exit-btn onboarding-top-nav-close"
              onClick={exitToDashboard}
              aria-label="Exit onboarding and go to dashboard"
              title="Exit to dashboard"
            >
              <X size={19} />
            </button>
          </div>

          {adoptionSuccess && (
            <div
              className="onboarding-choice-banner adoption-success-banner"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.85rem 1.15rem',
                margin: '0.5rem 0 1rem',
                background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.16), rgba(190, 24, 93, 0.08))',
                border: '1px solid rgba(244, 114, 182, 0.35)',
                borderRadius: '16px',
                color: '#FCE7F3',
              }}
            >
              <Sparkles size={22} style={{ color: '#F472B6', flexShrink: 0 }} />
              <div style={{ fontSize: '0.86rem', lineHeight: '1.4' }}>
                <strong style={{ color: '#FFFFFF', display: 'block' }}>
                  Adoption details submitted{submittedPetName ? ` for ${submittedPetName}` : ''}! 🎉
                </strong>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                  <span>You can now add your own pet details below, or skip directly to the dashboard.</span>
                  {existingAdoptionPet && (
                    <button
                      type="button"
                      onClick={() => setIsShareModalOpen(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        background: '#EC4899',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 2px 10px rgba(236,72,153,0.45)',
                      }}
                    >
                      <Share2 size={13} />
                      <span>Share Adoption Card</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="onboarding-choice-grid">
            {/* 1. REGISTERED PET(S) — show Safe/Missing pet AND Paw Memories with distinct colors */}
            {(() => {
              const allUserPets = user
                ? storageService.getAllPets().filter((p) => {
                    const cleanOwner = (p.ownerId || '').replace(/^owner-/, '');
                    const cleanUser = (user.id || '').replace(/^owner-/, '');
                    return cleanOwner === cleanUser;
                  })
                : [];
              const livePets = allUserPets.filter(
                (p) => p.destination !== 'PAW_MEMORIES' && !String(p.id || '').startsWith('memory-'),
              );
              const safeOrMissingPet = livePets[0] || null;
              const memoryPets = allUserPets.filter(
                (p) => p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-'),
              );
              const MAX_LIVE_PETS = 3;
              const MAX_MEMORY_PETS = 2;
              const MAX_TOTAL_PETS = 5;
              const canAddMorePets =
                allUserPets.length < MAX_TOTAL_PETS &&
                (livePets.length < MAX_LIVE_PETS || memoryPets.length < MAX_MEMORY_PETS);
              const safetyStatus = user ? storageService.getPetSafetyStatus(user.id, user.email) : 'UNDECIDED';
              const isLost = Boolean(safeOrMissingPet) && safetyStatus === 'LOST';

              const safeCardStyle: React.CSSProperties = isLost
                ? {
                    borderColor: 'rgba(239, 68, 68, 0.72)',
                    background: 'linear-gradient(145deg, rgba(56, 22, 26, 0.94), rgba(28, 14, 18, 0.98))',
                    boxShadow: '0 0 20px rgba(239, 68, 68, 0.22), inset 0 1px 0 rgba(254, 202, 202, 0.14)',
                  }
                : {
                    borderColor: 'rgba(34, 197, 94, 0.65)',
                    background: 'linear-gradient(145deg, rgba(18, 42, 32, 0.94), rgba(14, 24, 22, 0.98))',
                    boxShadow: '0 0 20px rgba(34, 197, 94, 0.20), inset 0 1px 0 rgba(134, 239, 172, 0.14)',
                  };

              const safeBadgeStyle: React.CSSProperties = isLost
                ? {
                    background: 'rgba(239, 68, 68, 0.18)',
                    border: '1px solid rgba(248, 113, 113, 0.45)',
                    color: '#fca5a5',
                  }
                : {
                    background: 'rgba(34, 197, 94, 0.16)',
                    border: '1px solid rgba(52, 211, 153, 0.4)',
                    color: '#4ade80',
                  };

              const memoryCardStyle: React.CSSProperties = {
                borderColor: 'rgba(167, 139, 250, 0.72)',
                background: 'linear-gradient(145deg, rgba(36, 28, 56, 0.94), rgba(20, 18, 32, 0.98))',
                boxShadow: '0 0 20px rgba(167, 139, 250, 0.22), inset 0 1px 0 rgba(221, 214, 254, 0.16)',
              };

              const memoryBadgeStyle: React.CSSProperties = {
                background: 'rgba(167, 139, 250, 0.18)',
                border: '1px solid rgba(167, 139, 250, 0.45)',
                color: '#ddd6fe',
              };

              if (!safeOrMissingPet && memoryPets.length === 0 && (!hasExistingPet || !existingPet)) {
                return (
                  <button
                    type="button"
                    className="onboarding-choice-option pet-option"
                    onClick={goToPetDetails}
                  >
                    <span className="choice-icon-wrap">
                      <Dog size={30} />
                    </span>
                    <span className="choice-copy">
                      <strong>Add My Pet</strong>
                      <small>Create or update your personal pet details and photo.</small>
                    </span>
                    <ArrowRight size={20} />
                  </button>
                );
              }

              const livePet = safeOrMissingPet || (
                existingPet &&
                existingPet.destination !== 'PAW_MEMORIES' &&
                !String(existingPet.id || '').startsWith('memory-')
                  ? existingPet
                  : null
              );
              const livePhoto = livePet ? getDogPhotoUrl(livePet) : '';
              const memCover = memoryPets[0] ? getDogPhotoUrl(memoryPets[0]) : '';

              return (
                <>
                  {livePet && (
                    <button
                      type="button"
                      className="onboarding-choice-option pet-option existing-pet-active-option"
                      style={safeCardStyle}
                      onClick={goToPetDetails}
                    >
                      <span className="choice-icon-wrap choice-pet-avatar-wrap">
                        {livePhoto ? (
                          <img src={livePhoto} alt={livePet.name} className="choice-pet-avatar-img" />
                        ) : (
                          <Dog size={30} />
                        )}
                      </span>
                      <span className="choice-copy">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong>My Pet: {livePet.name}</strong>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              letterSpacing: '0.02em',
                              ...safeBadgeStyle,
                            }}
                          >
                            {isLost ? 'Missing' : 'Safe at Home'}
                          </span>
                        </div>
                        <small>
                          {isLost
                            ? 'Active missing alert · View or update report.'
                            : `${livePet.breed ? `${livePet.breed} · ` : ''}Alive and safe at home · View or update profile.`}
                        </small>
                      </span>
                      <ArrowRight size={20} />
                    </button>
                  )}

                  {livePet && !isLost && (
                    <button
                      type="button"
                      className="onboarding-choice-option pet-option"
                      style={{
                        borderColor: 'rgba(239, 68, 68, 0.50)',
                        background: 'linear-gradient(145deg, rgba(46, 20, 24, 0.88), rgba(24, 14, 18, 0.96))',
                        boxShadow: '0 0 14px rgba(239, 68, 68, 0.14)',
                      }}
                      onClick={() => navigate('/report')}
                    >
                      <span className="choice-icon-wrap" style={{ color: '#f87171' }}>
                        <Dog size={28} />
                      </span>
                      <span className="choice-copy">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong>Pet Missing?</strong>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              background: 'rgba(239, 68, 68, 0.16)',
                              border: '1px solid rgba(248, 113, 113, 0.4)',
                              color: '#fca5a5',
                            }}
                          >
                            Report Alert
                          </span>
                        </div>
                        <small>If {livePet.name} went missing, tap here to file an alert.</small>
                      </span>
                      <ArrowRight size={20} />
                    </button>
                  )}

                  {memoryPets.length > 0 && (
                    <button
                      type="button"
                      className="onboarding-choice-option pet-option existing-pet-active-option"
                      style={memoryCardStyle}
                      onClick={() => navigate('/paw-memories')}
                    >
                      <span className="choice-icon-wrap choice-pet-avatar-wrap">
                        {memCover ? (
                          <img src={memCover} alt={memoryPets[0].name} className="choice-pet-avatar-img" />
                        ) : (
                          <Dog size={30} />
                        )}
                      </span>
                      <span className="choice-copy">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong>
                            {memoryPets.length === 1
                              ? `My Pet: ${memoryPets[0].name}`
                              : `Paw Memories (${memoryPets.length})`}
                          </strong>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '2px 8px',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              letterSpacing: '0.02em',
                              ...memoryBadgeStyle,
                            }}
                          >
                            Paw Memories · Memorial
                          </span>
                        </div>
                        <small>In loving memory · Open memorial album.</small>
                      </span>
                      <ArrowRight size={20} />
                    </button>
                  )}

                  {/* Always allow adding a new pet up to limits: 3 active (Safe/Missing) + 2 Paw Memories = 5 total */}
                  {canAddMorePets && (
                    <button
                      type="button"
                      className="onboarding-choice-option pet-option"
                      style={{
                        borderColor: 'rgba(255, 145, 50, 0.45)',
                        background: 'linear-gradient(145deg, rgba(32, 34, 42, 0.92), rgba(18, 20, 26, 0.98))',
                        boxShadow: '0 0 14px rgba(255, 121, 0, 0.12)',
                      }}
                      onClick={() =>
                        navigate('/pet', {
                          state: {
                            isNewPet: true,
                            defaultDestination: livePets.length < MAX_LIVE_PETS ? 'SAFE_PETS' : 'PAW_MEMORIES',
                          },
                        })
                      }
                    >
                      <span className="choice-icon-wrap" style={{ color: '#FFB066' }}>
                        <Dog size={28} />
                      </span>
                      <span className="choice-copy">
                        <strong>Add New Pet</strong>
                        <small>
                          Safe/Missing: {livePets.length}/{MAX_LIVE_PETS} · Paw Memories: {memoryPets.length}/{MAX_MEMORY_PETS} (max 5 total)
                        </small>
                      </span>
                      <ArrowRight size={20} />
                    </button>
                  )}
                </>
              );
            })()}

            {/* 2. SKIP */}
            <button
              type="button"
              className="onboarding-choice-option skip-option"
              onClick={exitToDashboard}
            >
              <span className="choice-icon-wrap">
                <LayoutDashboard size={30} />
              </span>
              <span className="choice-copy">
                <strong>Skip</strong>
                <small>Explore community sightings and safe pets.</small>
              </span>
              <ArrowRight size={20} />
            </button>
          </div>
        </section>
      </div>

      {isTransitioningBack && (
        <VillageDogTransition
          direction="backward"
          fromStep="Pet Choice"
          toStep="Location"
          durationMs={1100}
          onComplete={handleBackTransitionComplete}
        />
      )}

      {isTransitioningForward && (
        <VillageDogTransition
          direction="forward"
          fromStep="Pet Choice"
          toStep="Pet Details"
          durationMs={1400}
          onComplete={handleForwardTransitionComplete}
        />
      )}

      {isTransitioningSkip && (
        <VillageDogTransition
          direction="forward"
          fromStep="Pet Choice"
          toStep="Pet Status"
          durationMs={1400}
          onComplete={handleSkipTransitionComplete}
        />
      )}

      {/* Public Adoption Share Card Modal */}
      <AdoptionShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        pet={existingAdoptionPet || null}
      />
    </div>
  );
};
