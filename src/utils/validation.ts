import { CVSU_EMAIL_DOMAIN, STUDENT_NUMBER_LENGTH } from '../constants';
import type { Profile } from '../types';

export const EMAIL_ERROR = 'Use your CvSU email account (must end with @cvsu.edu.ph).';
export const STUDENT_NUMBER_ERROR = `Student number must be exactly ${STUDENT_NUMBER_LENGTH} digits.`;

export function isCvsuEmail(email: string): boolean {
  return email.trim().toLowerCase().endsWith(CVSU_EMAIL_DOMAIN) && email.trim().length > CVSU_EMAIL_DOMAIN.length;
}

export function isValidStudentNumber(value: string): boolean {
  return new RegExp(`^\\d{${STUDENT_NUMBER_LENGTH}}$`).test(value.trim());
}

/** Keep digits only, max 9 — use in onChange of student number inputs. */
export function cleanStudentNumber(value: string): string {
  return value.replace(/\D/g, '').slice(0, STUDENT_NUMBER_LENGTH);
}

/** "Juan M. Dela Cruz" */
export function buildFullName(first: string, middleInitial: string | null | undefined, last: string): string {
  const mi = middleInitial?.trim() ? `${middleInitial.trim().replace(/\.$/, '')}. ` : '';
  return `${first.trim()} ${mi}${last.trim()}`.replace(/\s+/g, ' ').trim();
}

/** "Dela Cruz, Juan M." — used in reports (falls back to full_name for old accounts). */
export function formatLastFirst(p: Pick<Profile, 'full_name' | 'last_name' | 'first_name' | 'middle_initial'>): string {
  if (!p.last_name || !p.first_name) return p.full_name;
  const mi = p.middle_initial?.trim() ? ` ${p.middle_initial.trim().replace(/\.$/, '')}.` : '';
  return `${p.last_name}, ${p.first_name}${mi}`;
}
