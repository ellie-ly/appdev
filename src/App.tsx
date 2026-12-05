import { useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import AdminPortal from './features/admin/AdminPortal';
import AuthPage from './features/auth/AuthPage';
import StudentPortal from './features/student/StudentPortal';
import TeacherPortal from './features/teacher/TeacherPortal';

export default function App() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white font-semibold">
        Loading AttendQR...
      </div>
    );
  }

  if (!profile) return <AuthPage />;
  if (profile.role === 'admin') return <AdminPortal />;

  return <DataProvider>{profile.role === 'teacher' ? <TeacherPortal /> : <StudentPortal />}</DataProvider>;
}
