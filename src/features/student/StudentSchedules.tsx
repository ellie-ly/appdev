import { Plus } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import ScheduleCard from '../../components/ui/ScheduleCard';
import { useData } from '../../context/DataContext';

export default function StudentSchedules({ onCreate }: { onCreate: () => void }) {
  const { schedules } = useData();
  return (
    <div className="space-y-5">
      <PageHeader
        title="My Class Schedules"
        subtitle="View your enrolled classes or add a new schedule to your timetable"
        action={
          <button type="button" onClick={onCreate} className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm cursor-pointer">
            <Plus className="w-4 h-4" /> Add Schedule
          </button>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schedules.map((s) => (
          <ScheduleCard key={s.id} schedule={s} />
        ))}
      </div>
    </div>
  );
}
