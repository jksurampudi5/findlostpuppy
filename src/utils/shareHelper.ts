import type { DogProfile, LostReport } from '../types';
import { getDogDisplayName } from './dogPhotoHelper';
import { maskAddress, maskPhoneNumber, maskSensitiveText } from './privacyUtils';
import { getAppBaseUrl } from './urlHelper';
export { getAppBaseUrl };

/**
 * Formats a clean, high-priority WhatsApp SOS message containing relevant pet details,
 * direct public dashboard link (no login required!), and direct pet flyer link.
 * All sensitive owner contact data and private address landmarks are masked for family safety.
 */
export function generateWhatsAppSosMessage(
  report?: Partial<LostReport> | null,
  dog?: Partial<DogProfile> | null,
  contactPhone?: string
): {
  message: string;
  dashboardUrl: string;
  dogUrl: string;
  sightingUrl: string;
  whatsappUrl: string;
} {
  const baseUrl = getAppBaseUrl();
  const reportId = report?.id || '';
  const dogName = getDogDisplayName(dog, report);
  const breed = dog?.breed || report?.dog?.breed || 'Companion Pet';
  const color = dog?.color || report?.dog?.color || '';
  const rawMarks = dog?.distinguishingMarks || report?.dog?.distinguishingMarks || '';
  const marks = maskSensitiveText(rawMarks);
  const isSafe = report?.status === 'SAFE' || (report?.status as any) === 'REUNITED';
  const rawLoc = report?.lastKnownLocation || report?.ownerApproximateLocation || 'Neighborhood Area';
  const location = isSafe ? 'Safe at Home (Location Protected)' : maskAddress(rawLoc);
  const dateLost = report?.dateLost || '';
  const timeLost = report?.timeLost || '';

  const dashboardUrl = `${baseUrl}/dashboard`;
  const dogUrl = reportId ? `${baseUrl}/dog/${reportId}` : `${baseUrl}/dashboard`;
  const sightingUrl = reportId ? `${baseUrl}/report-sighting/${reportId}` : `${baseUrl}/dashboard`;

  const phone = contactPhone || report?.contactMechanism?.safeContactPhone || '';
  const maskedPhone = phone ? maskPhoneNumber(phone) : '';

  const message = isSafe
    ? `🏡 *HAPPY NEWS: PET SAFE AT HOME!* 🐾❤️\n\n` +
      `*"${dogName}"* (${breed}) is safe and sound at home with family!\n` +
      `📍 *Status:* Safe at Home (Location Protected)\n` +
      `FindLostPuppy Community Pet Recovery Network 🐕❤️`
    : `🚨 *EMERGENCY LOST DOG ALERT* 🐾\n\n` +
      `Please help find *"${dogName}"* (${breed})!\n` +
      `📍 *Last Seen Location:* ${location}\n` +
      (dateLost ? `📅 *Lost On:* ${dateLost}${timeLost ? ` at ${timeLost}` : ''}\n` : '') +
      (color ? `🎨 *Color:* ${color}\n` : '') +
      (marks ? `🔍 *Distinct Marks:* ${marks}\n` : '') +
      (maskedPhone ? `📞 *Owner Contact:* ${maskedPhone} (Protected)\n` : '') +
      `\n🌐 *View Live Community Dashboard (No Login Needed):*\n👉 ${dashboardUrl}\n\n` +
      (reportId ? `🐾 *Direct Pet Flyer & Sighting Form:*\n👉 ${dogUrl}\n\n` : '') +
      `FindLostPuppy Community Pet Recovery Network 🐕❤️`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

  return { message, dashboardUrl, dogUrl, sightingUrl, whatsappUrl };
}

