export type Role = 'teacher' | 'student' | 'admin';
export type AttendanceCode = 'P' | 'L' | 'A';
export type PortalTab = 'dashboard' | 'schedules' | 'qr' | 'reports' | 'settings' | 'faculty';

export interface TimeSlot {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  start: string; // "HH:mm"
  end: string; // "HH:mm"
}

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  last_name?: string | null;
  first_name?: string | null;
  middle_initial?: string | null;
  email: string;
  school_id: string;
  department_or_course: string;
  year_level?: number | null;
  section?: string | null;
  qr_bg_color: string;
  qr_fg_color: string;
}

export interface ScheduleItem {
  id: string;
  owner_id: string;
  code: string;
  title: string;
  section: string;
  room: string;
  slots: TimeSlot[];
}

export interface NewScheduleInput {
  code: string;
  title: string;
  section: string;
  room: string;
  slots: TimeSlot[];
}

export interface RosterStudent {
  id: string;
  schedule_id: string;
  student_number: string;
  last_name: string;
  first_name: string;
  middle_initial?: string | null;
  course?: string | null;
  year_level?: number | null;
  section?: string | null;
}

export interface NewStudentInput {
  student_number: string;
  last_name: string;
  first_name: string;
  middle_initial?: string;
}

export interface AttendanceRecord {
  id: string;
  schedule_id: string;
  student_number: string;
  session_date: string; // YYYY-MM-DD (local date)
  status: AttendanceCode;
}

export interface FacultyRecord {
  id: string;
  faculty_id: string;
  last_name: string;
  first_name: string;
  middle_initial?: string | null;
  department?: string | null;
  claimed_by?: string | null;
}

export interface NewFacultyInput {
  faculty_id: string;
  last_name: string;
  first_name: string;
  middle_initial?: string;
  department: string;
}
