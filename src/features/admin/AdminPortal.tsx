import { useState } from 'react';
import PortalLayout from '../../components/layout/PortalLayout';
import { ADMIN_NAV } from '../../components/layout/navItems';
import { useFacultyRegistry } from '../../hooks/useFacultyRegistry';
import type { PortalTab } from '../../types';
import SettingsPage from '../settings/SettingsPage';
import AdminDashboard from './AdminDashboard';
import AdminSchedules from './AdminSchedules';
import FacultyRegistry from './FacultyRegistry';

export default function AdminPortal() {
  const [tab, setTab] = useState<PortalTab>('dashboard');
  const registry = useFacultyRegistry();

  return (
    <PortalLayout items={ADMIN_NAV} active={tab} onChange={setTab}>
      {tab === 'dashboard' && <AdminDashboard faculty={registry.faculty} onNavigate={setTab} />}
      {tab === 'faculty' && <FacultyRegistry {...registry} />}
      {tab === 'schedules' && <AdminSchedules />}
      {tab === 'settings' && <SettingsPage />}
    </PortalLayout>
  );
}
