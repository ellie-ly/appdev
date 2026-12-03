import { useState, type FormEvent } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { STUDENT_NUMBER_ERROR, cleanStudentNumber, isValidStudentNumber } from '../../utils/validation';

const field =
  'px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs';

export default function AddStudentForm({ scheduleId }: { scheduleId: string }) {
  const { addStudent } = useData();
  const showToast = useToast();
  const [num, setNum] = useState('');
  const [last, setLast] = useState('');
  const [first, setFirst] = useState('');
  const [mi, setMi] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidStudentNumber(num)) return showToast(STUDENT_NUMBER_ERROR);
    const err = await addStudent(scheduleId, {
      student_number: num,
      last_name: last,
      first_name: first,
      middle_initial: mi,
    });
    if (err) return showToast(err);
    setNum('');
    setLast('');
    setFirst('');
    setMi('');
    showToast('Student added');
  }

  return (
    <form onSubmit={handleSubmit} className="p-3.5 bg-[#F8FAFC] dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-5 gap-2">
      <input required inputMode="numeric" maxLength={9} placeholder="Student No. (9 digits)" className={`${field} font-mono`} value={num} onChange={(e) => setNum(cleanStudentNumber(e.target.value))} />
      <input required placeholder="Last Name" className={field} value={last} onChange={(e) => setLast(e.target.value)} />
      <input required placeholder="First Name" className={field} value={first} onChange={(e) => setFirst(e.target.value)} />
      <input maxLength={2} placeholder="M.I." className={field} value={mi} onChange={(e) => setMi(e.target.value)} />
      <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
        + Add Student
      </button>
    </form>
  );
}
