import { useState, type FormEvent } from 'react';
import Modal from '../../components/ui/Modal';
import { inputCls, labelCls } from '../../components/ui/inputStyles';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { RosterStudent } from '../../types';
import { STUDENT_NUMBER_ERROR, cleanStudentNumber, isValidStudentNumber } from '../../utils/validation';

interface EditStudentModalProps {
  student: RosterStudent;
  onClose: () => void;
}

export default function EditStudentModal({ student, onClose }: EditStudentModalProps) {
  const { updateStudent } = useData();
  const showToast = useToast();
  const [draft, setDraft] = useState<RosterStudent>(student);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidStudentNumber(draft.student_number)) return setError(STUDENT_NUMBER_ERROR);
    const err = await updateStudent(draft);
    if (err) return setError(err);
    showToast('Student updated');
    onClose();
  }

  return (
    <Modal title="Edit Student Details" onClose={onClose} maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="p-5 space-y-3">
        <div>
          <label className={labelCls}>Student Number (9 digits)</label>
          <input required inputMode="numeric" maxLength={9} className={`${inputCls} font-mono`} value={draft.student_number} onChange={(e) => setDraft({ ...draft, student_number: cleanStudentNumber(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Last Name</label>
          <input required className={inputCls} value={draft.last_name} onChange={(e) => setDraft({ ...draft, last_name: e.target.value })} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className={labelCls}>First Name</label>
            <input required className={inputCls} value={draft.first_name} onChange={(e) => setDraft({ ...draft, first_name: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>M.I.</label>
            <input maxLength={2} className={inputCls} value={draft.middle_initial ?? ''} onChange={(e) => setDraft({ ...draft, middle_initial: e.target.value })} />
          </div>
        </div>
        {error && <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer">
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}
