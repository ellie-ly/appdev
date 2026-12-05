import { useData } from '../../context/DataContext';
import ReportsPage from '../reports/ReportsPage';

interface TeacherReportsProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export default function TeacherReports({ selectedId, onSelect }: TeacherReportsProps) {
  const { rosterMap } = useData();
  return (
    <ReportsPage
      title="Attendance Reports"
      subtitle="Select a schedule to open its weekly attendance sheet"
      selectedId={selectedId}
      onSelect={onSelect}
      getRows={(s) =>
        (rosterMap[s.id] ?? []).map((st) => ({
          studentNumber: st.student_number,
          label: `${st.last_name}, ${st.first_name}${st.middle_initial ? ` ${st.middle_initial}.` : ''}`,
        }))
      }
    />
  );
}
