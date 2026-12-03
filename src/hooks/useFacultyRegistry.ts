import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { FacultyRecord, NewFacultyInput } from '../types';

const sortAZ = (list: FacultyRecord[]) =>
  [...list].sort((a, b) => a.last_name.localeCompare(b.last_name, undefined, { sensitivity: 'base' }));

/** Admin-only: the list of teachers (Faculty ID + name) that are allowed to sign up. */
export function useFacultyRegistry() {
  const [faculty, setFaculty] = useState<FacultyRecord[]>([]);

  useEffect(() => {
    supabase
      .from('faculty_registry')
      .select('*')
      .then(({ data }) => setFaculty(sortAZ((data ?? []) as FacultyRecord[])));
  }, []);

  const addFaculty = useCallback(async (input: NewFacultyInput): Promise<string | null> => {
    const { data, error } = await supabase
      .from('faculty_registry')
      .insert({
        faculty_id: input.faculty_id.trim(),
        last_name: input.last_name.trim(),
        first_name: input.first_name.trim(),
        middle_initial: input.middle_initial?.trim().toUpperCase() || null,
        department: input.department,
      })
      .select()
      .single();
    if (error || !data) {
      if (error?.code === '23505') return 'That Faculty ID is already in the registry.';
      return error?.message ?? 'Failed to add faculty.';
    }
    setFaculty((prev) => sortAZ([...prev, data as FacultyRecord]));
    return null;
  }, []);

  const removeFaculty = useCallback(async (rec: FacultyRecord): Promise<string | null> => {
    const { error } = await supabase.from('faculty_registry').delete().eq('id', rec.id);
    if (error) return error.message;
    setFaculty((prev) => prev.filter((f) => f.id !== rec.id));
    return null;
  }, []);

  return { faculty, addFaculty, removeFaculty };
}
