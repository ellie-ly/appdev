import type { TimeSlot } from '../types';

/** Local YYYY-MM-DD. (toISOString() is UTC, which is the wrong day in the Philippines before 8 AM.) */
export function toLocalISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toLocalMonth(d: Date = new Date()): string {
  return toLocalISODate(d).slice(0, 7);
}

export function formatTime12h(t24: string): string {
  if (!t24) return '';
  const [hStr, mStr] = t24.split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${ampm}`;
}

const JS_DAY_TO_NAME: Record<number, TimeSlot['day']> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};

export function jsDayToName(jsDay: number): TimeSlot['day'] | null {
  return JS_DAY_TO_NAME[jsDay] ?? null;
}
