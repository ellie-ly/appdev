import { Plus } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import ScheduleCard from '../../components/ui/ScheduleCard';
import { useData } from '../../context/DataContext';
import RosterView from './RosterView';

interface TeacherSchedulesProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onCreate: () => void;
}

export default function TeacherSchedules({ selectedId, onSelect, onCreate }: TeacherSchedulesProps) {
  const { schedules, rosterMap } = useData();
  const active = schedules.find((s) => s.id === selectedId);

  if (active) return <RosterView schedule={active} onBack={() => onSelect(null)} />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Class Schedules"
        subtitle="Click any schedule card to open its A–Z student roster"
        action={
          <button type="button" onClick={onCreate} className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm cursor-pointer">
            <Plus className="w-4 h-4" /> Create New Schedule
          </button>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schedules.map((s) => (
          <ScheduleCard
            key={s.id}
            schedule={s}
            onClick={() => onSelect(s.id)}
            footer={`Click to view A–Z Roster (${rosterMap[s.id]?.length ?? 0} students) →`}
          />
        ))}
      </div>
    </div>
  );
}
