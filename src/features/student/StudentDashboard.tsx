import StatCard from '../../components/ui/StatCard';
import PageHeader from '../../components/ui/PageHeader';
import { cardCls } from '../../components/ui/inputStyles';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import type { PortalTab } from '../../types';
import { formatTime12h } from '../../utils/date';

interface StudentDashboardProps {
  onNavigate: (tab: PortalTab, scheduleId?: string) => void;
}

export default function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const { profile } = useAuth();
  const { schedules, records } = useData();
  if (!profile) return null;

  const mine = records.filter((r) => r.student_number === profile.school_id);
  const count = (code: 'P' | 'L' | 'A') => mine.filter((r) => r.status === code).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Student Dashboard" subtitle={`Attendance summary for ${profile.full_name} (${profile.school_id})`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Enrolled Subjects" value={schedules.length} hint={`${profile.department_or_course} ${profile.section ?? ''}`} hintClass="text-[#2563EB]" />
        <StatCard label="Total Present (P)" value={count('P')} hint="On-time check-ins (≤15m)" valueClass="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="Total Late (L)" value={count('L')} hint="Late check-ins (16–30m)" valueClass="text-amber-600 dark:text-amber-400" />
        <StatCard label="Total Absent (A)" value={count('A')} hint="Missed sessions (>30m)" valueClass="text-rose-600 dark:text-rose-400" />
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-sm">My Enrolled Class Schedules</h2>
          <button type="button" onClick={() => onNavigate('schedules')} className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-xs font-semibold cursor-pointer">
            Manage Schedule
          </button>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {schedules.length === 0 && <p className="p-5 text-sm text-slate-500">No schedules yet.</p>}
          {schedules.map((s) => (
            <div key={s.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-blue-500/15 text-[#2563EB] text-xs font-bold">{s.code}</span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.room}</span>
                </div>
                <div className="font-bold text-base mt-1">{s.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {s.slots.map((sl) => `${sl.day} (${formatTime12h(sl.start)} – ${formatTime12h(sl.end)})`).join(' • ')}
                </div>
              </div>
              <button type="button" onClick={() => onNavigate('reports', s.id)} className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                View Attendance
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
