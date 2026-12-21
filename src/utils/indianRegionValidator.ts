/**
 * Indian Territorial & Regional Compliance Validator
 *
 * FindLostPuppy is an indigenous Indian pet rescue and reunion network
 * specifically engineered for the Republic of India under Indian local governance
 * and the Digital Personal Data Protection Act (DPDPA), 2023.
 *
 * This utility enforces strict territorial boundaries:
 * 1. Geographic GPS / IP coordinates inside the sovereign bounding box of India.
 * 2. Official administrative Indian States (28) and Union Territories (8).
 * 3. Rejection of foreign locations (e.g. California, Santa Clara, Mountain View, United States).
 * 4. Identification of foreign actors or automated test bots attempting to bypass with fake +91 numbers.
 */

import { validateIndianPhoneNumber } from './phoneValidator';

// Extreme Sovereign Geographic Bounding Box for the Republic of India:
// Latitude: ~6.0° N (Great Nicobar / Indira Point is 6.78° N) to ~38.5° N (Indira Col, Siachen is 37.1° N)
// Longitude: ~68.0° E (Ghuar Mota, Gujarat is 68.1° E) to ~98.5° E (Kibithu, Arunachal Pradesh is 97.4° E)
export const INDIA_GEO_BOUNDS = {
  MIN_LAT: 6.0,
  MAX_LAT: 38.5,
  MIN_LNG: 68.0,
  MAX_LNG: 98.5,
};

/**
 * All 28 States and 8 Union Territories of the Republic of India
 */
export const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Orissa',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'Uttaranchal',
  'West Bengal',
  // Union Territories
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Dadra and Nagar Haveli',
  'Daman and Diu',
  'Delhi',
  'National Capital Territory of Delhi',
  'NCT of Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
  'Pondicherry',
];

const NON_INDIAN_KEYWORDS_REGEX = /\b(california|santa clara|mountain view|sunnyvale|san jose|san francisco|cupertino|palo alto|los angeles|chicago|illinois|texas|new york|florida|washington|seattle|ohio|nevada|arizona|massachusetts|boston|united states|usa|u\.s\.a|u\.s\b|canada|toronto|vancouver|ontario|united kingdom|london|england|britain|great britain|australia|sydney|melbourne|germany|berlin|france|paris|singapore|dubai|uae|russia|china|japan)\b/i;

const KNOWN_TEST_BOT_EMAIL_REGEX = /^(?:kurtwilkerson|claireortiz|calebray|joebarnes|teresacarroll|playtest|appreview|googlebot|firebase_bot)[\.\d]*@/i;

/**
 * Checks whether given latitude and longitude coordinates fall within India.
 */
export function isCoordinatesInsideIndia(lat?: number | null, lng?: number | null): boolean {
  if (lat == null || lng == null) return false;
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (isNaN(numLat) || isNaN(numLng)) return false;

  // Foreign coordinates like California (-122° W, 37.4° N) have negative longitudes or out-of-range bounds
  return (
    numLat >= INDIA_GEO_BOUNDS.MIN_LAT &&
    numLat <= INDIA_GEO_BOUNDS.MAX_LAT &&
    numLng >= INDIA_GEO_BOUNDS.MIN_LNG &&
    numLng <= INDIA_GEO_BOUNDS.MAX_LNG
  );
}

/**
 * Checks whether text contains foreign city/state/country keywords outside India.
 */
export function isKnownNonIndianLocation(text?: string | null): boolean {
  if (!text || typeof text !== 'string') return false;
  return NON_INDIAN_KEYWORDS_REGEX.test(text);
}

/**
 * Verifies whether a state name matches a legitimate Indian State or Union Territory.
 */
export function isVerifiedIndianState(stateName?: string | null): boolean {
  if (!stateName || typeof stateName !== 'string') return false;
  const clean = stateName.trim().toLowerCase();
  return INDIAN_STATES_AND_UTS.some((st) => st.toLowerCase() === clean);
}

/**
 * Evaluates whether an email/name pattern corresponds to automated test bot accounts.
 */
export function isKnownTestBotAccount(
  email?: string | null,
  name?: string | null,
  isReviewer = false
): boolean {
  if (isReviewer) return false;
  if (email && KNOWN_TEST_BOT_EMAIL_REGEX.test(email.trim().toLowerCase())) return true;
  if (name && /(?:Kurt Wilkerson|Claire Ortiz|Caleb Ray|Joe Barnes|Teresa Carroll)/i.test(name.trim())) return true;
  return false;
}

export interface UserResidencyEvaluation {
  isNonIndian: boolean;
  reason: string;
  category?: 'foreign_location' | 'fake_phone_foreign_loc' | 'test_bot' | 'invalid_phone' | 'unverified';
}

/**
 * Evaluates a user or profile to determine whether they violate India-only residency policy.
 *
 * Primary rules:
 * 1. Admin (jksurampudi5@gmail.com) is always exempt.
 * 2. If coordinates are present and outside India -> Non-Indian (Foreign GPS).
 * 3. If location / address contains foreign keywords (e.g. California, Santa Clara, Mountain View) -> Non-Indian.
 * 4. If state is not a valid Indian State/UT -> Non-Indian.
 * 5. If phone is invalid OR missing on accounts with foreign traces / test bots -> Non-Indian.
 * 6. If user has a 10-digit number BUT location is foreign (e.g. Claire Ortiz in Mountain View) -> Foreign location overrides fake phone!
 */
export function evaluateUserIndianResidency(params: {
  id?: string;
  email?: string;
  name?: string;
  phone?: string;
  location?: string;
  state?: string;
  district?: string;
  city?: string;
  approximateArea?: string;
  latitude?: number;
  longitude?: number;
  isAdmin?: boolean;
  isReviewer?: boolean;
}): UserResidencyEvaluation {
  const email = (params.email || '').trim().toLowerCase();
  if (params.isAdmin || email === 'jksurampudi5@gmail.com') {
    return { isNonIndian: false, reason: 'System Administrator' };
  }

  if (params.isReviewer) {
    return { isNonIndian: false, reason: 'Verified App Reviewer' };
  }

  // 1. Explicit Coordinate Check
  if (params.latitude != null && params.longitude != null && (params.latitude !== 0 || params.longitude !== 0)) {
    if (!isCoordinatesInsideIndia(params.latitude, params.longitude)) {
      return {
        isNonIndian: true,
        reason: `GPS coordinates (${params.latitude.toFixed(2)}, ${params.longitude.toFixed(2)}) are outside India`,
        category: 'foreign_location',
      };
    }
  }

  // 2. Foreign Location / Keyword Check across all address fields
  const addressStrings = [
    params.location,
    params.approximateArea,
    params.state,
    params.district,
    params.city,
  ].filter(Boolean) as string[];

  for (const text of addressStrings) {
    if (isKnownNonIndianLocation(text)) {
      return {
        isNonIndian: true,
        reason: `Location contains non-Indian jurisdiction ("${text.trim()}")`,
        category: 'foreign_location',
      };
    }
  }

  // 3. State Check: If state is provided, it MUST be an Indian state
  if (params.state && params.state.trim() && !isVerifiedIndianState(params.state)) {
    return {
      isNonIndian: true,
      reason: `"${params.state.trim()}" is not a recognized Indian State or Union Territory`,
      category: 'foreign_location',
    };
  }

  // 4. Known Automated Bot / Non-Indian Test Accounts
  if (isKnownTestBotAccount(params.email, params.name, params.isReviewer)) {
    return {
      isNonIndian: true,
      reason: 'Automated non-Indian test account detected',
      category: 'test_bot',
    };
  }

  // 5. Phone Validation Check
  const rawPhone = (params.phone || '').trim();
  if (rawPhone) {
    const phoneCheck = validateIndianPhoneNumber(rawPhone);
    if (!phoneCheck.isValid) {
      return {
        isNonIndian: true,
        reason: phoneCheck.error || 'Phone number is not a valid Indian (+91) mobile number',
        category: 'invalid_phone',
      };
    }
  } else {
    // Missing phone: If location is also empty/dash and user is not admin, flag as unverified
    const hasLocation = addressStrings.length > 0 && addressStrings.some((t) => t.trim() !== '-' && t.trim() !== '');
    if (!hasLocation) {
      return {
        isNonIndian: true,
        reason: 'No phone number or Indian location on record (Unverified)',
        category: 'unverified',
      };
    }
  }

  return { isNonIndian: false, reason: 'Verified Indian Resident' };
}
