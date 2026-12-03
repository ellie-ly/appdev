import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { supabase } from '../../lib/supabase';
import type { FacultyRecord, PortalTab } from '../../types';

interface AdminDashboardProps {
  faculty: FacultyRecord[];
  onNavigate: (tab: PortalTab) => void;
}

export default function AdminDashboard({ faculty, onNavigate }: AdminDashboardProps) {
  const [students, setStudents] = useState<number | null>(null);

  useEffect(() => {
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'student')
      .then(({ count }) => setStudents(count ?? 0));
  }, []);

  const claimed = faculty.filter((f) => f.claimed_by).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" subtitle="Manage which teachers are allowed to create an account" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Registered Faculty" value={faculty.length} hint="Names + Faculty IDs you added" hintClass="text-[#2563EB]" />
        <StatCard label="Accounts Created" value={claimed} hint={`${faculty.length - claimed} still waiting to sign up`} hintClass="text-emerald-600" />
        <StatCard label="Student Accounts" value={students ?? '…'} hint="Signed up with CvSU email" />
      </div>

      <button
        type="button"
        onClick={() => onNavigate('faculty')}
        className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
      >
        Open Faculty Registry
      </button>
    </div>
  );
}
