import { useState } from 'react';
import BackButton from '../../components/ui/BackButton';
import PageHeader from '../../components/ui/PageHeader';
import ScheduleCard from '../../components/ui/ScheduleCard';
import { inputCls } from '../../components/ui/inputStyles';
import { useData } from '../../context/DataContext';
import type { ScheduleItem } from '../../types';
import { toLocalMonth } from '../../utils/date';
import AttendanceGrid, { type ReportRow } from './AttendanceGrid';

interface ReportsPageProps {
  title: string;
  subtitle: string;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Teacher: one row per roster student. Student: just their own row. */
  getRows: (schedule: ScheduleItem) => ReportRow[];
}

/** Shared reports screen: pick a schedule card → weekly attendance grid with filters. */
export default function ReportsPage({ title, subtitle, selectedId, onSelect, getRows }: ReportsPageProps) {
  const { schedules } = useData();
  const [month, setMonth] = useState(toLocalMonth());
  const [week, setWeek] = useState('ALL');
  const [date, setDate] = useState('');

  const active = schedules.find((s) => s.id === selectedId);

  if (!active) {
    return (
      <div className="space-y-5">
        <PageHeader title={title} subtitle={subtitle} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedules.map((s) => (
            <ScheduleCard key={s.id} schedule={s} onClick={() => onSelect(s.id)} footer="Open Attendance Sheet →" />
          ))}
        </div>
        {schedules.length === 0 && <p className="text-sm text-slate-500">No schedules yet.</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <BackButton
        onClick={() => {
          onSelect(null);
          setDate('');
        }}
      />

      <div className="bg-white dark:bg-[#1E293B] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold">
            {active.code} — {active.title}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            P = Present • L = Late • A = Absent ({active.slots.length} day(s)/week)
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="month"
            className={`${inputCls} !w-auto`}
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setDate('');
            }}
          />
          <select className={`${inputCls} !w-auto`} value={week} onChange={(e) => setWeek(e.target.value)}>
            <option value="ALL">All Weeks</option>
            {[1, 2, 3, 4, 5].map((w) => (
              <option key={w} value={w}>
                Week {w}
              </option>
            ))}
          </select>
          <input type="date" className={`${inputCls} !w-auto`} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <AttendanceGrid schedule={active} rows={getRows(active)} month={month} week={week} date={date} />
    </div>
  );
}
