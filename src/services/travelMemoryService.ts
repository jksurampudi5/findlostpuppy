import { doc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebaseConfig';

export interface TravelMemory {
  id: string;
  userId?: string;
  placeName: string;
  lat: number;
  lon: number;
  photoDataUrl: string;
  cloudinaryFolder: 'places_visited';
  dateIso: string;
  travelledM: number;
  durationSec: number;
}

const STORAGE_KEY = 'findlostpuppy_places_visited_v1';

export const travelMemoryService = {
  getAll(): TravelMemory[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll(items: TravelMemory[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
    }
  },

  add(memory: Omit<TravelMemory, 'id' | 'cloudinaryFolder'>): TravelMemory {
    const entry: TravelMemory = {
      ...memory,
      id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      cloudinaryFolder: 'places_visited',
    };
    const next = [entry, ...this.getAll()];
    this.saveAll(next);
    void this.syncToFirestore(entry);
    return entry;
  },

  updatePhoto(id: string, photoDataUrl: string): TravelMemory[] {
    const next = this.getAll().map((m) =>
      m.id === id ? { ...m, photoDataUrl, cloudinaryFolder: 'places_visited' as const } : m
    );
    this.saveAll(next);
    const updated = next.find((m) => m.id === id);
    if (updated) void this.syncToFirestore(updated);
    return next;
  },

  remove(id: string): TravelMemory[] {
    const next = this.getAll().filter((m) => m.id !== id);
    this.saveAll(next);
    return next;
  },

  async syncToFirestore(entry: TravelMemory): Promise<void> {
    if (!db || !isFirebaseConfigured()) return;
    try {
      await setDoc(doc(db, 'places_visited', entry.id), {
        id: entry.id,
        userId: entry.userId || null,
        placeName: entry.placeName,
        lat: entry.lat,
        lon: entry.lon,
        photoUrl: entry.photoDataUrl || '',
        cloudinaryFolder: 'places_visited',
        dateIso: entry.dateIso,
        travelledM: entry.travelledM,
        durationSec: entry.durationSec,
      }, { merge: true });
    } catch {
      // Offline / rules pending — local copy remains safely persisted
    }
  },

  async pullFromFirestore(): Promise<TravelMemory[]> {
    if (!db || !isFirebaseConfigured()) return this.getAll();
    try {
      const snap = await getDocs(collection(db, 'places_visited'));
      const remote: TravelMemory[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: data.id || d.id,
          userId: data.userId || undefined,
          placeName: data.placeName || 'Visited Place',
          lat: Number(data.lat) || 0,
          lon: Number(data.lon) || 0,
          photoDataUrl: data.photoUrl || '',
          cloudinaryFolder: 'places_visited',
          dateIso: data.dateIso || new Date().toISOString(),
          travelledM: Number(data.travelledM) || 0,
          durationSec: Number(data.durationSec) || 0,
        };
      });
      if (remote.length > 0) {
        const mergedMap = new Map<string, TravelMemory>();
        [...remote, ...this.getAll()].forEach((m) => {
          if (!mergedMap.has(m.id)) mergedMap.set(m.id, m);
        });
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime()
        );
        this.saveAll(merged);
        return merged;
      }
    } catch {
      // Offline / rules pending — keep local list
    }
    return this.getAll();
  },
};
