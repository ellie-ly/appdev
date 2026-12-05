import { useAuth } from '../../context/AuthContext';
import { formatLastFirst } from '../../utils/validation';
import ReportsPage from '../reports/ReportsPage';

interface StudentReportsProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export default function StudentReports({ selectedId, onSelect }: StudentReportsProps) {
  const { profile } = useAuth();
  if (!profile) return null;
  return (
    <ReportsPage
      title="My Attendance Reports"
      subtitle="Select a subject to view your Week 1–5 attendance record"
      selectedId={selectedId}
      onSelect={onSelect}
      getRows={() => [{ studentNumber: profile.school_id, label: `${formatLastFirst(profile)} (${profile.school_id})` }]}
    />
  );
}
