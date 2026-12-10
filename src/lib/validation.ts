/**
 * Validation constants & sanitizers synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */

export const PATTERNS = {
  ID: /^[a-zA-Z0-9_-]+$/,
  ISO_DATE: /^\d{4}-\d{2}-\d{2}$/,
  EMAIL: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  BOOKING_REF: /^ACT-[A-Z0-9]{6}$/,
  CERT_NUMBER: /^UK-ACT-[0-9]{4}-[A-Z0-9]{5}$/,
} as const;

export const LIMITS = {
  FULL_NAME_MAX: 100,
  ROLE_TITLE_MAX: 80,
  NMC_PIN_MAX: 32,
  ORGANISATION_MAX: 120,
  EMAIL_MAX: 120,
  NOTES_MAX: 400,
  MESSAGE_MAX: 800,
  DELEGATES_MIN: 1,
  DELEGATES_MAX: 25,
} as const;

export function cleanText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function generateBookingRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ACT-${suffix}`;
}

export function generateCertificateNumber(year = new Date().getFullYear()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `UK-ACT-${year}-${suffix}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function formatIsoDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function addMonthsToIsoDate(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setMonth(dt.getMonth() + months);
  return formatIsoDate(dt);
}

export function formatUkDate(isoDate: string): string {
  if (!PATTERNS.ISO_DATE.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getComplianceHealth(expiryIso: string, status: string): {
  label: 'Valid' | 'Expiring Soon' | 'Expired' | 'Archived';
  daysRemaining: number;
  tone: 'emerald' | 'amber' | 'crimson' | 'slate';
} {
  if (status === 'revoked') {
    return { label: 'Archived', daysRemaining: 0, tone: 'slate' };
  }
  const [y, m, d] = expiryIso.split('-').map(Number);
  const expiry = new Date(y, (m || 1) - 1, d || 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { label: 'Expired', daysRemaining: diffDays, tone: 'crimson' };
  }
  if (diffDays <= 60) {
    return { label: 'Expiring Soon', daysRemaining: diffDays, tone: 'amber' };
  }
  return { label: 'Valid', daysRemaining: diffDays, tone: 'emerald' };
}
