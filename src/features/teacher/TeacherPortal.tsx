import { useState } from 'react';
import PortalLayout from '../../components/layout/PortalLayout';
import { TEACHER_NAV } from '../../components/layout/navItems';
import type { PortalTab } from '../../types';
import AddScheduleModal from '../schedules/AddScheduleModal';
import SettingsPage from '../settings/SettingsPage';
import QrScanner from './QrScanner';
import TeacherDashboard from './TeacherDashboard';
import TeacherReports from './TeacherReports';
import TeacherSchedules from './TeacherSchedules';

export default function TeacherPortal() {
  const [tab, setTab] = useState<PortalTab>('dashboard');
  const [rosterId, setRosterId] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  function changeTab(next: PortalTab) {
    setTab(next);
    setRosterId(null);
    setReportId(null);
  }

  function navigate(next: PortalTab, scheduleId?: string) {
    setTab(next);
    setRosterId(next === 'schedules' ? scheduleId ?? null : null);
    setReportId(next === 'reports' ? scheduleId ?? null : null);
  }

  return (
    <PortalLayout items={TEACHER_NAV} active={tab} onChange={changeTab}>
      {tab === 'dashboard' && <TeacherDashboard onNavigate={navigate} />}
      {tab === 'schedules' && (
        <TeacherSchedules selectedId={rosterId} onSelect={setRosterId} onCreate={() => setShowModal(true)} />
      )}
      {tab === 'qr' && <QrScanner />}
      {tab === 'reports' && <TeacherReports selectedId={reportId} onSelect={setReportId} />}
      {tab === 'settings' && <SettingsPage />}

      {showModal && <AddScheduleModal onClose={() => setShowModal(false)} />}
    </PortalLayout>
  );
}
