import { useState, type FormEvent } from 'react';
import { LogOut, Save } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import { cardCls, inputCls, labelCls } from '../../components/ui/inputStyles';
import { COURSES, YEARS, firstSectionOfYear, getSectionsForYear } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Profile } from '../../types';
import { buildFullName } from '../../utils/validation';
import QrAppearanceCard from './QrAppearanceCard';
import ThemeCard from './ThemeCard';

/**
 * Shared settings screen.
 * Students can edit their name/course/section + QR colors.
 * Teachers & admins have read-only identity (their name must match the Admin's registry).
 */
export default function SettingsPage() {
  const { profile, updateProfile, signOut } = useAuth();
  const showToast = useToast();

  const [last, setLast] = useState(profile?.last_name ?? '');
  const [first, setFirst] = useState(profile?.first_name ?? '');
  const [mi, setMi] = useState(profile?.middle_initial ?? '');
  const [course, setCourse] = useState(profile?.department_or_course ?? '');
  const [year, setYear] = useState(profile?.year_level ?? 1);
  const [section, setSection] = useState(profile?.section ?? '1-1');
  const [qrBg, setQrBg] = useState(profile?.qr_bg_color ?? '#FFFFFF');
  const [qrFg, setQrFg] = useState(profile?.qr_fg_color ?? '#0F172A');

  if (!profile) return null;
  const isStudent = profile.role === 'student';

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const updates: Partial<Profile> = {
      last_name: last.trim(),
      first_name: first.trim(),
      middle_initial: mi.trim().toUpperCase() || null,
      full_name: buildFullName(first, mi, last),
      department_or_course: course,
      year_level: year,
      section,
      qr_bg_color: qrBg,
      qr_fg_color: qrFg,
    };
    const err = await updateProfile(updates);
    showToast(err ?? 'Settings saved');
  }

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-5">
      <PageHeader title="Settings" subtitle="Account, appearance and preferences" />

      <div className={`${cardCls} p-5 space-y-3`}>
        <div className="font-bold text-sm">Account Details</div>

        {isStudent ? (
          <>
            <div>
              <label className={labelCls}>Last Name</label>
              <input required className={inputCls} value={last} onChange={(e) => setLast(e.target.value)} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className={labelCls}>First Name</label>
                <input required className={inputCls} value={first} onChange={(e) => setFirst(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>M.I.</label>
                <input maxLength={2} className={inputCls} value={mi} onChange={(e) => setMi(e.target.value)} />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className={labelCls}>Full Name</label>
            <input disabled className={`${inputCls} opacity-60`} value={profile.full_name} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>{isStudent ? 'Student Number' : 'Faculty ID'}</label>
            <input disabled className={`${inputCls} opacity-60 font-mono`} value={profile.school_id} />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input disabled className={`${inputCls} opacity-60`} value={profile.email} />
          </div>
        </div>

        {isStudent && (
          <>
            <div>
              <label className={labelCls}>Course</label>
              <select className={inputCls} value={course} onChange={(e) => setCourse(e.target.value)}>
                {!COURSES.includes(course) && <option>{course}</option>}
                {COURSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Year</label>
                <select
                  className={inputCls}
                  value={year}
                  onChange={(e) => {
                    const yr = Number(e.target.value);
                    setYear(yr);
                    setSection(firstSectionOfYear(yr));
                  }}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Section</label>
                <select className={inputCls} value={section} onChange={(e) => setSection(e.target.value)}>
                  {getSectionsForYear(year).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        {!isStudent && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Name and ID are managed by the Administrator and cannot be edited here.
          </p>
        )}
      </div>

      <ThemeCard />

      {isStudent && (
        <QrAppearanceCard value={profile.school_id} bg={qrBg} fg={qrFg} onBgChange={setQrBg} onFgChange={setQrFg} />
      )}

      <div className="flex items-center justify-between pt-2">
        {isStudent ? (
          <button type="submit" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
            <Save className="w-4 h-4" /> Save Settings
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={signOut} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </form>
  );
}
