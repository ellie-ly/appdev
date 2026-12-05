import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useSchedules } from '../hooks/useSchedules';
import { useRoster } from '../hooks/useRoster';
import { useAttendance } from '../hooks/useAttendance';

type DataValue = ReturnType<typeof useSchedules> &
  ReturnType<typeof useRoster> &
  ReturnType<typeof useAttendance>;

const DataContext = createContext<DataValue | null>(null);

/** Loads schedules, rosters and attendance once, and shares them with every page. */
export function DataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const uid = profile?.id ?? null;
  const schedules = useSchedules(uid, profile?.role);
  const roster = useRoster(uid);
  const attendance = useAttendance(uid);

  return <DataContext.Provider value={{ ...schedules, ...roster, ...attendance }}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
