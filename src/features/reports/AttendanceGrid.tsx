import { useData } from '../../context/DataContext';
import type { ScheduleItem } from '../../types';
import { getSessionColumnsForMonth, groupColumnsByWeek } from '../../utils/attendance';

export interface ReportRow {
  studentNumber: string;
  label: string;
}

interface AttendanceGridProps {
  schedule: ScheduleItem;
  rows: ReportRow[];
  month: string;
  week: string;
  date: string;
}

const MARK_CLS: Record<string, string> = {
  P: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold',
  L: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 font-bold',
  A: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 font-bold',
};

/** Weekly P / L / A date grid (columns auto-calculated from the schedule's meeting days). */
export default function AttendanceGrid({ schedule, rows, month, week, date }: AttendanceGridProps) {
  const { records } = useData();

  let cols = getSessionColumnsForMonth(month, schedule.slots, week);
  if (date) cols = cols.filter((c) => c.isoDate === date);
  const weekHeaders = groupColumnsByWeek(cols);

  const lookup = new Map<string, string>();
  for (const r of records) {
    if (r.schedule_id === schedule.id) lookup.set(`${r.student_number}_${r.session_date}`, r.status);
  }

  const cell = 'border border-slate-300 dark:border-slate-700';

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-300 dark:border-slate-700 overflow-x-auto shadow-sm">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="bg-[#0F172A] text-white">
            <th rowSpan={2} className={`${cell} p-2.5 text-left min-w-[190px]`}>
              Student Name
            </th>
            {weekHeaders.map((wh) => (
              <th key={wh.week} colSpan={wh.span} className={`${cell} p-1.5 text-center font-bold`}>
                Week {wh.week}
              </th>
            ))}
          </tr>
          <tr className="bg-slate-200 dark:bg-slate-800">
            {cols.map((c) => (
              <th key={c.isoDate} className={`${cell} p-1.5 text-center min-w-[66px]`}>
                <div className="font-bold">{c.dayAbbr}</div>
                <div className="text-[10px] font-normal text-slate-600 dark:text-slate-300">{c.shortLabel}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={cols.length + 1} className="p-8 text-center text-slate-400">
                No students on this roster yet.
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row.studentNumber} className="odd:bg-white even:bg-slate-50 dark:odd:bg-[#1E293B] dark:even:bg-slate-800/60">
              <td className={`${cell} p-2 font-semibold`}>{row.label}</td>
              {cols.map((c) => {
                const mark = lookup.get(`${row.studentNumber}_${c.isoDate}`);
                return (
                  <td key={c.isoDate} className={`${cell} p-2 text-center ${mark ? MARK_CLS[mark] : 'text-slate-400'}`}>
                    {mark ?? '-'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
