import statesData from '../data/location/states.json';
import districtsData from '../data/location/districts.json';
import subdistrictsData from '../data/location/subdistricts.json';
import type {
  LocationState,
  LocationDistrict,
  LocationSubDistrict,
  LocationLocality,
} from '../types';
import { normalizeToEnglishText } from '../utils/indicTransliteration';

export interface LocationMatchResult {
  state: LocationState;
  district: LocationDistrict;
  subDistrict?: LocationSubDistrict;
  locality?: LocationLocality;
}

// Vite glob loader for code-split district locality files
const localityModules = import.meta.glob<LocationLocality[] | { default: LocationLocality[] }>(
  '../data/location/localities/*.json'
);

// Common Indian city/regional aliases mapping to official LGD districts
const DISTRICT_ALIASES: Record<string, string> = {
  // Andhra Pradesh & Telangana
  vijayawada: 'Ntr',
  bangalore: 'Bengaluru Urban',
  bengaluru: 'Bengaluru Urban',
  vizag: 'Visakhapatnam',
  visakha: 'Visakhapatnam',
  secunderabad: 'Hyderabad',
  cyberabad: 'Hyderabad',
  shaikpet: 'Hyderabad',
  rajahmundry: 'East Godavari',
  bhimavaram: 'West Godavari',
  machilipatnam: 'Krishna',
  tirupati: 'Tirupati',
  kadapa: 'Y.S.R. Kadapa',
  nellore: 'Sri Potti Sriramulu Nellore',
  konaseema: 'Dr. B.R. Ambedkar Konaseema',
  manyam: 'Parvathipuram Manyam',
  alluri: 'Alluri Sitharama Raju',
  puttaparthi: 'Sri Sathya Sai',
  hanamkonda: 'Hanamkonda',
  warangal: 'Warangal',
  kukatpally: 'Medchal Malkajgiri',
  malkajgiri: 'Medchal Malkajgiri',
  gajuwaka: 'Visakhapatnam',
  madhapur: 'Ranga Reddy',
  serilingampally: 'Ranga Reddy',
  serilingampalle: 'Ranga Reddy',
  gachibowli: 'Ranga Reddy',
  whitefield: 'Bengaluru Urban',
  koramangala: 'Bengaluru Urban',
  indiranagar: 'Bengaluru Urban',
  jayanagar: 'Bengaluru Urban',

  // Delhi NCR
  ncr: 'Central Delhi',
  gurgaon: 'Gurgaon',
  gurugram: 'Gurgaon',
  noida: 'Gautam Buddha Nagar',
  ghaziabad: 'Ghaziabad',
  faridabad: 'Faridabad',
  cp: 'New Delhi',
  dwarka: 'South West Delhi',
  rohini: 'North West Delhi',

  // Maharashtra
  mumbai: 'Mumbai',
  bombay: 'Mumbai',
  'mumbai city': 'Mumbai',
  'mumbai suburban': 'Mumbai Suburban',
  bandra: 'Mumbai Suburban',
  andheri: 'Mumbai Suburban',
  borivali: 'Mumbai Suburban',
  thane: 'Thane',
  'navi mumbai': 'Thane',
  pune: 'Pune',
  poona: 'Pune',
  nagpur: 'Nagpur',
  nashik: 'Nashik',
  aurangabad: 'Aurangabad',

  // Tamil Nadu
  madras: 'Chennai',
  chennai: 'Chennai',
  coimbatore: 'Coimbatore',
  kovai: 'Coimbatore',
  madurai: 'Madurai',
  trichy: 'Tiruchirappalli',
  tiruchirappalli: 'Tiruchirappalli',
  salem: 'Salem',

  // West Bengal
  calcutta: 'Kolkata',
  kolkata: 'Kolkata',
  howrah: 'Howrah',
  darjeeling: 'Darjiling',
  siliguri: 'Darjiling',

  // Gujarat
  ahmedabad: 'Ahmadabad',
  ahmadabad: 'Ahmadabad',
  surat: 'Surat',
  baroda: 'Vadodara',
  vadodara: 'Vadodara',
  rajkot: 'Rajkot',

  // Kerala
  cochin: 'Ernakulam',
  kochi: 'Ernakulam',
  ernakulam: 'Ernakulam',
  trivandrum: 'Thiruvananthapuram',
  thiruvananthapuram: 'Thiruvananthapuram',
  calicut: 'Kozhikode',
  kozhikode: 'Kozhikode',

  // North / Central / East / UTs
  jaipur: 'Jaipur',
  jodhpur: 'Jodhpur',
  udaipur: 'Udaipur',
  lucknow: 'Lucknow',
  kanpur: 'Kanpur Nagar',
  varanasi: 'Varanasi',
  kashi: 'Varanasi',
  benaras: 'Varanasi',
  prayagraj: 'Prayagraj',
  allahabad: 'Prayagraj',
  agra: 'Agra',
  patna: 'Patna',
  ranchi: 'Ranchi',
  bhopal: 'Bhopal',
  indore: 'Indore',
  chandigarh: 'Chandigarh',
  amritsar: 'Amritsar',
  ludhiana: 'Ludhiana',
  dehradun: 'Dehradun',
  shimla: 'Shimla',
  srinagar: 'Srinagar',
  jammu: 'Jammu',
  leh: 'Leh',
  guwahati: 'Kamrup Metropolitan',
  bhubaneswar: 'Khordha',
  cuttack: 'Cuttack',
};

function normalizeStem(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/mandal|taluk|tehsil|district|\(urban\)|\(rural\)|\(mdl\)/gi, '')
    .trim()
    .replace(/palle$/, 'pally')
    .replace(/puram$/, 'pur')
    .replace(/uru$/, 'ur')
    .replace(/gudem$/, 'guda')
    .replace(/peta$/, 'pet');
}

class LocationService {
  private states: LocationState[] = statesData as LocationState[];
  private districts: LocationDistrict[] = districtsData as LocationDistrict[];
  private subdistricts: LocationSubDistrict[] = subdistrictsData as LocationSubDistrict[];
  private localityCache: Map<number, LocationLocality[]> = new Map();

  /**
   * Get all 28 States and 8 Union Territories of India
   */
  getStates(): LocationState[] {
    return [...this.states].sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Allowed operational states for Adoption listings (Anti-smuggling regional boundary)
   * Strictly: Telangana (36), Andhra Pradesh (28), Karnataka (29)
   */
  getAdoptionStates(): LocationState[] {
    const allowed = new Set([36, 28, 29]);
    return this.states
      .filter((s) => allowed.has(s.code))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Checks if a given state is within the allowed 3-state adoption jurisdiction
   */
  isAllowedAdoptionState(stateCodeOrName?: number | string | null): boolean {
    if (!stateCodeOrName) return false;
    const st = this.getState(stateCodeOrName);
    if (!st) return false;
    return st.code === 36 || st.code === 28 || st.code === 29;
  }

  /**
   * Get state by code, name, or standard shortCode
   */
  getState(stateCodeOrName: number | string): LocationState | undefined {
    if (typeof stateCodeOrName === 'number') {
      return this.states.find((s) => s.code === stateCodeOrName);
    }
    const clean = stateCodeOrName.trim().toLowerCase();
    if (!clean) return undefined;
    return this.states.find(
      (s) =>
        s.name.toLowerCase() === clean ||
        s.shortCode.toLowerCase() === clean ||
        clean.includes(s.name.toLowerCase()) ||
        s.name.toLowerCase().includes(clean)
    );
  }

  /**
   * Get all districts for a given state
   */
  getDistricts(stateCodeOrName: number | string): LocationDistrict[] {
    const st = this.getState(stateCodeOrName);
    if (!st) return [];
    return this.districts
      .filter((d) => d.stateCode === st.code)
      .sort((a, b) => a.districtName.localeCompare(b.districtName));
  }

  /**
   * Find district by code or name with aliases and subdistrict fallback
   */
  getDistrict(
    stateCodeOrName: number | string,
    districtCodeOrName: number | string
  ): LocationDistrict | undefined {
    const districts = this.getDistricts(stateCodeOrName);
    if (typeof districtCodeOrName === 'number') {
      return districts.find((d) => d.districtCode === districtCodeOrName);
    }
    const clean = districtCodeOrName.trim().toLowerCase().replace(/\s*district/i, '');
    if (!clean) return undefined;
    // 1. Exact match first
    const exact = districts.find(
      (d) => d.districtName.toLowerCase() === clean
    );
    if (exact) return exact;

    // 2. Substring / fuzzy match
    const subMatch = districts.find(
      (d) =>
        d.districtName.toLowerCase().includes(clean) ||
        clean.includes(d.districtName.toLowerCase())
    );
    if (subMatch) return subMatch;

    // 3. Alias dictionary check
    for (const [alias, targetDist] of Object.entries(DISTRICT_ALIASES)) {
      if (clean.includes(alias) || alias.includes(clean)) {
        const found = districts.find((d) => d.districtName.toLowerCase() === targetDist.toLowerCase());
        if (found) return found;
      }
    }

    // 4. Check subdistricts in this state to recover parent district
    const state = this.getState(stateCodeOrName);
    if (state) {
      const stemClean = normalizeStem(clean);
      const sub = this.subdistricts.find(
        (s) =>
          s.stateCode === state.code &&
          (normalizeStem(s.subDistrictName) === stemClean ||
            normalizeStem(s.subDistrictName).includes(stemClean) ||
            stemClean.includes(normalizeStem(s.subDistrictName)))
      );
      if (sub) {
        return districts.find((d) => d.districtCode === sub.districtCode);
      }
    }

    return undefined;
  }

  /**
   * Get all mandals/taluks for a given district
   */
  getSubDistricts(districtCodeOrName: number | string, stateCodeOrName?: number | string): LocationSubDistrict[] {
    let targetDistrictCode: number | undefined;

    if (typeof districtCodeOrName === 'number') {
      targetDistrictCode = districtCodeOrName;
    } else if (stateCodeOrName) {
      // Check normal order (stateCodeOrName is state, districtCodeOrName is district)
      let d = this.getDistrict(stateCodeOrName, districtCodeOrName);
      // Check inverted order (if caller passed state as 1st arg and district as 2nd arg)
      if (!d) {
        d = this.getDistrict(districtCodeOrName, stateCodeOrName);
      }
      targetDistrictCode = d?.districtCode;
    } else {
      const clean = districtCodeOrName.trim().toLowerCase().replace(/\s*district/i, '');
      const d = this.districts.find(
        (item) =>
          item.districtName.toLowerCase() === clean ||
          item.districtName.toLowerCase().includes(clean)
      );
      targetDistrictCode = d?.districtCode;
    }

    if (!targetDistrictCode) return [];

    return this.subdistricts
      .filter((s) => s.districtCode === targetDistrictCode)
      .sort((a, b) => a.subDistrictName.localeCompare(b.subDistrictName));
  }

  /**
   * Find subdistrict by code or name within a district with stem normalization
   */
  getSubDistrict(
    districtCode: number,
    subDistrictCodeOrName: number | string
  ): LocationSubDistrict | undefined {
    const list = this.getSubDistricts(districtCode);
    if (typeof subDistrictCodeOrName === 'number') {
      return list.find((s) => s.subDistrictCode === subDistrictCodeOrName);
    }
    const clean = subDistrictCodeOrName
      .trim()
      .toLowerCase()
      .replace(/\s*\(mdl\)/i, '')
      .replace(/\s*mandal/i, '')
      .replace(/\s*taluk/i, '')
      .replace(/\s*\(urban\)/i, '')
      .replace(/\s*\(rural\)/i, '')
      .trim();

    if (!clean) return undefined;
    const exact = list.find((s) => s.subDistrictName.toLowerCase() === clean);
    if (exact) return exact;

    const stemClean = normalizeStem(clean);
    const stemMatch = list.find((s) => {
      const sStem = normalizeStem(s.subDistrictName);
      return sStem === stemClean || sStem.includes(stemClean) || stemClean.includes(sStem);
    });
    if (stemMatch) return stemMatch;

    return list.find(
      (s) =>
        s.subDistrictName.toLowerCase().includes(clean) ||
        clean.includes(s.subDistrictName.toLowerCase())
    );
  }

  /**
   * Asynchronously load and cache localities for a district
   * Supports both direct district files (501.json) and state bundles (state_27.json)
   */
  async loadDistrictLocalities(districtCode: number): Promise<LocationLocality[]> {
    if (this.localityCache.has(districtCode)) {
      return this.localityCache.get(districtCode)!;
    }

    try {
      let data: LocationLocality[] = [];

      if (localityModules) {
        // 1. Direct district code match (AP, TG, KA: 501.json, 745.json, etc.)
        const directKey = Object.keys(localityModules).find((k) =>
          k.endsWith(`/${districtCode}.json`)
        );
        if (directKey) {
          const mod = await localityModules[directKey]();
          data = Array.isArray(mod) ? mod : (mod as any).default || (mod as any);
        } else {
          // 2. State-level bundle match (state_{stateCode}.json)
          const dist = this.districts.find((d) => d.districtCode === districtCode);
          if (dist) {
            const stateKey = Object.keys(localityModules).find((k) =>
              k.endsWith(`/state_${dist.stateCode}.json`)
            );
            if (stateKey) {
              const mod = await localityModules[stateKey]();
              const fullStateData: LocationLocality[] = Array.isArray(mod)
                ? mod
                : (mod as any).default || (mod as any);
              data = fullStateData.filter((l) => l.districtCode === districtCode);
            }
          }
        }
      }

      this.localityCache.set(districtCode, data);
      return data;
    } catch (err) {
      console.error(`Failed to load localities for district ${districtCode}`, err);
      return [];
    }
  }

  /**
   * Get localities for a given mandal/subdistrict
   * Gracefully synthesizes standard administrative localities if none exist in files
   */
  async getLocalities(
    districtCode: number,
    subDistrictCode?: number
  ): Promise<LocationLocality[]> {
    const districtLocalities = await this.loadDistrictLocalities(districtCode);
    if (!subDistrictCode) {
      return districtLocalities;
    }
    const filtered = districtLocalities
      .filter((l) => l.subDistrictCode === subDistrictCode)
      .sort((a, b) => a.localityName.localeCompare(b.localityName));

    if (filtered.length > 0) {
      return filtered;
    }

    // Graceful synthesized localities for any Mandal/Tehsil/Taluk in India
    const sub = this.subdistricts.find((s) => s.subDistrictCode === subDistrictCode);
    const dist = this.districts.find((d) => d.districtCode === districtCode);
    if (sub && dist) {
      const type = (sub.subDistrictType as any) || 'Mandal';
      return [
        {
          stateCode: dist.stateCode,
          stateName: dist.stateName,
          districtCode: dist.districtCode,
          districtName: dist.districtName,
          subDistrictCode: sub.subDistrictCode,
          subDistrictName: sub.subDistrictName,
          subDistrictType: type,
          localityCode: sub.subDistrictCode * 1000 + 1,
          localityName: `${sub.subDistrictName} Town / Central`,
          localityType: 'TOWN',
        },
        {
          stateCode: dist.stateCode,
          stateName: dist.stateName,
          districtCode: dist.districtCode,
          districtName: dist.districtName,
          subDistrictCode: sub.subDistrictCode,
          subDistrictName: sub.subDistrictName,
          subDistrictType: type,
          localityCode: sub.subDistrictCode * 1000 + 2,
          localityName: `${sub.subDistrictName} Market / Main Colony`,
          localityType: 'URBAN_LOCALITY',
        },
        {
          stateCode: dist.stateCode,
          stateName: dist.stateName,
          districtCode: dist.districtCode,
          districtName: dist.districtName,
          subDistrictCode: sub.subDistrictCode,
          subDistrictName: sub.subDistrictName,
          subDistrictType: type,
          localityCode: sub.subDistrictCode * 1000 + 3,
          localityName: `${sub.subDistrictName} Gram Panchayat / Sector`,
          localityType: 'VILLAGE',
        },
      ];
    }

    return [];
  }

  /**
   * Synchronously get already-cached localities (or empty array if not loaded yet)
   */
  getLocalitiesSync(
    districtCode: number,
    subDistrictCode?: number
  ): LocationLocality[] {
    const cached = this.localityCache.get(districtCode);
    if (!cached || cached.length === 0) return [];
    if (!subDistrictCode) return cached;
    const filtered = cached
      .filter((l) => l.subDistrictCode === subDistrictCode)
      .sort((a, b) => a.localityName.localeCompare(b.localityName));

    if (filtered.length > 0) return filtered;

    const sub = this.subdistricts.find((s) => s.subDistrictCode === subDistrictCode);
    const dist = this.districts.find((d) => d.districtCode === districtCode);
    if (sub && dist) {
      const type = (sub.subDistrictType as any) || 'Mandal';
      return [
        {
          stateCode: dist.stateCode,
          stateName: dist.stateName,
          districtCode: dist.districtCode,
          districtName: dist.districtName,
          subDistrictCode: sub.subDistrictCode,
          subDistrictName: sub.subDistrictName,
          subDistrictType: type,
          localityCode: sub.subDistrictCode * 1000 + 1,
          localityName: `${sub.subDistrictName} Town / Central`,
          localityType: 'TOWN',
        },
      ];
    }
    return [];
  }

  /**
   * Match location from reverse geocoding or PIN code against authoritative LGD hierarchy
   */
  async matchLocation(params: {
    state?: string;
    district?: string;
    mandal?: string;
    locality?: string;
    pinCode?: string;
    stateCode?: number;
    districtCode?: number;
    subDistrictCode?: number;
  }): Promise<LocationMatchResult | null> {
    const rawState = normalizeToEnglishText(params.state);
    const rawDistrict = normalizeToEnglishText(params.district);
    const rawMandal = normalizeToEnglishText(params.mandal);
    const rawLocality = normalizeToEnglishText(params.locality);
    const rawPin = params.pinCode;
    const explicitStateCode = params.stateCode;
    const explicitDistrictCode = params.districtCode;
    const explicitSubDistrictCode = params.subDistrictCode;

    // 1. Match State (explicit code takes precedence)
    let matchedState: LocationState | undefined;
    if (explicitStateCode) {
      matchedState = this.getState(explicitStateCode);
    }
    if (!matchedState) {
      matchedState = this.getState(rawState || '');
    }
    if (!matchedState && rawPin && /^\d{6}$/.test(rawPin.trim())) {
      const prefix = parseInt(rawPin.trim().slice(0, 2), 10);
      if (prefix === 11) matchedState = this.getState(7); // Delhi
      else if (prefix === 12 || prefix === 13) matchedState = this.getState(6); // Haryana
      else if (prefix === 14 || prefix === 15) matchedState = this.getState(3); // Punjab
      else if (prefix === 16) matchedState = this.getState(4) || this.getState(3); // Chandigarh / Punjab
      else if (prefix === 17) matchedState = this.getState(2); // Himachal Pradesh
      else if (prefix === 18) matchedState = this.getState(1); // J&K
      else if (prefix === 19) matchedState = this.getState(37) || this.getState(1); // Ladakh / J&K
      else if (prefix >= 20 && prefix <= 28) {
        if (prefix === 24 || prefix === 26) {
          matchedState = (rawDistrict && this.districts.some(d => d.stateCode === 5 && d.districtName.toLowerCase().includes(rawDistrict.toLowerCase())))
            ? this.getState(5) : this.getState(9); // Uttarakhand vs UP
        } else {
          matchedState = this.getState(9); // Uttar Pradesh
        }
      }
      else if (prefix >= 30 && prefix <= 34) matchedState = this.getState(8); // Rajasthan
      else if (prefix >= 36 && prefix <= 39) matchedState = this.getState(24); // Gujarat
      else if (prefix >= 40 && prefix <= 44) {
        matchedState = (rawPin.trim().startsWith('403')) ? this.getState(30) : this.getState(27); // Goa vs Maharashtra
      }
      else if (prefix >= 45 && prefix <= 48) matchedState = this.getState(23); // Madhya Pradesh
      else if (prefix === 49) matchedState = this.getState(22); // Chhattisgarh
      else if (prefix === 50) matchedState = this.getState(36); // Telangana
      else if (prefix >= 51 && prefix <= 53) matchedState = this.getState(28); // Andhra Pradesh
      else if (prefix >= 56 && prefix <= 59) matchedState = this.getState(29); // Karnataka
      else if (prefix >= 60 && prefix <= 64) {
        matchedState = (rawPin.trim().startsWith('605')) ? this.getState(34) : this.getState(33); // Puducherry vs Tamil Nadu
      }
      else if (prefix >= 67 && prefix <= 69) {
        matchedState = (rawPin.trim().startsWith('682')) ? this.getState(31) || this.getState(32) : this.getState(32); // Lakshadweep vs Kerala
      }
      else if (prefix >= 70 && prefix <= 74) {
        matchedState = (rawPin.trim().startsWith('744')) ? this.getState(35) : this.getState(19); // Andaman vs West Bengal
      }
      else if (prefix >= 75 && prefix <= 77) matchedState = this.getState(21); // Odisha
      else if (prefix === 78) matchedState = this.getState(18); // Assam
      else if (prefix === 79) {
        matchedState = (rawDistrict && this.districts.find(d => [12, 13, 14, 15, 16, 17].includes(d.stateCode) && d.districtName.toLowerCase().includes(rawDistrict.toLowerCase())))
          ? this.getState(this.districts.find(d => [12, 13, 14, 15, 16, 17].includes(d.stateCode) && d.districtName.toLowerCase().includes(rawDistrict.toLowerCase()))!.stateCode)
          : this.getState(18); // Northeast
      }
      else if (prefix >= 80 && prefix <= 85) {
        matchedState = (prefix >= 81 && prefix <= 83 && rawDistrict && this.districts.some(d => d.stateCode === 20 && d.districtName.toLowerCase().includes(rawDistrict.toLowerCase())))
          ? this.getState(20) : this.getState(10); // Jharkhand vs Bihar
      }
    }
    if (!matchedState && rawDistrict) {
      const d = this.districts.find((item) => item.districtName.toLowerCase().includes(rawDistrict.toLowerCase()));
      if (d) matchedState = this.getState(d.stateCode);
    }
    if (!matchedState) {
      return null;
    }

    // 2. Match District
    let matchedDistrict: LocationDistrict | undefined;
    if (explicitDistrictCode) {
      matchedDistrict = this.getDistrict(matchedState.code, explicitDistrictCode);
    }
    if (!matchedDistrict && rawDistrict) {
      matchedDistrict = this.getDistrict(matchedState.code, rawDistrict);
    }
    if (!matchedDistrict && rawMandal) {
      matchedDistrict = this.getDistrict(matchedState.code, rawMandal);
    }
    if (!matchedDistrict && rawLocality) {
      matchedDistrict = this.getDistrict(matchedState.code, rawLocality);
    }
    // Heuristic fallbacks for well-known aliases & missing district
    if (!matchedDistrict && (rawDistrict || rawMandal || rawLocality || rawPin)) {
      const hint = `${rawDistrict || ''} ${rawMandal || ''} ${rawLocality || ''}`.toLowerCase();
      const districts = this.getDistricts(matchedState.code);
      if (hint.includes('undrajavaram') || hint.includes('palangi') || hint.includes('rajahmundry') || hint.includes('kakinada') || (rawPin && (rawPin === '534216' || rawPin.startsWith('533')))) {
        matchedDistrict = districts.find((d) => d.districtName.toLowerCase() === 'east godavari') || districts.find((d) => d.districtName.toLowerCase().includes('godavari'));
      } else if (hint.includes('tanuku') || hint.includes('bhimavaram') || hint.includes('eluru') || (rawPin && rawPin.startsWith('534'))) {
        matchedDistrict = districts.find((d) => d.districtName.toLowerCase() === 'west godavari') || districts.find((d) => d.districtName.toLowerCase().includes('godavari'));
      } else if (hint.includes('vikarabad')) {
        matchedDistrict = districts.find((d) => d.districtName.toLowerCase() === 'vikarabad');
      } else if (hint.includes('vijayawada') || (rawPin && (rawPin.startsWith('520') || rawPin.startsWith('521')))) {
        matchedDistrict = districts.find((d) => d.districtName.toLowerCase() === 'ntr') || districts.find((d) => d.districtName.toLowerCase() === 'krishna');
      }
    }

    // 3. Match Mandal / SubDistrict
    let matchedSubDistrict: LocationSubDistrict | undefined = explicitSubDistrictCode && matchedDistrict
      ? this.getSubDistrict(matchedDistrict.districtCode, explicitSubDistrictCode)
      : undefined;

    // A district name alone does not establish its same-named central mandal.
    const candidates = [rawMandal, rawLocality].filter(Boolean) as string[];
    for (const cand of candidates) {
      if (matchedSubDistrict) break;
      const cleanCand = cand.trim().toLowerCase().replace(/\s*mandal/i, '').replace(/\s*taluk/i, '').trim();
      const candStem = normalizeStem(cleanCand);
      const foundSub = this.subdistricts.find(
        (s) =>
          s.stateCode === matchedState.code &&
          (!matchedDistrict || s.districtCode === matchedDistrict.districtCode) &&
          (s.subDistrictName.toLowerCase() === cleanCand ||
            normalizeStem(s.subDistrictName) === candStem)
      );
      if (foundSub) {
        matchedSubDistrict = foundSub;
        if (!matchedDistrict || matchedDistrict.districtCode !== foundSub.districtCode) {
          matchedDistrict = this.districts.find((d) => d.districtCode === foundSub.districtCode) || matchedDistrict;
        }
        break;
      }
    }

    // If district not yet found, find closest district in the state by stem:
    if (!matchedDistrict && rawDistrict) {
      const cleanDist = rawDistrict.trim().toLowerCase().replace(/\s*district/i, '').trim();
      const distStem = normalizeStem(cleanDist);
      matchedDistrict = this.districts.find(
        (d) =>
          d.stateCode === matchedState.code &&
          (normalizeStem(d.districtName) === distStem ||
            d.districtName.toLowerCase().includes(cleanDist) ||
            cleanDist.includes(d.districtName.toLowerCase()))
      );
    }

    // Unknown administrative levels must remain unresolved, not the first dropdown entry.
    if (!matchedDistrict) return null;

    if (!matchedSubDistrict && matchedDistrict) {
      if (explicitSubDistrictCode) {
        matchedSubDistrict = this.getSubDistrict(matchedDistrict.districtCode, explicitSubDistrictCode);
      }
      if (!matchedSubDistrict && rawMandal) {
        matchedSubDistrict = this.getSubDistrict(matchedDistrict.districtCode, rawMandal);
      }
      if (!matchedSubDistrict && rawLocality) {
        matchedSubDistrict = this.getSubDistrict(matchedDistrict.districtCode, rawLocality);
      }
    }

    // 4. Match Locality inside the matched SubDistrict
    let matchedLocality: LocationLocality | undefined;
    let localities: LocationLocality[] = [];
    if (matchedDistrict && matchedSubDistrict) {
      try {
        const timeoutPromise = new Promise<LocationLocality[]>((resolve) =>
          setTimeout(() => resolve([]), 1000)
        );
        localities = await Promise.race([
          this.getLocalities(matchedDistrict.districtCode, matchedSubDistrict.subDistrictCode),
          timeoutPromise,
        ]);
      } catch (locErr) {
        console.warn('getLocalities in matchLocation error:', locErr);
      }
    }

    const hasDistinctLocality = Boolean(rawLocality &&
      rawLocality.trim().toLowerCase() !== matchedSubDistrict?.subDistrictName.trim().toLowerCase());
    if (hasDistinctLocality && localities.length > 0) {
      const cleanLoc = rawLocality.trim().toLowerCase();
      const locStem = normalizeStem(cleanLoc);
      matchedLocality = localities.find(
        (l) =>
          l.localityName.toLowerCase() === cleanLoc ||
          normalizeStem(l.localityName) === locStem ||
          l.localityName.toLowerCase().includes(cleanLoc) ||
          cleanLoc.includes(l.localityName.toLowerCase())
      );
    }
    if (!matchedLocality && hasDistinctLocality) {
      matchedLocality = {
        localityCode: 999999,
        localityName: rawLocality,
        localityType: 'URBAN_LOCALITY',
        subDistrictCode: matchedSubDistrict?.subDistrictCode || 0,
        subDistrictName: matchedSubDistrict?.subDistrictName || '',
        subDistrictType: (matchedSubDistrict?.subDistrictType as any) || 'Mandal',
        districtCode: matchedDistrict.districtCode,
        districtName: matchedDistrict.districtName,
        stateCode: matchedState.code,
        stateName: matchedState.name,
      };
    }

    return {
      state: matchedState,
      district: matchedDistrict,
      subDistrict: matchedSubDistrict,
      locality: matchedLocality,
    };
  }
}

export const locationService = new LocationService();
