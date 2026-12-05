import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { NewStudentInput, RosterStudent } from '../types';
import { sortRosterAZ } from '../utils/attendance';

export function useRoster(userId: string | null) {
  const [rosterMap, setRosterMap] = useState<Record<string, RosterStudent[]>>({});

  useEffect(() => {
    // DataProvider only mounts while signed in, so no reset branch is needed.
    if (!userId) return;
    supabase
      .from('roster_students')
      .select('*')
      .then(({ data }) => {
        const grouped: Record<string, RosterStudent[]> = {};
        for (const r of (data ?? []) as RosterStudent[]) {
          (grouped[r.schedule_id] ??= []).push(r);
        }
        Object.keys(grouped).forEach((k) => (grouped[k] = sortRosterAZ(grouped[k])));
        setRosterMap(grouped);
      });
  }, [userId]);

  const addStudent = useCallback(async (scheduleId: string, input: NewStudentInput): Promise<string | null> => {
    const { data, error } = await supabase
      .from('roster_students')
      .insert({
        schedule_id: scheduleId,
        student_number: input.student_number.trim(),
        last_name: input.last_name.trim(),
        first_name: input.first_name.trim(),
        middle_initial: input.middle_initial?.trim().toUpperCase() || null,
      })
      .select()
      .single();
    if (error || !data) return error?.message ?? 'Failed to add student.';
    setRosterMap((prev) => ({
      ...prev,
      [scheduleId]: sortRosterAZ([...(prev[scheduleId] ?? []), data as RosterStudent]),
    }));
    return null;
  }, []);

  const updateStudent = useCallback(async (student: RosterStudent): Promise<string | null> => {
    const { data, error } = await supabase
      .from('roster_students')
      .update({
        student_number: student.student_number.trim(),
        last_name: student.last_name.trim(),
        first_name: student.first_name.trim(),
        middle_initial: student.middle_initial?.trim().toUpperCase() || null,
      })
      .eq('id', student.id)
      .select()
      .single();
    if (error || !data) return error?.message ?? 'Failed to save student.';
    const updated = data as RosterStudent;
    setRosterMap((prev) => ({
      ...prev,
      [updated.schedule_id]: sortRosterAZ(
        (prev[updated.schedule_id] ?? []).map((s) => (s.id === updated.id ? updated : s))
      ),
    }));
    return null;
  }, []);

  const removeStudent = useCallback(async (student: RosterStudent): Promise<string | null> => {
    const { error } = await supabase.from('roster_students').delete().eq('id', student.id);
    if (error) return error.message;
    setRosterMap((prev) => ({
      ...prev,
      [student.schedule_id]: (prev[student.schedule_id] ?? []).filter((s) => s.id !== student.id),
    }));
    return null;
  }, []);

  return { rosterMap, addStudent, updateStudent, removeStudent };
}
