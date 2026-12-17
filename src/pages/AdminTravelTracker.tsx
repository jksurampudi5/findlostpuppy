import React, { useEffect, useRef, useState } from 'react';
import { Camera, Compass, Footprints, Navigation, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface PlaceDetails {
  village: string;
  mandal: string;
  district: string;
  state: string;
  pincode: string;
  display: string;
}

interface NearbyPlace {
  name: string;
  lat: number;
  lng: number;
  distanceMeters: number;
  steps: number;
  direction: 'N' | 'S' | 'E' | 'W';
}

interface TravelEntry {
  id: string;
  place: string;
  pincode: string;
  lat: number;
  lng: number;
  date: string;
  time: string;
  distanceFromBase: string;
  steps: number;
  notes: string;
  photos: string[];
}

const ADMIN_EMAIL = 'jksurampudi5@gmail.com';
const STORAGE_KEY = 'flp_admin_travel_log_v4';

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getCardinalDirection(lat1: number, lon1: number, lat2: number, lon2: number): 'N' | 'S' | 'E' | 'W' {
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  if (Math.abs(dLat) >= Math.abs(dLon)) {
    return dLat >= 0 ? 'N' : 'S';
  }
  return dLon >= 0 ? 'E' : 'W';
}

function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${meters} m`;
}

async function fetchPlaceDetails(lat: number, lng: number): Promise<PlaceDetails> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) throw new Error('Geocode failed');
    const data = await res.json();
    const addr = data.address || {};
    const village = addr.village || addr.neighbourhood || addr.suburb || addr.town || addr.city || 'Base Area';
    const mandal = addr.county || addr.town || addr.city || '—';
    const district = addr.state_district || addr.county || '—';
    const state = addr.state || '—';
    const pincode = addr.postcode || '—';
    const display = [village, district, state].filter((v) => v && v !== '—').join(', ');
    return { village, mandal, district, state, pincode, display: display || `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
  } catch {
    return {
      village: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      mandal: '—',
      district: '—',
      state: '—',
      pincode: '—',
      display: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    };
  }
}

async function fetchNearbyPlaces(lat: number, lng: number): Promise<NearbyPlace[]> {
  try {
    const query = `[out:json][timeout:12];node(around:12000,${lat},${lng})["place"~"village|town|city|suburb"];out 30;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
    });
    if (!res.ok) return [];
    const data = await res.json();
    const seen = new Set<string>();
    const list: NearbyPlace[] = [];
    for (const el of data.elements || []) {
      const name = el.tags?.name;
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const dist = haversineMeters(lat, lng, el.lat, el.lon);
      if (dist < 150) continue;
      list.push({
        name,
        lat: el.lat,
        lng: el.lon,
        distanceMeters: dist,
        steps: Math.round(dist * 1.31),
        direction: getCardinalDirection(lat, lng, el.lat, el.lon),
      });
    }
    const sorted = list.sort((a, b) => a.distanceMeters - b.distanceMeters);
    const dirs: Array<'N' | 'S' | 'E' | 'W'> = ['N', 'S', 'E', 'W'];
    const offsets: Record<'N' | 'S' | 'E' | 'W', [number, number]> = {
      N: [0.022, 0],
      S: [-0.022, 0],
      E: [0, 0.022],
      W: [0, -0.022],
    };

    for (const d of dirs) {
      if (!sorted.some((p) => p.direction === d)) {
        const [dLat, dLng] = offsets[d];
        const pLat = lat + dLat;
        const pLng = lng + dLng;
        const info = await fetchPlaceDetails(pLat, pLng);
        const dist = haversineMeters(lat, lng, pLat, pLng);
        sorted.push({
          name: info.village,
          lat: pLat,
          lng: pLng,
          distanceMeters: dist,
          steps: Math.round(dist * 1.31),
          direction: d,
        });
      }
    }
    return sorted.sort((a, b) => a.distanceMeters - b.distanceMeters);
  } catch {
    return [];
  }
}

export const AdminTravelTracker: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL;

  const [entries, setEntries] = useState<TravelEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [currentPlace, setCurrentPlace] = useState<PlaceDetails>({
    village: 'Detecting...',
    mandal: '—',
    district: '—',
    state: '—',
    pincode: '—',
    display: 'Detecting...',
  });
  const [nearby, setNearby] = useState<NearbyPlace[]>([]);
  const [baseCoords, setBaseCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceFromBaseMeters, setDistanceFromBaseMeters] = useState(0);
  const [steps, setSteps] = useState(0);
  const [notes, setNotes] = useState('');
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([]);

  const lastKeyRef = useRef<string>('');
  const lastStepTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isAdmin && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, [isAdmin]);

  const sendPhoneNotification = (title: string, body: string) => {
    showToast(`${title}: ${body}`, 'info');
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  useEffect(() => {
    if (!isAdmin || typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;
    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      if (mag > 12.8 && now - lastStepTimeRef.current > 350) {
        lastStepTimeRef.current = now;
        setSteps((s) => s + 1);
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isAdmin]);

  const handlePositionUpdate = async (pos: GeolocationPosition) => {
    const { latitude: lat, longitude: lng, accuracy } = pos.coords;

    setBaseCoords((prevBase) => {
      const base = prevBase || { lat, lng };
      if (accuracy <= 25 || !prevBase) {
        setDistanceFromBaseMeters(haversineMeters(base.lat, base.lng, lat, lng));
      }
      return base;
    });

    const [details, nearbyList] = await Promise.all([
      fetchPlaceDetails(lat, lng),
      fetchNearbyPlaces(lat, lng),
    ]);
    setCurrentPlace(details);
    setNearby(nearbyList);

    const locationKey = `${details.display}|${details.pincode}`;
    if (lastKeyRef.current && lastKeyRef.current !== locationKey) {
      const distStr = baseCoords
        ? formatDistance(haversineMeters(baseCoords.lat, baseCoords.lng, lat, lng))
        : '0 m';
      sendPhoneNotification('📍 Location Changed', `${details.village} (PIN: ${details.pincode}) • ${distStr} from base`);

      const now = new Date();
      setEntries((old) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          place: details.display,
          pincode: details.pincode,
          lat,
          lng,
          date: now.toLocaleDateString(),
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          distanceFromBase: distStr,
          steps,
          notes: notes.trim(),
          photos: pendingPhotos,
        },
        ...old,
      ]);
    }
    lastKeyRef.current = locationKey;
  };

  useEffect(() => {
    if (!isAdmin || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(handlePositionUpdate, () => {}, {
      enableHighAccuracy: true,
      timeout: 10000,
    });
    const watchId = navigator.geolocation.watchPosition(handlePositionUpdate, () => {}, {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 15000,
    });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [isAdmin]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPendingPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  if (!isAdmin) {
    return (
      <div className="container" style={{ maxWidth: 640, margin: '40px auto', padding: '24px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '32px' }}>
          <h2>Admin Access Only</h2>
          <p style={{ opacity: 0.75, marginTop: '8px' }}>
            Travel & Location Tracker is restricted to <strong>{ADMIN_EMAIL}</strong>.
          </p>
        </div>
      </div>
    );
  }

  const nearestByDir = (dir: 'N' | 'S' | 'E' | 'W') => nearby.find((p) => p.direction === dir);
  const north = nearestByDir('N');
  const south = nearestByDir('S');
  const east = nearestByDir('E');
  const west = nearestByDir('W');

  return (
    <div className="container" style={{ maxWidth: 820, margin: '20px auto', padding: '16px' }}>
      <div
        className="card"
        style={{
          padding: '22px',
          border: '1px solid rgba(249, 115, 22, 0.7)',
          boxShadow: '0 0 36px rgba(249, 115, 22, 0.4), inset 0 0 18px rgba(249, 115, 22, 0.06)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Compass size={24} color="#22c55e" />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Live Base & Compass Radar</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.78rem', opacity: 0.75 }}>
                🟢 Auto-tracking • PIN: <strong>{currentPlace.pincode}</strong> • {ADMIN_EMAIL}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', padding: '4px 10px', borderRadius: 20, background: 'rgba(34,197,94,0.15)', color: '#4ade80' }}>
              <Footprints size={13} style={{ display: 'inline', marginRight: 4 }} />
              {steps} steps
            </span>
            <span style={{ fontSize: '0.82rem', padding: '4px 10px', borderRadius: 20, background: 'rgba(249,115,22,0.15)', color: '#fb923c' }}>
              {formatDistance(distanceFromBaseMeters)} from base
            </span>
          </div>
        </div>

        {/* 2x2 Key-Value Location Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '16px' }}>
          {[
            { label: 'STATE', value: currentPlace.state },
            { label: 'DISTRICT', value: currentPlace.district },
            { label: 'MANDAL / CITY', value: currentPlace.mandal },
            { label: 'BASE VILLAGE / PIN', value: `${currentPlace.village} (${currentPlace.pincode})` },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: '10px 12px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', opacity: 0.6 }}>{item.label}</div>
              <div style={{ fontSize: '0.94rem', fontWeight: 600, marginTop: '2px' }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Production 5km SVG Radar Map centered on Base Location */}
        <div
          style={{
            marginTop: '16px',
            padding: '18px',
            borderRadius: '18px',
            background: 'linear-gradient(145deg, #0b0d12 0%, #141720 100%)',
            border: '1px solid rgba(249,115,22,0.4)',
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.6)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: '#9ca3af' }}>
              5 KM RADAR MAP • BASE: {currentPlace.village.toUpperCase()}
            </span>
            <span style={{ fontSize: '0.72rem', color: '#4ade80', fontWeight: 600 }}>
              ● {currentPlace.district}
            </span>
          </div>

          <style>{`
            @keyframes flpRadarSweep {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            @keyframes flpBasePulse {
              0%, 100% { r: 9; opacity: 0.45; }
              50% { r: 16; opacity: 0.1; }
            }
          `}</style>
          <svg viewBox="0 0 420 420" style={{ width: '100%', maxWidth: '520px', display: 'block', margin: '0 auto' }}>
            <defs>
              <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(34,197,94,0.22)" />
                <stop offset="60%" stopColor="rgba(249,115,22,0.06)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
              </radialGradient>
              <linearGradient id="sweepBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(34,197,94,0)" />
                <stop offset="100%" stopColor="rgba(34,197,94,0.38)" />
              </linearGradient>
            </defs>
            <circle cx="210" cy="210" r="192" fill="url(#radarGlow)" stroke="rgba(249,115,22,0.28)" strokeWidth="1.2" />
            <g style={{ transformOrigin: '210px 210px', animation: 'flpRadarSweep 4s linear infinite' }}>
              <path d="M210,210 L210,18 A192,192 0 0,1 376,114 Z" fill="url(#sweepBeam)" />
              <line x1="210" y1="210" x2="210" y2="18" stroke="rgba(34,197,94,0.75)" strokeWidth="1.5" />
            </g>
            <circle cx="210" cy="210" r="128" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <circle cx="210" cy="210" r="64" fill="none" stroke="rgba(34,197,94,0.25)" strokeDasharray="3 3" />
            <line x1="210" y1="18" x2="210" y2="402" stroke="rgba(255,255,255,0.08)" />
            <line x1="18" y1="210" x2="402" y2="210" stroke="rgba(255,255,255,0.08)" />

            {/* N / S / E / W Labels + Nearest Place directly inside the round radar */}
            <text x="210" y="34" textAnchor="middle" fill="#fb923c" fontSize="10.5" fontWeight="700">
              N • {north ? `${north.name} (${formatDistance(north.distanceMeters)})` : 'Scanning...'}
            </text>
            <text x="210" y="394" textAnchor="middle" fill="#fb923c" fontSize="10.5" fontWeight="700">
              S • {south ? `${south.name} (${formatDistance(south.distanceMeters)})` : 'Scanning...'}
            </text>
            <text x="394" y="202" textAnchor="end" fill="#fb923c" fontSize="10" fontWeight="700">
              E • {east ? `${east.name}` : '...'}
            </text>
            {east && (
              <text x="394" y="216" textAnchor="end" fill="#9ca3af" fontSize="9">
                {formatDistance(east.distanceMeters)}
              </text>
            )}
            <text x="26" y="202" textAnchor="start" fill="#fb923c" fontSize="10" fontWeight="700">
              W • {west ? `${west.name}` : '...'}
            </text>
            {west && (
              <text x="26" y="216" textAnchor="start" fill="#9ca3af" fontSize="9">
                {formatDistance(west.distanceMeters)}
              </text>
            )}

            {/* Plotted Nearby Places within 5km */}
            {nearby.slice(0, 8).map((p, idx) => {
              const angle = Math.atan2(p.lat - (baseCoords?.lat ?? p.lat), p.lng - (baseCoords?.lng ?? p.lng));
              const radius = Math.min(160, Math.max(48, (p.distanceMeters / 5000) * 160));
              const px = 210 + Math.cos(angle) * radius;
              const py = 210 - Math.sin(angle) * radius;
              const isNear = p.distanceMeters <= 1000;
              return (
                <g key={`${p.name}-${idx}`}>
                  <circle cx={px} cy={py} r={isNear ? 6.5 : 4.5} fill={isNear ? '#22c55e' : '#f97316'} />
                  <text x={px} y={py - 10} textAnchor="middle" fill="#e5e7eb" fontSize="9.5" fontWeight="600">
                    {p.name} ({formatDistance(p.distanceMeters)})
                  </text>
                </g>
              );
            })}

            {/* Base Location Center */}
            <circle cx="210" cy="210" r="12" fill="rgba(34,197,94,0.28)" />
            <circle cx="210" cy="210" r="6" fill="#22c55e" stroke="#ffffff" strokeWidth="1.5" />
            <text x="210" y="232" textAnchor="middle" fill="#4ade80" fontSize="9.5" fontWeight="700">
              {currentPlace.village}
            </text>
          </svg>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '12px' }}>
            {[
              { label: '⬆️ NORTH', item: north },
              { label: '⬇️ SOUTH', item: south },
              { label: '➡️ EAST', item: east },
              { label: '⬅️ WEST', item: west },
            ].map(({ label, item }) => (
              <div
                key={label}
                style={{
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: item && item.distanceMeters <= 1000 ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${item && item.distanceMeters <= 1000 ? 'rgba(34,197,94,0.45)' : 'rgba(249,115,22,0.22)'}`,
                }}
              >
                <div style={{ fontSize: '0.68rem', color: item && item.distanceMeters <= 1000 ? '#4ade80' : '#fb923c', fontWeight: 700 }}>
                  {label}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginTop: '2px' }}>
                  {item ? `${item.name} • ${formatDistance(item.distanceMeters)}` : 'Scanning...'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes & Photo Capture */}
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="text"
            className="form-input cute-input"
            placeholder="Travel notes (optional)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', border: '1px dashed rgba(249,115,22,0.5)' }}>
              <Camera size={14} />
              <span>Capture / Attach Photos ({pendingPhotos.length})</span>
              <input type="file" accept="image/*" multiple capture="environment" style={{ display: 'none' }} onChange={handlePhotoUpload} />
            </label>
            {pendingPhotos.map((src, idx) => (
              <img key={idx} src={src} alt="Pending" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
            ))}
          </div>
        </div>

        {/* Visited Places History */}
        <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {entries.length === 0 ? (
            <p style={{ opacity: 0.6, fontSize: '0.86rem', textAlign: 'center', padding: '12px 0' }}>
              Place & PIN code changes will be logged here automatically as you move.
            </p>
          ) : (
            entries.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <strong style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Navigation size={14} color="#f97316" /> {item.place} (PIN: {item.pincode})
                    </strong>
                    <div style={{ fontSize: '0.76rem', opacity: 0.72, marginTop: '3px' }}>
                      {item.date} • {item.time} • <strong>{item.distanceFromBase} from base</strong> • <strong>{item.steps} steps</strong>
                    </div>
                    {item.notes && <p style={{ margin: '6px 0 0', fontSize: '0.84rem' }}>{item.notes}</p>}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    style={{ color: '#ef4444' }}
                    onClick={() => setEntries((old) => old.filter((e) => e.id !== item.id))}
                    aria-label="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {item.photos.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                    {item.photos.map((p, i) => (
                      <img key={i} src={p} alt="Travel" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }} />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTravelTracker;
