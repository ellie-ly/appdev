import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { cardCls } from '../../components/ui/inputStyles';
import { useData } from '../../context/DataContext';
import type { PortalTab } from '../../types';
import { formatTime12h } from '../../utils/date';

interface TeacherDashboardProps {
  onNavigate: (tab: PortalTab, scheduleId?: string) => void;
}

export default function TeacherDashboard({ onNavigate }: TeacherDashboardProps) {
  const { schedules, rosterMap, records } = useData();
  const totalEnrolled = Object.values(rosterMap).reduce((sum, list) => sum + list.length, 0);
  const totalScans = records.filter((r) => r.status === 'P' || r.status === 'L').length;

  return (
    <div className="space-y-6">
      <PageHeader title="Teacher Dashboard" subtitle="Manage class rosters and review attendance" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Schedules" value={schedules.length} hint="Active handled classes" hintClass="text-[#2563EB]" />
        <StatCard label="Total Enrolled Students" value={totalEnrolled} hint="Auto-sorted A–Z in rosters" />
        <StatCard label="Recorded Scans" value={totalScans} hint="15m Present • 30m Absent cutoff" hintClass="text-emerald-600" />
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="bg-[#0F172A] text-white px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-sm">Handled Class Schedules</h2>
          <button type="button" onClick={() => onNavigate('qr')} className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-xs font-semibold cursor-pointer">
            Open QR Scanner
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {schedules.length === 0 && <p className="p-5 text-sm text-slate-500">No schedules yet. Create one in Schedule & Roster.</p>}
          {schedules.map((s) => (
            <div key={s.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-blue-500/15 text-[#2563EB] text-xs font-bold">{s.code}</span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {s.section} • {s.room}
                  </span>
                </div>
                <div className="font-bold text-base mt-1">{s.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {s.slots.map((sl) => `${sl.day} (${formatTime12h(sl.start)} – ${formatTime12h(sl.end)})`).join(' • ')}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onNavigate('schedules', s.id)} className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  Open Roster ({rosterMap[s.id]?.length ?? 0})
                </button>
                <button type="button" onClick={() => onNavigate('reports', s.id)} className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                  View Reports
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
