import { useState, type FormEvent } from 'react';
import { QrCode } from 'lucide-react';
import PasswordField from '../../components/ui/PasswordField';
import { inputCls, labelCls } from '../../components/ui/inputStyles';
import { MIN_PASSWORD_LENGTH } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { EMAIL_ERROR, STUDENT_NUMBER_ERROR, isCvsuEmail, isValidStudentNumber } from '../../utils/validation';
import SignupFields, { type SignupValues } from './SignupFields';

type SignupRole = 'student' | 'teacher';

const EMPTY_SIGNUP: SignupValues = {
  lastName: '',
  firstName: '',
  middleInitial: '',
  schoolId: '',
  course: 'BSIT',
  year: 1,
  section: '1-1',
};

export default function AuthPage() {
  const { signIn, signUp, notice, clearNotice } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<SignupRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [signup, setSignup] = useState<SignupValues>(EMPTY_SIGNUP);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignup = mode === 'signup';

  function switchMode(next: 'login' | 'signup') {
    setMode(next);
    setError(null);
    clearNotice();
    setPassword('');
    setConfirm('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    clearNotice();

    if (!isSignup) {
      setBusy(true);
      const err = await signIn(email, password);
      setBusy(false);
      if (err) setError(err);
      return;
    }

    // ---- sign-up validation ----
    if (!isCvsuEmail(email)) return setError(EMAIL_ERROR);
    if (role === 'student' && !isValidStudentNumber(signup.schoolId)) return setError(STUDENT_NUMBER_ERROR);
    if (password.length < MIN_PASSWORD_LENGTH) return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password !== confirm) return setError('Passwords do not match.');

    setBusy(true);
    const err = await signUp({ role, email, password, ...signup });
    setBusy(false);
    if (err) return setError(err);

    // success → back to the login form (they must log in first)
    setMode('login');
    setPassword('');
    setConfirm('');
    setSignup(EMPTY_SIGNUP);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC] dark:bg-[#0F172A]">
      <div className="w-full max-w-md bg-white dark:bg-[#1E293B] rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="bg-[#0F172A] text-white p-7 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#2563EB] flex items-center justify-center mx-auto mb-3 shadow-md">
            <QrCode className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">AttendQR</h1>
          <p className="text-xs text-slate-300 mt-1">
            {isSignup ? 'Create your Teacher or Student account' : 'Sign in to your Attendance Portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
          {notice && (
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              ✓ {notice}
            </div>
          )}

          {isSignup && (
            <div>
              <label className={labelCls}>Select Role</label>
              <div className="grid grid-cols-2 gap-2">
                {(['teacher', 'student'] as SignupRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2.5 rounded-xl text-xs font-bold capitalize border transition cursor-pointer ${
                      role === r
                        ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-[#2563EB] dark:border-[#2563EB]'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {role === 'teacher' && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  Your Faculty ID and name must match the record created by the Admin.
                </p>
              )}
            </div>
          )}

          {isSignup && <SignupFields role={role} values={signup} onChange={setSignup} />}

          <div>
            <label className={labelCls}>{isSignup ? 'CvSU Email' : 'Email'}</label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder={isSignup ? 'name@cvsu.edu.ph' : ''}
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            minLength={isSignup ? MIN_PASSWORD_LENGTH : undefined}
          />
          {isSignup && (
            <PasswordField label="Confirm Password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          )}

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
          >
            {busy ? 'Please wait…' : isSignup ? 'Sign Up' : 'Login'}
          </button>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400">
            {isSignup ? 'Already registered?' : 'Need an account?'}{' '}
            <button type="button" onClick={() => switchMode(isSignup ? 'login' : 'signup')} className="text-[#2563EB] font-semibold underline cursor-pointer">
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
