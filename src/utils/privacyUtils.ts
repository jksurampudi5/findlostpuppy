/**
 * Privacy and Security Utilities for FindLostPuppy
 * 
 * Provides masking algorithms for public dashboard views to protect pet owners'
 * personal contact details (phone, email, real names) while maintaining trust
 * and enabling community sighting reports.
 */

import type { LostReport } from '../types';

export {
  validateIndianPhoneNumber,
  extractIndianPhoneDigits,
  formatIndianPhoneDisplay,
  type PhoneValidationResult,
} from './phoneValidator';

/**
 * Masks a phone number to hide middle identifying digits while preserving privacy.
 * Example: "8639452948" -> "+91 86••••••48"
 * Example: "+91 9848012345" -> "+91 98••••••45"
 */
export function maskPhoneNumber(phone?: string | null): string {
  if (!phone || typeof phone !== 'string') {
    return '••••• •••••';
  }

  const trimmed = phone.trim();
  // Idempotency: Return immediately if string already contains mask characters
  if (trimmed.includes('•') || trimmed.includes('*')) {
    return trimmed;
  }

  const rawDigits = trimmed.replace(/\D/g, '');
  if (rawDigits.length < 4) {
    return '••••• •••••';
  }

  // Handle standard 10-digit Indian numbers (or with 91 / 0 prefix)
  let coreDigits = rawDigits;
  if (rawDigits.length === 12 && rawDigits.startsWith('91')) {
    coreDigits = rawDigits.slice(2);
  } else if (rawDigits.length === 11 && rawDigits.startsWith('0')) {
    coreDigits = rawDigits.slice(1);
  }

  if (coreDigits.length === 10) {
    const first2 = coreDigits.slice(0, 2);
    const last2 = coreDigits.slice(-2);
    return `+91 ${first2}••••••${last2}`;
  }

  const first2 = rawDigits.slice(0, 2);
  const last2 = rawDigits.slice(-2);
  return `${first2}••••••${last2}`;
}

/**
 * Masks an email address to protect privacy.
 * Example: "jksurampudi5@gmail.com" -> "j•••5@gmail.com"
 * Example: "krishna@findlostpuppy.org" -> "k•••a@findlostpuppy.org"
 */
export function maskEmail(email?: string | null): string {
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return '•••••@••••.com';
  }

  const trimmed = email.trim().toLowerCase();

  // Idempotency: Return immediately if string already contains mask characters
  if (trimmed.includes('•') || trimmed.includes('*')) {
    return trimmed;
  }

  const [localPart, domainPart] = trimmed.split('@');

  if (!localPart || !domainPart) {
    return '•••••@••••.com';
  }

  if (localPart.length <= 2) {
    return `${localPart[0]}•@${domainPart}`;
  }

  const firstChar = localPart[0];
  const lastChar = localPart[localPart.length - 1];
  const maskedMiddle = '•••';

  return `${firstChar}${maskedMiddle}${lastChar}@${domainPart}`;
}

/**
 * Masks an owner's full name for public community views.
 * Example: "Jayakrishna Surampudi" -> "J••••• S•••••••"
 * Example: "Priyanka Sharma" -> "P•••••• S•••••"
 */
export function maskOwnerName(name?: string | null): string {
  if (!name || typeof name !== 'string') {
    return 'Verified Pet Parent';
  }

  const trimmed = name.trim();
  if (!trimmed || trimmed.toLowerCase() === 'verified pet parent' || trimmed.toLowerCase() === 'community member') {
    return 'Verified Pet Parent';
  }

  const words = trimmed.split(/\s+/);
  const maskedWords = words.map((w) => {
    if (w.length <= 1) return w;
    return `${w[0]}${'•'.repeat(Math.min(w.length - 1, 5))}`;
  });

  return maskedWords.join(' ');
}

/**
 * Masks detailed residential address information (house numbers, flat numbers,
 * plot numbers, private street landmarks) to protect user and pet family privacy
 * while keeping safe broad area information (locality, mandal, district, state).
 * 
 * Examples:
 * - "Flat 402, Sai Residency, Road 3, Banjara Hills, Hyderabad" -> "•••••, Banjara Hills, Hyderabad"
 * - "H.No 12-4-50/1, Green Valley Colony, Miyapur, Hyderabad" -> "•••••, Miyapur, Hyderabad"
 * - "Beside Apollo Pharmacy, Madhapur, Hyderabad" -> "•••••, Madhapur, Hyderabad"
 * - "Safe at home" -> "Safe at Home (Location Protected)"
 * - "Miyapur, Hyderabad, Telangana" -> "•••••, Miyapur, Hyderabad, Telangana"
 */
export function maskAddress(address?: string | null): string {
  if (!address || typeof address !== 'string') {
    return 'Protected Area';
  }

  const trimmed = address.trim();
  if (!trimmed) {
    return 'Protected Area';
  }

  // Idempotency: Return immediately if string already contains mask characters
  if (trimmed.includes('•') || trimmed.includes('*')) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.includes('safe at home') ||
    lower === 'safe' ||
    lower === 'home' ||
    lower.includes('safe at')
  ) {
    return 'Safe at Home (Location Protected)';
  }

  // If the address contains commas (e.g. "House 12, Street 3, Area, City, State")
  if (trimmed.includes(',')) {
    const segments = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
    if (segments.length >= 3) {
      // Keep only the last 2 broad geographical segments (e.g. Locality, City/State)
      const broadArea = segments.slice(-2).join(', ');
      return `•••••, ${broadArea}`;
    } else if (segments.length === 2) {
      // e.g. "Road 5, Miyapur" -> "•••••, Miyapur"
      return `•••••, ${segments[1]}`;
    }
  }

  // If there are no commas or a single segment, mask specific house/door/plot/street numbers
  const maskedNumbers = trimmed.replace(
    /\b(?:h\.?no\.?|flat\.?|plot\.?|door\.?|d\.?no\.?|house\.?|road|lane|street|beside|near|opp\.?|behind)\b[^\s,]*|\b\d+[-/]\d+[-/\d]*|\b#\S+/gi,
    '•••••'
  );

  if (maskedNumbers !== trimmed) {
    return maskedNumbers.replace(/(?:•••••\s*)+/g, '•••••, ').trim();
  }

  // If the string is a single short area name, append protected prefix
  return `•••••, ${trimmed}`;
}

/**
 * Scans free-form user text (such as additional notes, descriptions, or comments)
 * and masks any embedded phone numbers, email addresses, or house numbers to prevent
 * accidental leakage of personal contact details.
 */
export function maskSensitiveText(text?: string | null): string {
  if (!text || typeof text !== 'string') return '';
  let sanitized = text;

  // Mask email addresses: john.doe@example.com -> j•••e@example.com
  sanitized = sanitized.replace(
    /\b([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*([A-Za-z0-9])@([A-Za-z0-9.-]+\.[A-Z|a-z]{2,})\b/g,
    '$1•••$2@$3'
  );

  // Mask 10-digit Indian phone numbers (standalone or with +91 / 0 prefix)
  sanitized = sanitized.replace(
    /(?:\+91[\s-]?)?[6-9]\d{2}[\s-]?\d{3}[\s-]?\d{4}/g,
    '+91 ••••• ••••'
  );

  // Mask specific door / house numbers in notes
  sanitized = sanitized.replace(
    /\b(?:h\.?no\.?|flat\.?|plot\.?|d\.?no\.?|house\.?)\s*[:#-]?\s*[\w\d\-\/]+/gi,
    '•••••'
  );

  return sanitized;
}

/**
 * Masks an adoption agent or caretaker's name for public listings to protect privacy
 * and prevent unauthorized direct solicitation / harassment.
 */
export function maskAdoptionAgentName(name?: string | null): string {
  if (!name || typeof name !== 'string') {
    return 'Authorized Adoption Coordinator';
  }

  const trimmed = name.trim();
  if (
    !trimmed ||
    trimmed.toLowerCase() === 'pet caretaker' ||
    trimmed.toLowerCase() === 'anonymous' ||
    trimmed.toLowerCase() === 'caretaker'
  ) {
    return 'Authorized Adoption Coordinator';
  }

  return maskOwnerName(trimmed);
}

/**
 * Completely masks a phone number for high-privacy adoption views where no digits should be publicly dialable.
 * Example: "9618037514" -> "+91 ••••• ••514" or "••••• ••••• (Protected)"
 */
export function maskAdoptionPublicPhone(phone?: string | null): string {
  if (!phone || typeof phone !== 'string') {
    return 'Protected Adoption Location';
  }
  const trimmed = phone.trim();
  if (trimmed.includes('•') || trimmed.includes('*')) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 4) {
    const last3 = digits.slice(-3);
    return `+91 ••••• ••${last3} (In-Person Visit Only)`;
  }
  return 'Protected / In-Person Adoption Only';
}

/**
 * Checks if the currently logged-in user is the verified owner of a given lost report.
 * When true, the user is permitted to view their own unmasked contact information and edit permissions.
 */
export function isOwnerOfReport(
  report?: LostReport | null,
  currentUser?: { id?: string; email?: string } | null
): boolean {
  if (!report || !currentUser) return false;

  const currentUserId = (currentUser.id || '').trim();
  const currentUserEmail = (currentUser.email || '').trim().toLowerCase();

  const reportOwnerId = (report.ownerId || '').replace(/^owner-/, '').trim();
  const reportEmail = (report.contactMechanism?.safeContactEmail || '').trim().toLowerCase();

  if (currentUserId && (reportOwnerId === currentUserId || report.ownerId === currentUserId)) {
    return true;
  }

  if (currentUserEmail && reportEmail && currentUserEmail === reportEmail) {
    return true;
  }

  return false;
}

/**
 * Normalizes and sanitizes person display names to prevent raw UUIDs, user IDs, or empty names.
 */
export function sanitizePersonName(rawName?: string, email?: string): string {
  if (!rawName) {
    if (email?.toLowerCase().includes('jksurampudi5')) return 'Jaya Krishna';
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim();
      return prefix ? prefix.charAt(0).toUpperCase() + prefix.slice(1) : '';
    }
    return '';
  }
  const trimmed = rawName.trim();
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed) ||
    /^user-[0-9a-z-]+$/i.test(trimmed)
  ) {
    if (email?.toLowerCase().includes('jksurampudi5')) return 'Jaya Krishna';
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim();
      return prefix ? prefix.charAt(0).toUpperCase() + prefix.slice(1) : '';
    }
    return '';
  }
  return trimmed;
}
