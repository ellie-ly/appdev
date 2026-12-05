import { Plus } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import ScheduleCard from '../../components/ui/ScheduleCard';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export default function StudentSchedules({ onCreate }: { onCreate: () => void }) {
  const { profile } = useAuth();
  const { schedules } = useData();
  const mine = schedules.filter((s) => s.owner_id === profile?.id);
  const enrolled = schedules.filter((s) => s.owner_id !== profile?.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Class Schedules"
        subtitle="Classes your teacher enrolled you in appear automatically. You can also add your own."
        action={
          <button type="button" onClick={onCreate} className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm cursor-pointer">
            <Plus className="w-4 h-4" /> Add Schedule
          </button>
        }
      />

      {schedules.length === 0 && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No schedules yet. Tap “Add Schedule” to create one. Classes appear here automatically once your teacher adds your student number to their roster.
        </p>
      )}

      {enrolled.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300">Enrolled classes (attendance is tracked)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrolled.map((s) => (
              <ScheduleCard key={s.id} schedule={s} footer="✓ Enrolled by your teacher" />
            ))}
          </div>
        </section>
      )}

      {mine.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300">My own schedules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mine.map((s) => (
              <ScheduleCard key={s.id} schedule={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
