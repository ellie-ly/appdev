import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import ScheduleCard from '../../components/ui/ScheduleCard';
import { cardCls } from '../../components/ui/inputStyles';
import { useAdminOverview } from '../../hooks/useAdminOverview';
import { sortRosterAZ } from '../../utils/attendance';

/** Read-only view of every teacher's schedules and rosters. */
export default function AdminSchedules() {
  const { teachers, schedules, roster, loaded } = useAdminOverview();
  const [openId, setOpenId] = useState<string | null>(null);

  const cell = 'border border-slate-300 dark:border-slate-700';

  return (
    <div className="space-y-6">
      <PageHeader title="Teacher Schedules" subtitle="All classes created by teachers (read-only). Tap a card to see its roster." />

      {!loaded && <p className="text-sm text-slate-500">Loading…</p>}
      {loaded && teachers.length === 0 && <p className="text-sm text-slate-500">No teacher accounts yet.</p>}

      {teachers.map((t) => {
        const list = schedules.filter((s) => s.owner_id === t.id);
        const open = list.find((s) => s.id === openId);
        const students = open ? sortRosterAZ(roster.filter((r) => r.schedule_id === open.id)) : [];

        return (
          <section key={t.id} className={`${cardCls} p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold">{t.full_name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  {t.school_id} • {t.department_or_course || '—'}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-[#2563EB] text-xs font-bold">
                {list.length} schedule{list.length === 1 ? '' : 's'}
              </span>
            </div>

            {list.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-400">No schedules created yet.</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {list.map((s) => (
                <ScheduleCard
                  key={s.id}
                  schedule={s}
                  onClick={() => setOpenId(openId === s.id ? null : s.id)}
                  footer={`${roster.filter((r) => r.schedule_id === s.id).length} students • ${openId === s.id ? 'Hide' : 'View'} roster`}
                />
              ))}
            </div>

            {open && (
              <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
                <div className="bg-[#0F172A] text-white px-4 py-2.5 text-sm font-bold">
                  {open.code} — {open.title} • Roster
                </div>
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800">
                      <th className={`${cell} p-2 w-12 text-center`}>#</th>
                      <th className={`${cell} p-2 text-left`}>Student No.</th>
                      <th className={`${cell} p-2 text-left`}>Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-6 text-center text-slate-400">
                          No students on this roster.
                        </td>
                      </tr>
                    )}
                    {students.map((st, i) => (
                      <tr key={st.id} className="odd:bg-white even:bg-[#F8FAFC] dark:odd:bg-[#1E293B] dark:even:bg-slate-800/60">
                        <td className={`${cell} p-2 text-center text-slate-500`}>{i + 1}</td>
                        <td className={`${cell} p-2 font-mono font-semibold`}>{st.student_number}</td>
                        <td className={`${cell} p-2`}>
                          <b>{st.last_name}</b>, {st.first_name} {st.middle_initial ? `${st.middle_initial}.` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
