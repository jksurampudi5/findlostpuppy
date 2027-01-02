import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Images,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { storageService } from '../services/storageService';
import { storageBucketService } from '../services/storageBucketService';
import { firebaseSyncService } from '../services/firebaseSyncService';
import type { DogProfile } from '../types';
import { handleDogImageError, resolveGenericMediaUrl } from '../utils/dogPhotoHelper';
import { compressImage } from '../utils/imageCompressor';
import { BackButton } from '../components/ui/back-button';
import './PawMemoriesPage.css';

export const PawMemoriesPage: React.FC = () => {
  const MAX_MEMORY_PHOTOS = 3;
  const MAX_MEMORIES_PER_USER = 2;
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [pets, setPets] = useState<DogProfile[]>([]);

  // Quick "Add Memory" modal (ONLY Pet Name + N Photos + optional note)
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newStory, setNewStory] = useState('');
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Fullscreen Lightbox Gallery viewer
  const [viewerPet, setViewerPet] = useState<DogProfile | null>(null);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const getOwnerName = (pet: DogProfile): string => {
    const ownerProfile = storageService.getOwnerProfileByUserId(pet.ownerId);
    return ownerProfile?.fullName || (pet.ownerId === user?.id ? user?.name : '') || 'Pet Owner';
  };

  const scrollViewerTo = (nextIndex: number) => {
    setViewerIndex(nextIndex);
    const track = carouselRef.current;
    if (track) {
      track.scrollTo({ left: nextIndex * track.clientWidth, behavior: 'smooth' });
    }
  };

  /** Only the memory owner or an admin can add/delete photos or delete a Paw Memory. */
  const canManageMemory = (pet: DogProfile): boolean => {
    if (!user) return false;
    if (isAdmin || user.isAdmin) return true;
    const myId = (user.id || '').replace(/^owner-/, '').trim();
    const petOwner = (pet.ownerId || '').replace(/^owner-/, '').trim();
    return Boolean(myId && petOwner && petOwner === myId);
  };

  const handleDeleteMemory = async (pet: DogProfile) => {
    if (!canManageMemory(pet) || deletingId) return;
    const ok = window.confirm(
      `Delete Paw Memory for "${pet.name}"? This will remove the memory and its photos.`
    );
    if (!ok) return;
    setDeletingId(pet.id);
    try {
      const photos = getPetPhotos(pet);
      storageService.removePawMemoryLocal(pet.id);
      await firebaseSyncService.deletePawMemory(pet.id, photos);
      if (viewerPet?.id === pet.id) setViewerPet(null);
      loadMemories();
      showToast(`Deleted Paw Memory for ${pet.name}.`, 'info');
    } catch {
      showToast('Could not delete this memory. Please try again.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const loadMemories = () => {
    const all = storageService.getAllPets();
    const visibleMemories = all.filter((p) => {
      const isMemory = p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-');
      if (!isMemory) return false;
      return Boolean(user);
    });
    setPets(visibleMemories);
    if (viewerPet) {
      const updated = visibleMemories.find((p) => p.id === viewerPet.id) || null;
      setViewerPet(updated);
    }
  };

  useEffect(() => {
    loadMemories();
    storageService.pullFromFirebase().then(loadMemories).catch(() => {});
    window.addEventListener('findlostpuppy_reports_updated', loadMemories);
    window.addEventListener('findlostpuppy_data_synced', loadMemories);
    return () => {
      window.removeEventListener('findlostpuppy_reports_updated', loadMemories);
      window.removeEventListener('findlostpuppy_data_synced', loadMemories);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.isAdmin]);

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (!viewerPet) return;
    const photos = getPetPhotos(viewerPet);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerPet(null);
      if (e.key === 'ArrowRight' && photos.length > 1) {
        setViewerIndex((i) => {
          const next = (i + 1) % photos.length;
          carouselRef.current?.scrollTo({ left: next * (carouselRef.current.clientWidth || 0), behavior: 'smooth' });
          return next;
        });
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setViewerIndex((i) => {
          const next = (i - 1 + photos.length) % photos.length;
          carouselRef.current?.scrollTo({ left: next * (carouselRef.current.clientWidth || 0), behavior: 'smooth' });
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerPet]);

  const getPetPhotos = (pet: DogProfile): string[] => {
    const list = (pet.photos || []).filter(Boolean);
    if (list.length > 0) return list;
    return pet.primaryPhoto ? [pet.primaryPhoto] : [];
  };

  const uploadToCloudinaryOrCompress = async (petId: string, file: File, index = 0): Promise<string | null> => {
    try {
      const url = await storageBucketService.uploadPetPhoto(user?.id || 'guest', petId, file, index);
      if (url) return url;
    } catch {
      // Fallback cleanly to compressed image when offline
    }
    try {
      return await compressImage(file, 1080, 0.82);
    } catch {
      return null;
    }
  };

  const handleSelectNewFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remainingSlots = MAX_MEMORY_PHOTOS - newFiles.length;
    if (remainingSlots <= 0) {
      showToast(`Maximum ${MAX_MEMORY_PHOTOS} photos allowed per Paw Memory.`, 'warning');
      return;
    }
    const incoming = Array.from(files);
    const arr = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      showToast(`Only ${MAX_MEMORY_PHOTOS} photos max per Paw Memory. Added first ${arr.length}.`, 'warning');
    }
    setNewFiles((prev) => [...prev, ...arr]);
    arr.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setNewPreviews((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const resetAddModal = () => {
    setNewName('');
    setNewStory('');
    setNewFiles([]);
    setNewPreviews([]);
    setShowAddModal(false);
  };

  const handleCreateMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanUser = (user.id || '').replace(/^owner-/, '');
    const userPets = storageService.getAllPets().filter(
      (p) => (p.ownerId || '').replace(/^owner-/, '') === cleanUser,
    );
    if (userPets.length >= 5) {
      showToast('Maximum 5 pets total allowed per account (3 Safe/Missing + 2 Paw Memories).', 'warning');
      return;
    }
    const userMemoryCount = userPets.filter(
      (p) => p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-'),
    ).length;
    if (userMemoryCount >= MAX_MEMORIES_PER_USER) {
      showToast(`Maximum ${MAX_MEMORIES_PER_USER} Paw Memories allowed per account.`, 'warning');
      return;
    }
    const trimmed = newName.trim();
    if (!trimmed) {
      showToast('Please enter your pet name.', 'warning');
      return;
    }
    if (newFiles.length === 0) {
      showToast('Please upload at least one memory photo.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const petId = `memory-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const uploadedUrls: string[] = [];
      for (let i = 0; i < Math.min(newFiles.length, MAX_MEMORY_PHOTOS); i++) {
        const url = await uploadToCloudinaryOrCompress(petId, newFiles[i], i);
        if (url) uploadedUrls.push(url);
      }

      if (uploadedUrls.length === 0) {
        showToast('Could not upload photos. Please try again.', 'error');
        setSaving(false);
        return;
      }

      const memoryPet: DogProfile = {
        id: petId,
        ownerId: user.id,
        name: trimmed,
        breed: '',
        gender: 'Unknown',
        age: '',
        size: 'Medium (10-25kg)',
        color: '',
        distinguishingMarks: '',
        primaryPhoto: uploadedUrls[0],
        photos: uploadedUrls,
        destination: 'PAW_MEMORIES',
        memoryStory: newStory.trim() || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storageService.savePetProfile(memoryPet);
      await firebaseSyncService.syncPet(memoryPet).catch(() => {});
      loadMemories();
      resetAddModal();
      showToast(`Saved ${uploadedUrls.length} memory photo${uploadedUrls.length > 1 ? 's' : ''} for ${trimmed}!`, 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMorePhotos = async (pet: DogProfile, files: FileList | null) => {
    if (!canManageMemory(pet)) {
      showToast('Only the pet owner or admin can add photos to this memory.', 'warning');
      return;
    }
    if (!files || files.length === 0) return;
    const existingPhotos = getPetPhotos(pet);
    const remainingSlots = MAX_MEMORY_PHOTOS - existingPhotos.length;
    if (remainingSlots <= 0) {
      showToast(`Maximum ${MAX_MEMORY_PHOTOS} photos allowed per Paw Memory.`, 'warning');
      return;
    }
    const incoming = Array.from(files);
    const filesToUpload = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      showToast(`Only ${MAX_MEMORY_PHOTOS} photos max per Paw Memory. Uploading ${filesToUpload.length}.`, 'warning');
    }
    showToast('Uploading photos to Cloudinary...', 'info');
    const added: string[] = [];
    for (let i = 0; i < filesToUpload.length; i++) {
      const nextIndex = existingPhotos.length + i;
      const url = await uploadToCloudinaryOrCompress(pet.id, filesToUpload[i], nextIndex);
      if (url) added.push(url);
    }
    if (added.length === 0) {
      showToast('Could not upload selected photo(s).', 'warning');
      return;
    }
    const updatedPhotos = [...existingPhotos, ...added].slice(0, MAX_MEMORY_PHOTOS);
    const updated: DogProfile = {
      ...pet,
      photos: updatedPhotos,
      primaryPhoto: pet.primaryPhoto || updatedPhotos[0],
      updatedAt: new Date().toISOString(),
    };
    storageService.savePetProfile(updated);
    await firebaseSyncService.syncPet(updated).catch(() => {});
    loadMemories();
    showToast(`Added ${added.length} more photo${added.length > 1 ? 's' : ''}! (${updatedPhotos.length}/${MAX_MEMORY_PHOTOS})`, 'success');
  };

  const handleDeletePhoto = async (pet: DogProfile, photoUrl: string) => {
    if (!canManageMemory(pet)) {
      showToast('Only the pet owner or admin can delete photos from this memory.', 'warning');
      return;
    }
    const currentPhotos = getPetPhotos(pet);
    if (currentPhotos.length <= 1) {
      showToast('At least 1 photo is required for a Paw Memory.', 'warning');
      return;
    }
    const ok = window.confirm('Delete this memory photo? This cannot be undone.');
    if (!ok) return;
    const remaining = currentPhotos.filter((p) => p !== photoUrl);
    const updated: DogProfile = {
      ...pet,
      photos: remaining,
      primaryPhoto: remaining[0] || '',
      updatedAt: new Date().toISOString(),
    };
    storageService.savePetProfile(updated);
    await firebaseSyncService.syncPet(updated).catch(() => {});
    if (remaining.length === 0) {
      setViewerPet(null);
    } else {
      setViewerIndex((i) => Math.min(i, remaining.length - 1));
    }
    loadMemories();
    showToast('Photo removed.', 'info');
  };

  const viewerPhotos = viewerPet ? getPetPhotos(viewerPet) : [];

  useEffect(() => {
    if (!viewerPet || !carouselRef.current) return;
    const track = carouselRef.current;
    track.scrollTo({ left: viewerIndex * track.clientWidth, behavior: 'auto' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerPet?.id]);

  return (
    <main className="pm-page">
      <div className="pm-container">
        <header className="pm-header">
          <BackButton
            onClick={() => navigate('/homepage')}
            title="Back to Homepage"
            aria-label="Back to Homepage"
          />
          <div className="pm-title-wrap">
            <div className="pm-icon-badge">
              <Heart size={24} />
            </div>
            <h1>Paw Memories</h1>
            <p className="pm-subtitle">Every little paw leaves a beautiful memory.</p>
          </div>
          <div className="pm-header-actions">
            {(() => {
              const cleanUser = (user?.id || '').replace(/^owner-/, '');
              const allMyPets = user
                ? storageService.getAllPets().filter((p) => (p.ownerId || '').replace(/^owner-/, '') === cleanUser)
                : [];
              const myMemoryCount = allMyPets.filter(
                (p) => p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-'),
              ).length;
              const atTotalLimit = allMyPets.length >= 5;
              const atLimit = atTotalLimit || myMemoryCount >= MAX_MEMORIES_PER_USER;
              return (
                <button
                  type="button"
                  className="pm-add-btn"
                  disabled={atLimit}
                  title={
                    atTotalLimit
                      ? 'Maximum 5 pets total allowed per account'
                      : atLimit
                        ? `Maximum ${MAX_MEMORIES_PER_USER} Paw Memories per account`
                        : 'Add a new Paw Memory'
                  }
                  style={atLimit ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  onClick={() => {
                    if (atTotalLimit) {
                      showToast('Maximum 5 pets total allowed per account (3 Safe/Missing + 2 Paw Memories).', 'warning');
                      return;
                    }
                    if (atLimit) {
                      showToast(`Maximum ${MAX_MEMORIES_PER_USER} Paw Memories allowed per account.`, 'warning');
                      return;
                    }
                    setShowAddModal(true);
                  }}
                >
                  <Plus size={17} />
                  <span>
                    {atTotalLimit
                      ? '5/5 Max'
                      : atLimit
                        ? `${myMemoryCount}/${MAX_MEMORIES_PER_USER} Max`
                        : `Add Memory (${myMemoryCount}/${MAX_MEMORIES_PER_USER})`}
                  </span>
                </button>
              );
            })()}
            <button
              type="button"
              className="pm-close-page-btn"
              onClick={() => navigate('/homepage')}
              title="Close and return to Dashboard"
              aria-label="Close and return to Dashboard"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {pets.length === 0 ? (
          <div className="pm-empty">
            <Heart size={44} className="pm-empty-icon" />
            <p>No memories added yet. Start a beautiful collection of your beloved companions.</p>
          </div>
        ) : (
          <div className="pm-gallery-table-wrap">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Pet Name</th>
                  <th>Owner Name</th>
                  <th className="pm-col-album">Album</th>
                </tr>
              </thead>
              <tbody>
                {pets.map((pet) => {
                  const photos = getPetPhotos(pet).slice(0, MAX_MEMORY_PHOTOS);
                  const ownerName = getOwnerName(pet);
                  return (
                    <tr key={pet.id} className="pm-table-row">
                      <td>
                        <strong className="pm-row-name">{pet.name}</strong>
                        <span className="pm-row-count">{photos.length} {photos.length === 1 ? 'photo' : 'photos'}</span>
                      </td>
                      <td>
                        <span className="pm-owner-name">{ownerName}</span>
                      </td>
                      <td className="pm-col-album">
                        <div className="pm-row-actions">
                          <button
                            type="button"
                            className="pm-view-btn-sm"
                            onClick={() => {
                              setViewerPet(pet);
                              setViewerIndex(0);
                            }}
                          >
                            <Images size={14} />
                            <span>View Album</span>
                          </button>
                          {canManageMemory(pet) && photos.length < MAX_MEMORY_PHOTOS && (
                            <label
                              className="pm-upload-label"
                              title={`Add photo (${photos.length}/${MAX_MEMORY_PHOTOS})`}
                            >
                              <Camera size={14} />
                              <span>Add ({photos.length}/{MAX_MEMORY_PHOTOS})</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                hidden
                                onChange={(e) => {
                                  const selected = e.target.files;
                                  void handleAddMorePhotos(pet, selected);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          )}
                          {canManageMemory(pet) && (
                            <button
                              type="button"
                              className="pm-delete-memory-btn"
                              disabled={deletingId === pet.id}
                              onClick={() => void handleDeleteMemory(pet)}
                              title={`Delete ${pet.name}'s Paw Memory`}
                              aria-label={`Delete ${pet.name}'s Paw Memory`}
                            >
                              {deletingId === pet.id ? (
                                <Loader2 size={14} className="pm-spin" />
                              ) : (
                                <Trash2 size={14} />
                              )}
                              <span>Delete</span>
                            </button>
                          )}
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

      {/* Simple Add Memory Modal (Pet Name + N Photos + Optional Note) */}
      {showAddModal && (
        <div className="pm-modal-backdrop" onClick={resetAddModal}>
          <form
            className="pm-modal pm-add-modal"
            onSubmit={handleCreateMemory}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button type="button" className="pm-modal-close" onClick={resetAddModal} aria-label="Close">
              <X size={18} />
            </button>
            <h2 className="pm-modal-title">Add Paw Memory</h2>
            <p className="pm-modal-desc">Only a pet name and your cherished photographs are needed.</p>

            <label className="pm-field">
              <span>Pet Name *</span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter your pet's name"
                autoFocus
                required
              />
            </label>

            <label className="pm-field">
              <span>Short Memory Note (Optional)</span>
              <textarea
                rows={2}
                value={newStory}
                onChange={(e) => setNewStory(e.target.value)}
                placeholder="A favorite moment you want to remember..."
              />
            </label>

            <label className="pm-dropzone">
              <Camera size={24} />
              <strong>Click to upload photos</strong>
              <span>Select as many photos as you'd like — saved to Cloudinary</span>
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => handleSelectNewFiles(e.target.files)}
              />
            </label>

            {newPreviews.length > 0 && (
              <div className="pm-preview-strip">
                {newPreviews.map((src, idx) => (
                  <div key={idx} className="pm-preview-tile">
                    <img src={src} alt={`Selected ${idx + 1}`} />
                    <button
                      type="button"
                      className="pm-photo-del"
                      aria-label="Remove selected photo"
                      onClick={() => {
                        setNewFiles((prev) => prev.filter((_, i) => i !== idx));
                        setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="pm-modal-footer">
              <button type="button" className="pm-btn-muted" onClick={resetAddModal} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="pm-btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 size={15} className="pm-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Heart size={15} />
                    <span>Save Memories</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Peaceful Animated Fullscreen Lightbox Gallery */}
      {viewerPet && (
        <div className="pm-lightbox-backdrop" onClick={() => setViewerPet(null)}>
          <div className="pm-lightbox" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button
              type="button"
              className="pm-modal-close"
              onClick={() => setViewerPet(null)}
              aria-label="Close gallery"
            >
              <X size={20} />
            </button>

            <div className="pm-lightbox-head">
              <div>
                <h2>{viewerPet.name}</h2>
                <span className="pm-lightbox-owner">by {getOwnerName(viewerPet)}</span>
              </div>
              {viewerPhotos.length > 0 && (
                <span className="pm-lightbox-counter">
                  {viewerIndex + 1} / {viewerPhotos.length}
                </span>
              )}
            </div>

            {viewerPet.memoryStory && (
              <p className="pm-lightbox-story">{viewerPet.memoryStory}</p>
            )}

            {viewerPhotos.length > 0 ? (
              <>
                <div className="pm-lightbox-stage">
                  {viewerPhotos.length > 1 && (
                    <button
                      type="button"
                      className="pm-nav-btn pm-nav-prev"
                      aria-label="Previous photo"
                      onClick={() => scrollViewerTo((viewerIndex - 1 + viewerPhotos.length) % viewerPhotos.length)}
                    >
                      <ChevronLeft size={24} />
                    </button>
                  )}

                  <div
                    ref={carouselRef}
                    className="pm-lightbox-track"
                    onScroll={(e) => {
                      const el = e.currentTarget;
                      if (el.clientWidth > 0) {
                        const idx = Math.round(el.scrollLeft / el.clientWidth);
                        if (idx !== viewerIndex && idx >= 0 && idx < viewerPhotos.length) {
                          setViewerIndex(idx);
                        }
                      }
                    }}
                  >
                    {viewerPhotos.map((src, idx) => (
                      <div key={`${src.slice(0, 20)}-slide-${idx}`} className="pm-lightbox-slide">
                        <img
                          src={resolveGenericMediaUrl(src)}
                          alt={`${viewerPet.name} memory ${idx + 1}`}
                          className="pm-lightbox-img"
                          onError={(e) => handleDogImageError(e)}
                        />
                      </div>
                    ))}
                  </div>

                  {viewerPhotos.length > 1 && (
                    <button
                      type="button"
                      className="pm-nav-btn pm-nav-next"
                      aria-label="Next photo"
                      onClick={() => scrollViewerTo((viewerIndex + 1) % viewerPhotos.length)}
                    >
                      <ChevronRight size={24} />
                    </button>
                  )}

                  {canManageMemory(viewerPet) && (
                    <button
                      type="button"
                      className="pm-lightbox-del"
                      aria-label="Delete this photo"
                      onClick={() => void handleDeletePhoto(viewerPet, viewerPhotos[viewerIndex])}
                    >
                      <Trash2 size={15} />
                      <span>Delete Photo</span>
                    </button>
                  )}
                </div>

                {viewerPhotos.length > 1 && (
                  <>
                    <p className="pm-scroll-hint">Swipe or scroll right to see all {viewerPhotos.length} photos →</p>
                    <div className="pm-thumb-strip">
                      {viewerPhotos.map((src, idx) => (
                        <button
                          key={`${src.slice(0, 20)}-${idx}`}
                          type="button"
                          className={`pm-strip-item${idx === viewerIndex ? ' is-active' : ''}`}
                          onClick={() => scrollViewerTo(idx)}
                        >
                          <img src={resolveGenericMediaUrl(src)} alt={`Thumb ${idx + 1}`} />
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="pm-empty">No photos left for {viewerPet.name}.</div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default PawMemoriesPage;
