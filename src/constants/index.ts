import type { TimeSlot } from '../types';

export const COURSES = ['BSIT', 'BSCS', 'BSIS', 'BSED', 'BSBA'];
export const YEARS = [1, 2, 3, 4];
/** Sections are numbers: 1-1, 1-2, … (year-number). Change the length to add/remove sections. */
export const SECTION_NUMBERS = [1, 2, 3, 4, 5, 6, 7];

export function getSectionsForYear(year: number): string[] {
  return SECTION_NUMBERS.map((n) => `${year}-${n}`);
}

export function firstSectionOfYear(year: number): string {
  return `${year}-${SECTION_NUMBERS[0]}`;
}

export const DAYS_ORDER: TimeSlot['day'][] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const DAY_ABBR: Record<TimeSlot['day'], string> = {
  Monday: 'M',
  Tuesday: 'T',
  Wednesday: 'W',
  Thursday: 'TH',
  Friday: 'F',
  Saturday: 'S',
};

export const QR_BG_PRESETS = [
  { name: 'Crisp White', value: '#FFFFFF' },
  { name: 'Ice Blue', value: '#EFF6FF' },
  { name: 'Soft Slate', value: '#F1F5F9' },
  { name: 'Warm Cream', value: '#FFFBEB' },
];

export const QR_FG_PRESETS = [
  { name: 'Deep Navy', value: '#0F172A' },
  { name: 'Royal Blue', value: '#2563EB' },
  { name: 'Indigo', value: '#3730A3' },
  { name: 'Emerald Dark', value: '#065F46' },
];

/** Minutes after class start */
export const PRESENT_CUTOFF_MINS = 15;
export const LATE_CUTOFF_MINS = 30;

export const STUDENT_NUMBER_LENGTH = 9;
export const CVSU_EMAIL_DOMAIN = '@cvsu.edu.ph';
export const MIN_PASSWORD_LENGTH = 8;
