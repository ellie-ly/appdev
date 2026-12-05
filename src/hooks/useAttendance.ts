import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { AttendanceCode, AttendanceRecord } from '../types';

const sameSlot = (a: AttendanceRecord, b: AttendanceRecord) =>
  a.id === b.id ||
  (a.schedule_id === b.schedule_id && a.student_number === b.student_number && a.session_date === b.session_date);

function merge(prev: AttendanceRecord[], rec: AttendanceRecord): AttendanceRecord[] {
  return [...prev.filter((r) => !sameSlot(r, rec)), rec];
}

export function useAttendance(userId: string | null) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const fetchAll = useCallback(async () => {
    // NOTE: Supabase returns max 1000 rows per request by default.
    // If you outgrow that, filter by month/schedule or paginate with .range().
    const { data } = await supabase.from('attendance_records').select('*');
    setRecords((data ?? []) as AttendanceRecord[]);
  }, []);

  useEffect(() => {
    // DataProvider only mounts while signed in, so no reset branch is needed.
    if (!userId) return;
    supabase
      .from('attendance_records')
      .select('*')
      .then(({ data }) => setRecords((data ?? []) as AttendanceRecord[]));

    // LIVE updates: when a teacher scans, the student's (and teacher's) tables update instantly.
    const channel = supabase
      .channel(`attendance-live-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_records' }, (payload) => {
        if (payload.eventType === 'DELETE') {
          const oldId = (payload.old as Partial<AttendanceRecord>).id;
          if (oldId) setRecords((prev) => prev.filter((r) => r.id !== oldId));
          return;
        }
        setRecords((prev) => merge(prev, payload.new as AttendanceRecord));
      })
      .subscribe();

    // Fallback: refetch when the tab/app comes back to the foreground.
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchAll();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      supabase.removeChannel(channel);
    };
  }, [userId, fetchAll]);

  const saveRecord = useCallback(
    async (
      scheduleId: string,
      studentNumber: string,
      sessionDate: string,
      status: AttendanceCode
    ): Promise<string | null> => {
      const { data, error } = await supabase
        .from('attendance_records')
        .upsert(
          { schedule_id: scheduleId, student_number: studentNumber, session_date: sessionDate, status },
          { onConflict: 'schedule_id,student_number,session_date' }
        )
        .select()
        .single();
      if (error || !data) return error?.message ?? 'Failed to save attendance.';
      setRecords((prev) => merge(prev, data as AttendanceRecord));
      return null;
    },
    []
  );

  return { records, saveRecord };
}
