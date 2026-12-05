import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { NewScheduleInput, Role, ScheduleItem } from '../types';

export function useSchedules(userId: string | null, role?: Role) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);

  useEffect(() => {
    // DataProvider only mounts while signed in, so no reset branch is needed.
    if (!userId) return;
    // Teachers: only their own schedules.
    // Students: RLS returns their own + the classes whose roster includes their student number.
    let query = supabase.from('schedules').select('*').order('created_at', { ascending: false });
    if (role === 'teacher') query = query.eq('owner_id', userId);
    query.then(({ data }) => setSchedules((data ?? []) as ScheduleItem[]));
  }, [userId, role]);

  const createSchedule = useCallback(
    async (input: NewScheduleInput): Promise<string | null> => {
      if (!userId) return 'Not signed in.';
      const { data, error } = await supabase
        .from('schedules')
        .insert({ owner_id: userId, ...input })
        .select()
        .single();
      if (error || !data) return error?.message ?? 'Failed to create schedule.';
      setSchedules((prev) => [data as ScheduleItem, ...prev]);
      return null;
    },
    [userId]
  );

  return { schedules, createSchedule };
}
