import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import { cardCls, inputCls } from '../../components/ui/inputStyles';
import { COURSES } from '../../constants';
import { useToast } from '../../context/ToastContext';
import type { FacultyRecord, NewFacultyInput } from '../../types';

interface FacultyRegistryProps {
  faculty: FacultyRecord[];
  addFaculty: (input: NewFacultyInput) => Promise<string | null>;
  removeFaculty: (rec: FacultyRecord) => Promise<string | null>;
}

export default function FacultyRegistry({ faculty, addFaculty, removeFaculty }: FacultyRegistryProps) {
  const showToast = useToast();
  const [facultyId, setFacultyId] = useState('');
  const [last, setLast] = useState('');
  const [first, setFirst] = useState('');
  const [mi, setMi] = useState('');
  const [dept, setDept] = useState(COURSES[0]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const err = await addFaculty({ faculty_id: facultyId, last_name: last, first_name: first, middle_initial: mi, department: dept });
    if (err) return showToast(err);
    setFacultyId('');
    setLast('');
    setFirst('');
    setMi('');
    showToast('Faculty added to the registry');
  }

  async function handleRemove(rec: FacultyRecord) {
    if (!window.confirm(`Remove ${rec.first_name} ${rec.last_name} (${rec.faculty_id}) from the registry?`)) return;
    const err = await removeFaculty(rec);
    showToast(err ?? 'Removed');
  }

  const cell = 'border border-slate-300 dark:border-slate-700';
  const field = `${inputCls} !text-xs`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Faculty Registry"
        subtitle="A teacher can only sign up if their Faculty ID and name match a record here"
      />

      <div className={`${cardCls} overflow-hidden`}>
        <form onSubmit={handleAdd} className="p-4 bg-[#F8FAFC] dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-6 gap-2">
          <input required placeholder="Faculty ID" className={`${field} font-mono`} value={facultyId} onChange={(e) => setFacultyId(e.target.value)} />
          <input required placeholder="Last Name" className={field} value={last} onChange={(e) => setLast(e.target.value)} />
          <input required placeholder="First Name" className={field} value={first} onChange={(e) => setFirst(e.target.value)} />
          <input maxLength={2} placeholder="M.I." className={field} value={mi} onChange={(e) => setMi(e.target.value)} />
          <select className={field} value={dept} onChange={(e) => setDept(e.target.value)}>
            {COURSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
            + Add Teacher
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800">
                <th className={`${cell} p-2.5 w-12 text-center`}>#</th>
                <th className={`${cell} p-2.5 text-left`}>Faculty ID</th>
                <th className={`${cell} p-2.5 text-left`}>Name</th>
                <th className={`${cell} p-2.5 text-left`}>Department</th>
                <th className={`${cell} p-2.5 text-center`}>Status</th>
                <th className={`${cell} p-2.5 text-center w-20`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {faculty.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No teachers registered yet. Add one above.
                  </td>
                </tr>
              )}
              {faculty.map((f, i) => (
                <tr key={f.id} className="odd:bg-white even:bg-[#F8FAFC] dark:odd:bg-[#1E293B] dark:even:bg-slate-800/60">
                  <td className={`${cell} p-2.5 text-center text-slate-500`}>{i + 1}</td>
                  <td className={`${cell} p-2.5 font-mono font-semibold`}>{f.faculty_id}</td>
                  <td className={`${cell} p-2.5`}>
                    <b>{f.last_name}</b>, {f.first_name} {f.middle_initial ? `${f.middle_initial}.` : ''}
                  </td>
                  <td className={`${cell} p-2.5`}>{f.department || '—'}</td>
                  <td className={`${cell} p-2.5 text-center`}>
                    {f.claimed_by ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 text-[11px] font-bold">Account created</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 text-[11px] font-bold">Waiting</span>
                    )}
                  </td>
                  <td className={`${cell} p-2.5 text-center`}>
                    <button
                      type="button"
                      disabled={!!f.claimed_by}
                      onClick={() => handleRemove(f)}
                      title={f.claimed_by ? 'Already has an account' : 'Remove'}
                      className="text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
