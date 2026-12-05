import { useState } from 'react';
import PortalLayout from '../../components/layout/PortalLayout';
import { STUDENT_NAV } from '../../components/layout/navItems';
import { useAuth } from '../../context/AuthContext';
import type { PortalTab } from '../../types';
import AddScheduleModal from '../schedules/AddScheduleModal';
import SettingsPage from '../settings/SettingsPage';
import MyQr from './MyQr';
import StudentDashboard from './StudentDashboard';
import StudentReports from './StudentReports';
import StudentSchedules from './StudentSchedules';

export default function StudentPortal() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<PortalTab>('dashboard');
  const [reportId, setReportId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  function changeTab(next: PortalTab) {
    setTab(next);
    setReportId(null);
  }

  function navigate(next: PortalTab, scheduleId?: string) {
    setTab(next);
    setReportId(next === 'reports' ? scheduleId ?? null : null);
  }

  return (
    <PortalLayout items={STUDENT_NAV} active={tab} onChange={changeTab}>
      {tab === 'dashboard' && <StudentDashboard onNavigate={navigate} />}
      {tab === 'qr' && <MyQr />}
      {tab === 'schedules' && <StudentSchedules onCreate={() => setShowModal(true)} />}
      {tab === 'reports' && <StudentReports selectedId={reportId} onSelect={setReportId} />}
      {tab === 'settings' && <SettingsPage />}

      {showModal && (
        <AddScheduleModal
          onClose={() => setShowModal(false)}
          defaultSection={`${profile?.department_or_course ?? ''} ${profile?.section ?? ''}`.trim()}
        />
      )}
    </PortalLayout>
  );
}
