import { Calendar, FileSpreadsheet, LayoutDashboard, QrCode, Settings, Users, type LucideIcon } from 'lucide-react';
import type { PortalTab } from '../../types';

export interface NavItem {
  id: PortalTab;
  label: string;
  icon: LucideIcon;
}

export const TEACHER_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'schedules', label: 'Schedule & Roster', icon: Calendar },
  { id: 'qr', label: 'QR Scanner', icon: QrCode },
  { id: 'reports', label: 'Attendance Reports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'qr', label: 'My QR Code', icon: QrCode },
  { id: 'schedules', label: 'My Schedule', icon: Calendar },
  { id: 'reports', label: 'Attendance Reports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const ADMIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'faculty', label: 'Faculty Registry', icon: Users },
  { id: 'schedules', label: 'Teacher Schedules', icon: Calendar },
  { id: 'settings', label: 'Settings', icon: Settings },
];
