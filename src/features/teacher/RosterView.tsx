import { useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import BackButton from '../../components/ui/BackButton';
import { cardCls } from '../../components/ui/inputStyles';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { RosterStudent, ScheduleItem } from '../../types';
import AddStudentForm from './AddStudentForm';
import EditStudentModal from './EditStudentModal';

interface RosterViewProps {
  schedule: ScheduleItem;
  onBack: () => void;
}

export default function RosterView({ schedule, onBack }: RosterViewProps) {
  const { rosterMap, removeStudent } = useData();
  const showToast = useToast();
  const [editing, setEditing] = useState<RosterStudent | null>(null);
  const students = rosterMap[schedule.id] ?? [];

  async function handleRemove(st: RosterStudent) {
    if (!window.confirm(`Remove ${st.first_name} ${st.last_name} from this roster?`)) return;
    const err = await removeStudent(st);
    showToast(err ?? 'Student removed');
  }

  const cell = 'border border-slate-300 dark:border-slate-700';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <BackButton onClick={onBack} />
        <span className="text-xs text-slate-500">Auto-sorted A–Z by Last Name</span>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="bg-[#0F172A] text-white p-4">
          <div className="text-xs text-blue-300 font-semibold">
            {schedule.code} • {schedule.section} • {schedule.room}
          </div>
          <h3 className="font-bold text-lg">{schedule.title} — Student Roster</h3>
        </div>

        <AddStudentForm scheduleId={schedule.id} />

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800">
                <th className={`${cell} p-2.5 w-12 text-center`}>#</th>
                <th className={`${cell} p-2.5 text-left`}>Student No.</th>
                <th className={`${cell} p-2.5 text-left`}>Last Name (A–Z)</th>
                <th className={`${cell} p-2.5 text-left`}>First Name</th>
                <th className={`${cell} p-2.5 text-center w-16`}>M.I.</th>
                <th className={`${cell} p-2.5 text-center w-24`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No students enrolled yet.
                  </td>
                </tr>
              )}
              {students.map((st, i) => (
                <tr key={st.id} className="odd:bg-white even:bg-[#F8FAFC] dark:odd:bg-[#1E293B] dark:even:bg-slate-800/60">
                  <td className={`${cell} p-2.5 text-center font-mono text-xs text-slate-500 bg-slate-50 dark:bg-slate-800`}>{i + 1}</td>
                  <td className={`${cell} p-2.5 font-mono text-xs font-semibold`}>{st.student_number}</td>
                  <td className={`${cell} p-2.5 font-semibold`}>{st.last_name}</td>
                  <td className={`${cell} p-2.5`}>{st.first_name}</td>
                  <td className={`${cell} p-2.5 text-center`}>{st.middle_initial || '—'}</td>
                  <td className={`${cell} p-2.5 text-center`}>
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => setEditing(st)} title="View / Edit" className="text-[#2563EB] p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => handleRemove(st)} title="Remove" className="text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && <EditStudentModal student={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
