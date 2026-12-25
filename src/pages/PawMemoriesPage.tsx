import React, { useEffect, useState } from 'react';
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
  const { user } = useAuth();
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

  const loadMemories = () => {
    const all = storageService.getAllPets();
    const mine = all.filter((p) => {
      const isMemory = p.destination === 'PAW_MEMORIES' || String(p.id || '').startsWith('memory-');
      if (!isMemory) return false;
      if (!user) return false;
      if (user.isAdmin) return true;
      return p.ownerId === user.id || p.ownerId === `owner-${user.id}`;
    });
    setPets(mine);
    if (viewerPet) {
      const updated = mine.find((p) => p.id === viewerPet.id) || null;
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
        setViewerIndex((i) => (i + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setViewerIndex((i) => (i - 1 + photos.length) % photos.length);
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
    const arr = Array.from(files);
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
      for (const file of newFiles) {
        const url = await uploadToCloudinaryOrCompress(petId, file);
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
    if (!files || files.length === 0) return;
    showToast('Uploading photos...', 'info');
    const added: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadToCloudinaryOrCompress(pet.id, file);
      if (url) added.push(url);
    }
    if (added.length === 0) {
      showToast('Could not upload selected photo(s).', 'warning');
      return;
    }
    const updated: DogProfile = {
      ...pet,
      photos: [...getPetPhotos(pet), ...added],
      primaryPhoto: pet.primaryPhoto || added[0],
      updatedAt: new Date().toISOString(),
    };
    storageService.savePetProfile(updated);
    await firebaseSyncService.syncPet(updated).catch(() => {});
    loadMemories();
    showToast(`Added ${added.length} more photo${added.length > 1 ? 's' : ''}!`, 'success');
  };

  const handleDeletePhoto = async (pet: DogProfile, photoUrl: string) => {
    const ok = window.confirm('Delete this memory photo? This cannot be undone.');
    if (!ok) return;
    const remaining = getPetPhotos(pet).filter((p) => p !== photoUrl);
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
          <button
            type="button"
            className="pm-add-btn"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={17} />
            <span>Add Memory</span>
          </button>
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
                  <th>Memory</th>
                  <th>Pet Name</th>
                  <th>Photos</th>
                  <th>Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pets.map((pet) => {
                  const photos = getPetPhotos(pet);
                  const cover = resolveGenericMediaUrl(photos[0]);
                  return (
                    <tr key={pet.id} className="pm-table-row">
                      <td>
                        <button
                          type="button"
                          className="pm-thumb-btn"
                          onClick={() => {
                            setViewerPet(pet);
                            setViewerIndex(0);
                          }}
                          title={`Open ${pet.name}'s gallery`}
                        >
                          {cover ? (
                            <img src={cover} alt={pet.name} onError={(e) => handleDogImageError(e)} />
                          ) : (
                            <Images size={22} />
                          )}
                        </button>
                      </td>
                      <td>
                        <strong className="pm-row-name">{pet.name}</strong>
                        {pet.memoryStory && <p className="pm-row-story">{pet.memoryStory}</p>}
                      </td>
                      <td>
                        <span className="pm-count-pill">
                          <Images size={13} />
                          {photos.length}
                        </span>
                      </td>
                      <td className="pm-date-cell">
                        {new Date(pet.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="pm-row-actions">
                          <button
                            type="button"
                            className="pm-view-btn-sm"
                            onClick={() => {
                              setViewerPet(pet);
                              setViewerIndex(0);
                            }}
                          >
                            View Gallery
                          </button>
                          <label className="pm-upload-label" title="Add more photos">
                            <Camera size={14} />
                            <span>Add</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              hidden
                              onChange={(e) => void handleAddMorePhotos(pet, e.target.files)}
                            />
                          </label>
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
              <h2>{viewerPet.name}</h2>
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
                      onClick={() =>
                        setViewerIndex((i) => (i - 1 + viewerPhotos.length) % viewerPhotos.length)
                      }
                    >
                      <ChevronLeft size={24} />
                    </button>
                  )}

                  <img
                    key={viewerPhotos[viewerIndex]}
                    src={resolveGenericMediaUrl(viewerPhotos[viewerIndex])}
                    alt={`${viewerPet.name} memory ${viewerIndex + 1}`}
                    className="pm-lightbox-img"
                  />

                  {viewerPhotos.length > 1 && (
                    <button
                      type="button"
                      className="pm-nav-btn pm-nav-next"
                      aria-label="Next photo"
                      onClick={() => setViewerIndex((i) => (i + 1) % viewerPhotos.length)}
                    >
                      <ChevronRight size={24} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="pm-lightbox-del"
                    aria-label="Delete this photo"
                    onClick={() => void handleDeletePhoto(viewerPet, viewerPhotos[viewerIndex])}
                  >
                    <Trash2 size={15} />
                    <span>Delete Photo</span>
                  </button>
                </div>

                {viewerPhotos.length > 1 && (
                  <div className="pm-thumb-strip">
                    {viewerPhotos.map((src, idx) => (
                      <button
                        key={`${src.slice(0, 20)}-${idx}`}
                        type="button"
                        className={`pm-strip-item${idx === viewerIndex ? ' is-active' : ''}`}
                        onClick={() => setViewerIndex(idx)}
                      >
                        <img src={resolveGenericMediaUrl(src)} alt={`Thumb ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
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
