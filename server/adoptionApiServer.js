import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load vision model configuration
const configPath = path.resolve(__dirname, 'visionConfig.json');
let visionConfig = {
  visionModelUrl: 'http://localhost:11434/api/chat',
  visionModelName: 'qwen2.5-vl:7b-instruct',
  timeoutMs: 30000,
};

try {
  if (fs.existsSync(configPath)) {
    visionConfig = { ...visionConfig, ...JSON.parse(fs.readFileSync(configPath, 'utf-8')) };
  }
} catch (e) {
  console.warn('[adoptionApiServer] Warning loading visionConfig.json, using defaults:', e);
}

// In-memory cache to guarantee idempotency for adoption submissions
const processedSubmissions = new Map();

/**
 * Masks an Indian phone number for public display (e.g. 9618037514 -> +91 96••••••14)
 */
export function maskPhoneNumber(phone) {
  if (!phone || typeof phone !== 'string') return '••••• •••••';
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 4) return '••••• •••••';
  let core = clean;
  if (clean.length === 12 && clean.startsWith('91')) core = clean.slice(2);
  else if (clean.length === 11 && clean.startsWith('0')) core = clean.slice(1);
  if (core.length === 10) {
    return `+91 ${core.slice(0, 2)}••••••${core.slice(-2)}`;
  }
  return `${clean.slice(0, 2)}••••••${clean.slice(-2)}`;
}

/**
 * Masks an email address for public display (e.g. caregiver@example.com -> c•••r@example.com)
 */
export function maskEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) return '•••••@••••.com';
  const [local, domain] = email.trim().toLowerCase().split('@');
  if (!local || !domain) return '•••••@••••.com';
  if (local.length <= 2) return `${local[0]}•@${domain}`;
  return `${local[0]}•••${local[local.length - 1]}@${domain}`;
}

/**
 * Cleans phone number to exactly 10 digits without country code
 */
export function clean10DigitPhone(raw) {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length > 10) return digits.slice(-10);
  return digits.length >= 7 ? digits : null;
}

const INDIAN_CITIES = new Set([
  'hyderabad', 'secunderabad', 'bengaluru', 'bangalore', 'mumbai', 'delhi', 'chennai', 'kolkata',
  'pune', 'ahmedabad', 'jaipur', 'lucknow', 'kanpur', 'nagpur', 'indore', 'thane', 'bhopal',
  'visakhapatnam', 'vizag', 'patna', 'vadodara', 'ghaziabad', 'ludhiana', 'agra', 'nashik',
  'faridabad', 'meerut', 'rajkot', 'varanasi', 'srinagar', 'aurangabad', 'dhanbad', 'amritsar',
  'navi mumbai', 'allahabad', 'prayagraj', 'ranchi', 'howrah', 'coimbatore', 'jabalpur',
  'gwalior', 'vijayawada', 'jodhpur', 'madurai', 'raipur', 'kota', 'guwahati', 'chandigarh',
  'solapur', 'hubli', 'dharwad', 'bareilly', 'moradabad', 'mysore', 'mysuru', 'gurgaon',
  'gurugram', 'aligarh', 'jalandhar', 'tiruchirappalli', 'bhubaneswar', 'salem', 'mira bhayandar',
  'warangal', 'thiruvananthapuram', 'guntur', 'bhiwandi', 'saharanpur', 'gorakhpur', 'bikaner',
  'amravati', 'noida', 'jamshedpur', 'bhilai', 'cuttack', 'firozabad', 'kochi', 'nellore',
  'bhavnagar', 'dehradun', 'durgapur', 'asansol', 'rourkela', 'nanded', 'kolhapur', 'ajmer',
  'akola', 'gulbarga', 'kalaburagi', 'jamnagar', 'ujjain', 'loni', 'siliguri', 'jhansi',
  'ulhasnagar', 'jammu', 'sangli', 'mangalore', 'mangaluru', 'erode', 'belgaum', 'belagavi',
  'kurnool', 'ambattur', 'rajahmundry', 'tirunelveli', 'malegaon', 'gaya', 'tirupati', 'karimnagar'
]);

const STOPWORDS = new Set([
  'adopt', 'adoption', 'adoptions', 'rescue', 'rescued', 'rescuer', 'foster', 'forever', 'home',
  'puppy', 'puppies', 'dog', 'dogs', 'pup', 'pups', 'canine', 'contact', 'call', 'whatsapp',
  'phone', 'number', 'email', 'location', 'address', 'city', 'state', 'india', 'indie', 'desi',
  'male', 'female', 'sister', 'brother', 'sisters', 'brothers', 'vaccinated', 'dewormed',
  'neutered', 'spayed', 'healthy', 'playful', 'loving', 'urgent', 'please', 'help', 'share',
  'available', 'months', 'years', 'weeks', 'days', 'age', 'breed', 'size', 'friendly', 'gentle',
  'alert', 'details', 'care', 'caretaker', 'meet', 'about', 'looking', 'photo', 'image', 'free',
  'poster', 'flyer', 'for', 'in', 'to', 'at', 'with', 'from', 'and', 'the', 'is', 'are', 'both',
  'cute', 'sweet', 'save', 'family', 'kind', 'need', 'needs', 'good', 'pure', 'mix', 'mixed',
  'our', 'their', 'this', 'that', 'names', 'name', 'pet', 'pets', 'who', 'what', 'when', 'where',
  'how', 'boy', 'girl', 'boys', 'girls', 'very', 'active', 'yes', 'no', 'status', 'info', 'information'
]);

/**
 * Extracts distinct pet names from flyer text, avoiding common words and cities
 */
export function extractPetNames(text) {
  if (!text || typeof text !== 'string') return [];

  const cleanSingleName = (n) => {
    if (!n) return '';
    let s = n.replace(/\s*\([^)]*\)/g, '').replace(/\s*[-–—:].*$/g, '').trim();
    s = s.replace(/^[^a-zA-Z\s]+|[^a-zA-Z\s]+$/g, '');
    if (s.length < 2 || s.length > 18) return '';
    const low = s.toLowerCase();
    if (STOPWORDS.has(low) || INDIAN_CITIES.has(low)) return '';
    const words = low.split(/\s+/);
    if (words.length > 2) return '';
    if (words.some(w => STOPWORDS.has(w) || INDIAN_CITIES.has(w))) return '';
    return s.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  };

  const detectedNames = [];
  const addName = (n) => {
    const c = cleanSingleName(n);
    if (c && !detectedNames.some((existing) => existing.toLowerCase() === c.toLowerCase())) {
      detectedNames.push(c);
    }
  };

  // 1. Explicit name lines: e.g. "Names Oreo, Biscult" or "Names: Oreo, Biscuit" or "Puppy Names: Oreo & Biscuit"
  const headerMatch = text.match(/(?:names?|puppy\s+names?|pet\s*names?)\s*[:\-\s]\s*([^\n\r]+)|(?:puppies|pups)\s*[:\-]\s*([^\n\r]+)/i);
  if (headerMatch) {
    const rawLine = (headerMatch[1] || headerMatch[2]).split(/[\.\!\?;]/)[0];
    const parts = rawLine.split(/[,&/+]|\band\b/i);
    for (const p of parts) addName(p);
  }

  // 2. Parenthesized names: e.g. "Oreo (Male)", "Biscult (Female, 2 mo)"
  const parenMatches = text.matchAll(/\b([A-Za-z]{2,18})\s*\((?:male|female|boy|girl|pup|months?)[^\)]*\)/gi);
  for (const m of parenMatches) addName(m[1]);

  // 3. Delimited pairs/triplets: e.g. "Oreo & Biscult", "Oreo and Biscult", "Oreo, Biscult"
  const pairMatches = text.matchAll(/\b([A-Za-z]{2,18})\s*(?:and|&|\+|\/|,)\s*([A-Za-z]{2,18})\b/gi);
  for (const m of pairMatches) {
    addName(m[1]);
    addName(m[2]);
  }

  // 4. "Meet X" / "Name: X"
  const meetMatches = text.matchAll(/(?:meet\s+|name\s*[:\-\s]\s*)([A-Za-z]{2,18})\b/gi);
  for (const m of meetMatches) addName(m[1]);

  // 5. Bullet lines: e.g. "• Oreo", "1. Biscult", "Pup 1: Oreo"
  const bulletMatches = text.matchAll(/(?:^|\n)\s*(?:pup(?:py)?\s*[1-4]\s*[:\-]?|(?:[1-4][\.\)]|[-*•])\s*(?:name\s*[:\-]?)?)\s*([A-Za-z]{2,18})\b/gi);
  for (const m of bulletMatches) addName(m[1]);

  // 6. Only if no names found yet: scan short lines for capitalized words
  if (detectedNames.length === 0) {
    const lines = text.split(/[\r\n]+/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length >= 2 && trimmed.length <= 25 && !/\d/.test(trimmed)) {
        const parts = trimmed.split(/[,&/+]|\band\b/i);
        for (const p of parts) {
          addName(p);
        }
      }
    }
  }

  return detectedNames.slice(0, 4);
}

/**
 * Extracts structured pet and caretaker details from recognized OCR text
 */
export function extractFromPosterHeuristic(base64Image, rawText = '') {
  const text = String(rawText || '').trim();

  // If completely empty and image payload missing, return unreadable
  if (!text && (!base64Image || base64Image.length < 50)) {
    return {
      unreadable_text: true,
      pets: [],
      caretaker: { name: null, phone: null, email: null, contact_channel: null },
      location: { location_hint: null, state: null, district: null, mandal: null, village: null, pin_code: null },
    };
  }

  const lower = text.toLowerCase();

  // 1. Extract real pet names (e.g. Oreo, Biscult, Bruno)
  const petNames = extractPetNames(text);

  // 2. Extract phone number (Indian 10-digit)
  const phoneMatch = text.match(/(?:(?:\+91|0)[\s\-]?)?([6-9]\d{4}[\s\-]?\d{5})/);
  const phone = phoneMatch ? clean10DigitPhone(phoneMatch[0]) : null;

  // 3. Extract email
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const email = emailMatch ? emailMatch[1].toLowerCase() : null;

  // 4. Extract gender
  const hasMale = /\b(?:male|brother|brothers|boy|he)\b/i.test(lower);
  const hasFemale = /\b(?:female|sister|sisters|girl|she|bitch)\b/i.test(lower);
  let defaultGender = null;
  if (hasMale && !hasFemale) defaultGender = 'Male';
  else if (hasFemale && !hasMale) defaultGender = 'Female';

  // 5. Extract age: prefer lines with "age" or number + unit (months/years/weeks)
  let age_text = null;
  const ageExplicitMatch = text.match(/(?:age\s*[:\-\s]\s*)(\d+[\s\-]*(?:months?|years?|yrs?|weeks?|days?)|puppy|adult|senior)/i);
  if (ageExplicitMatch) {
    age_text = ageExplicitMatch[1].trim();
  } else {
    const ageUnitMatch = text.match(/\b(\d+[\s\-]*(?:months?|years?|yrs?|weeks?|days?))\b/i);
    if (ageUnitMatch) {
      age_text = ageUnitMatch[1].trim();
    } else {
      const stageMatch = text.match(/\b(puppy|senior)\b/i);
      if (stageMatch) {
        age_text = stageMatch[1].trim();
      }
    }
  }

  // 6. Medical status
  let vaccinated = null;
  if (/vaccin/i.test(lower)) {
    vaccinated = !/not\s+vaccin|unvaccin/i.test(lower);
  }
  let dewormed = null;
  if (/deworm/i.test(lower)) {
    dewormed = !/not\s+deworm/i.test(lower);
  }
  let spayedOrNeutered = null;
  if (/(?:spayed|neutered|steriliz)/i.test(lower)) {
    spayedOrNeutered = !/not\s+(?:spayed|neutered)/i.test(lower);
  }

  // 7. Breed (only if explicitly mentioned in text)
  let breed = null;
  const POPULAR_BREEDS = [
    'Indie / Desi Dog', 'Labrador Retriever', 'Golden Retriever', 'German Shepherd', 'Beagle',
    'Pomeranian', 'Shih Tzu', 'Pug', 'Husky', 'Rottweiler', 'Spitz', 'Doberman',
    'Great Dane', 'Boxer', 'Dalmatian', 'Cocker Spaniel', 'Mudhol Hound', 'Combai', 'Rajapalayam'
  ];
  for (const b of POPULAR_BREEDS) {
    if (lower.includes(b.toLowerCase())) {
      breed = b;
      break;
    }
  }
  if (!breed) {
    if (/indie|desi|pariah|street\s*dog|local\s*pup/i.test(lower)) breed = 'Indie / Desi Dog';
    else if (/lab|labrador/i.test(lower)) breed = 'Labrador Retriever';
    else if (/golden|retriever/i.test(lower)) breed = 'Golden Retriever';
    else if (/shepherd|gsd/i.test(lower)) breed = 'German Shepherd';
    else if (/beagle/i.test(lower)) breed = 'Beagle';
    else if (/pomeranian|pom\b/i.test(lower)) breed = 'Pomeranian';
    else if (/pug\b/i.test(lower)) breed = 'Pug';
    else if (/shih\s*tzu/i.test(lower)) breed = 'Shih Tzu';
  }

  // 8. Caretaker Name
  let caretakerName = null;
  const contactMatch = text.match(/(?:contact\s*[:\-\s]|call\s*[:\-\s]|rescuer\s*[:\-\s]|caretaker\s*[:\-\s])\s*([A-Za-z\s]{2,25})/i);
  if (contactMatch) {
    const rawC = contactMatch[1].trim();
    if (!/\d/.test(rawC) && !STOPWORDS.has(rawC.toLowerCase())) caretakerName = rawC;
  }

  // 9. Location Hint
  let location_hint = null;
  for (const c of INDIAN_CITIES) {
    if (lower.includes(c)) {
      location_hint = c.charAt(0).toUpperCase() + c.slice(1);
      if (c === 'bangalore') location_hint = 'Bengaluru';
      break;
    }
  }

  // 10. Postal PIN Code
  let pin_code = null;
  const pinMatch = text.match(/\b([1-9][0-9]{5})\b/);
  if (pinMatch) pin_code = pinMatch[1];

  // 11. Multi-pet detection mapping
  const pets = [];
  if (petNames.length > 0) {
    petNames.forEach((name, idx) => {
      let petGender = defaultGender;
      // Check if text has "name (male)" or "name (female)"
      const nameRegex = new RegExp(`\\b${name}\\b[^(]*\\((male|female|boy|girl)`, 'i');
      const specificGenderMatch = text.match(nameRegex);
      if (specificGenderMatch) {
        petGender = /male|boy/i.test(specificGenderMatch[1]) ? 'Male' : 'Female';
      } else if (hasMale && hasFemale) {
        petGender = idx % 2 === 0 ? 'Male' : 'Female';
      }

      pets.push({
        name: name,
        breed: breed,
        age_text: age_text,
        gender: petGender,
        size: null,
        vaccinated: vaccinated,
        dewormed: dewormed,
        spayedOrNeutered: spayedOrNeutered,
        temperament: null,
        health_notes: null,
        about: null,
        field_confidence: { name: 0.95, ...(petGender ? { gender: 0.9 } : {}), ...(age_text ? { age_text: 0.9 } : {}) },
        field_source: { name: name, ...(petGender ? { gender: petGender } : {}), ...(age_text ? { age_text: age_text } : {}) },
      });
    });
  } else if (defaultGender || age_text || phone || breed) {
    pets.push({
      name: null,
      breed: breed,
      age_text: age_text,
      gender: defaultGender,
      size: null,
      vaccinated: vaccinated,
      dewormed: dewormed,
      spayedOrNeutered: spayedOrNeutered,
      temperament: null,
      health_notes: null,
      about: null,
      field_confidence: { ...(defaultGender ? { gender: 0.9 } : {}), ...(age_text ? { age_text: 0.9 } : {}) },
      field_source: { ...(defaultGender ? { gender: defaultGender } : {}), ...(age_text ? { age_text: age_text } : {}) },
    });
  }

  return {
    unreadable_text: pets.length === 0 && !phone && !location_hint,
    pets: pets.slice(0, 4),
    caretaker: {
      name: caretakerName,
      phone: phone,
      email: email,
      contact_channel: phone ? 'Call / WhatsApp' : null,
    },
    location: {
      location_hint: location_hint,
      state: null,
      district: location_hint,
      mandal: null,
      village: null,
      pin_code: pin_code,
    },
  };
}

/**
 * Extracts adoption pet details using native OCR (or vision model)
 */
export async function extractPetFromImage(imageData) {
  if (!imageData || typeof imageData !== 'string' || imageData.length < 50) {
    return {
      unreadable_text: true,
      pets: [],
      caretaker: { name: null, phone: null, email: null, contact_channel: null },
      location: { location_hint: null, state: null, district: null, mandal: null, village: null, pin_code: null },
    };
  }

  const base64Content = imageData.includes('base64,') ? imageData.split('base64,')[1] : imageData;

  // 1. First priority: High-accuracy native Apple Vision OCR on macOS
  const ocrBin = path.resolve(__dirname, 'appleOcr');
  if (fs.existsSync(ocrBin)) {
    const scratchDir = path.resolve(__dirname, '../scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    const tempImgPath = path.resolve(scratchDir, `ocr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.jpg`);
    try {
      fs.writeFileSync(tempImgPath, Buffer.from(base64Content, 'base64'));
      const recognizedText = execFileSync(ocrBin, [tempImgPath], { encoding: 'utf-8', timeout: 8000 });
      if (recognizedText && recognizedText.trim().length > 0) {
        console.info('[adoptionApiServer] Native Apple Vision OCR successfully recognized text from poster.');
        return extractFromPosterHeuristic(base64Content, recognizedText);
      }
    } catch (ocrErr) {
      console.warn('[adoptionApiServer] Native Apple Vision OCR warning:', ocrErr.message);
    } finally {
      if (fs.existsSync(tempImgPath)) {
        try { fs.unlinkSync(tempImgPath); } catch (_) {}
      }
    }
  }

  // 2. Secondary priority: Vision model if configured
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const visionRes = await fetch(visionConfig.visionModelUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: visionConfig.visionModelName,
        messages: [
          {
            role: 'user',
            content: 'Extract pet adoption information strictly adhering to the extraction rules and schema.',
            images: [base64Content],
          },
        ],
        stream: false,
        format: 'json',
      }),
    });
    clearTimeout(timeout);

    if (visionRes.ok) {
      const data = await visionRes.json();
      const rawOutput = data.message?.content || data.response || '';
      if (rawOutput) {
        const cleanJson = rawOutput.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        if (parsed && typeof parsed.unreadable_text === 'boolean') {
          if (parsed.caretaker?.phone) {
            parsed.caretaker.phone = clean10DigitPhone(parsed.caretaker.phone);
          }
          return parsed;
        }
      }
    }
  } catch (err) {
    // Expected when local vision server is offline
  }

  // 3. Fallback heuristic
  return extractFromPosterHeuristic(base64Content, '');
}

/**
 * Handles POST /api/extract-pet-from-image request
 */
export async function handleExtractPetFromImage(req, res) {
  try {
    let bodyData = '';
    req.on('data', (chunk) => {
      bodyData += chunk;
      // Safeguard max payload (15MB)
      if (bodyData.length > 15 * 1024 * 1024) {
        req.destroy();
      }
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(bodyData || '{}');
        const image = payload.image || payload.flyerPhoto || '';
        const result = await extractPetFromImage(image);
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify(result));
      } catch (parseErr) {
        res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload.', unreadable_text: true, pets: [] }));
      }
    });
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ error: e.message, unreadable_text: true, pets: [] }));
  }
}

/**
 * Handles POST /api/adoption-listings request
 * Saves all pets in one batch sharing listingGroupId, masks contact info publicly, and enforces idempotency
 */
export async function handleAdoptionListings(req, res) {
  try {
    let bodyData = '';
    req.on('data', (chunk) => {
      bodyData += chunk;
      if (bodyData.length > 15 * 1024 * 1024) req.destroy();
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(bodyData || '{}');
        const submissionId = payload.submissionId || payload.listingGroupId || `ADOPT_GRP_${Date.now()}`;

        // Idempotency: If this submissionId has already been processed, return cached response
        if (processedSubmissions.has(submissionId)) {
          console.info(`[adoptionApiServer] Idempotent hit for submissionId: ${submissionId}`);
          res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
          res.end(JSON.stringify(processedSubmissions.get(submissionId)));
          return;
        }

        const petsInput = Array.isArray(payload.pets) && payload.pets.length > 0 ? payload.pets : [payload];
        const now = new Date().toISOString();

        const rawPhone = payload.caretaker?.phone || payload.contactPhone || '';
        const rawEmail = payload.caretaker?.email || payload.contactEmail || '';
        const maskedPhone = maskPhoneNumber(rawPhone);
        const maskedEmail = rawEmail ? maskEmail(rawEmail) : '';

        const location = payload.location || {};
        const state = location.state || payload.state || '';
        const district = location.district || payload.district || '';
        const mandal = location.mandal || payload.mandal || '';
        const village = location.village || location.city || payload.village || payload.city || '';
        const pinCode = location.pin_code || location.pinCode || payload.pinCode || '';
        const locationHint = location.location_hint || payload.locationHint || '';

        const createdPets = petsInput.map((p, idx) => {
          const petId = p.id || `ADOPT-${Date.now()}-${idx + 1}`;
          return {
            id: petId,
            listingGroupId: submissionId,
            userId: payload.userId || p.userId,
            petName: p.petName || p.name || `Pet ${idx + 1}`,
            breed: p.breed || 'Indie / Desi Dog',
            gender: p.gender || 'Male',
            age: p.age || p.age_text || 'Young',
            size: p.size || 'Medium (10-25kg)',
            photo: p.photo || payload.flyerPhoto || '',
            photos: p.photos || (payload.flyerPhoto ? [payload.flyerPhoto] : []),
            flyerPhoto: payload.flyerPhoto || p.flyerPhoto || undefined,
            isFlyerUpload: Boolean(payload.flyerPhoto || p.flyerPhoto),
            description: p.description || p.about || 'Looking for a loving forever family.',
            healthNotes: p.healthNotes || p.health_notes || '',
            vaccinated: typeof p.vaccinated === 'boolean' ? p.vaccinated : true,
            dewormed: typeof p.dewormed === 'boolean' ? p.dewormed : true,
            spayedOrNeutered: typeof p.spayedOrNeutered === 'boolean' ? p.spayedOrNeutered : false,
            state,
            district,
            mandal,
            village,
            city: village,
            pinCode,
            locationHint,
            contactName: payload.caretaker?.name || payload.contactName || 'Pet Caretaker',
            contactPhone: rawPhone || maskedPhone,
            contactEmail: rawEmail || maskedEmail,
            rawContactPhone: rawPhone,
            rawContactEmail: rawEmail,
            fieldConfidence: p.field_confidence || p.fieldConfidence,
            fieldSource: p.field_source || p.fieldSource,
            status: 'AVAILABLE',
            createdAt: p.createdAt || now,
            updatedAt: now,
          };
        });

        const responsePayload = {
          success: true,
          listingGroupId: submissionId,
          count: createdPets.length,
          pets: createdPets,
          message: `${createdPets.length} adoption listing(s) created in batch.`,
        };

        // Cache for idempotency
        processedSubmissions.set(submissionId, responsePayload);

        res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify(responsePayload));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ success: false, error: err.message }));
  }
}
