import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile, RosterStudent, ScheduleItem } from '../types';

/** Admin-only: read every teacher, schedule and roster row (allowed by the admin RLS policies). */
export function useAdminOverview() {
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('*').eq('role', 'teacher'),
      supabase.from('schedules').select('*').order('created_at', { ascending: false }),
      supabase.from('roster_students').select('*'),
    ]).then(([t, s, r]) => {
      setTeachers(
        ((t.data ?? []) as Profile[]).sort((a, b) => (a.last_name ?? a.full_name).localeCompare(b.last_name ?? b.full_name))
      );
      setSchedules((s.data ?? []) as ScheduleItem[]);
      setRoster((r.data ?? []) as RosterStudent[]);
      setLoaded(true);
    });
  }, []);

  return { teachers, schedules, roster, loaded };
}
