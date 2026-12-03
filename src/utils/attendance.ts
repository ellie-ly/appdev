import type { AttendanceCode, RosterStudent, TimeSlot } from '../types';
import { DAY_ABBR, LATE_CUTOFF_MINS, PRESENT_CUTOFF_MINS } from '../constants';
import { jsDayToName } from './date';

export function sortRosterAZ(students: RosterStudent[]): RosterStudent[] {
  return [...students].sort((a, b) => {
    const lastCmp = a.last_name.localeCompare(b.last_name, undefined, { sensitivity: 'base' });
    if (lastCmp !== 0) return lastCmp;
    return a.first_name.localeCompare(b.first_name, undefined, { sensitivity: 'base' });
  });
}

export interface SessionColumn {
  isoDate: string;
  shortLabel: string;
  dayAbbr: string;
  week: number;
}

/** Monday-aligned weeks (Week 1..5), same logic as the prototype. */
export function getSessionColumnsForMonth(
  yearMonth: string,
  slots: TimeSlot[],
  weekFilter: string
): SessionColumn[] {
  const [yearStr, monthStr] = yearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return [];

  const daysInMonth = new Date(year, month, 0).getDate();
  const activeDays = new Set(slots.map((s) => s.day));
  const firstJsDay = new Date(year, month - 1, 1).getDay();
  const mondayOffset = firstJsDay === 0 ? 6 : firstJsDay - 1;
  const cols: SessionColumn[] = [];

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dt = new Date(year, month - 1, dayNum);
    const dayName = jsDayToName(dt.getDay());
    if (!dayName || !activeDays.has(dayName)) continue;

    const week = Math.floor((dayNum - 1 + mondayOffset) / 7) + 1;
    if (weekFilter !== 'ALL' && String(week) !== weekFilter) continue;

    cols.push({
      isoDate: `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`,
      shortLabel: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      dayAbbr: DAY_ABBR[dayName],
      week,
    });
  }
  return cols;
}

export function groupColumnsByWeek(cols: SessionColumn[]): { week: number; span: number }[] {
  const out: { week: number; span: number }[] = [];
  for (const c of cols) {
    const last = out[out.length - 1];
    if (last && last.week === c.week) last.span += 1;
    else out.push({ week: c.week, span: 1 });
  }
  return out;
}

/** Today's meeting slot for a schedule, or undefined if there is no class today. */
export function getTodaySlot(slots: TimeSlot[], now: Date = new Date()): TimeSlot | undefined {
  const name = jsDayToName(now.getDay());
  return name ? slots.find((s) => s.day === name) : undefined;
}

export function getElapsedMinutes(startHHmm: string, now: Date = new Date()): number {
  const [h, m] = startHHmm.split(':').map(Number);
  const start = new Date(now);
  start.setHours(h || 0, m || 0, 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 60000);
}

/** <=15 mins: P • 16–30 mins: L • >30 mins: A (locked). Arriving before start counts as P. */
export function evaluateScanStatus(elapsedMins: number): { status: AttendanceCode; locked: boolean } {
  if (elapsedMins <= PRESENT_CUTOFF_MINS) return { status: 'P', locked: false };
  if (elapsedMins <= LATE_CUTOFF_MINS) return { status: 'L', locked: false };
  return { status: 'A', locked: true };
}
