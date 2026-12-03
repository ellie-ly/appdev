import { useState, type FormEvent } from 'react';
import Modal from '../../components/ui/Modal';
import { inputCls } from '../../components/ui/inputStyles';
import { DAYS_ORDER } from '../../constants';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import type { TimeSlot } from '../../types';

interface AddScheduleModalProps {
  onClose: () => void;
  defaultSection?: string;
}

const NEW_SLOT: TimeSlot = { day: 'Monday', start: '09:00', end: '10:30' };

/** Shared by teacher and student portals. */
export default function AddScheduleModal({ onClose, defaultSection = '' }: AddScheduleModalProps) {
  const { createSchedule } = useData();
  const showToast = useToast();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [section, setSection] = useState(defaultSection);
  const [room, setRoom] = useState('');
  const [slots, setSlots] = useState<TimeSlot[]>([{ ...NEW_SLOT }]);
  const [error, setError] = useState<string | null>(null);

  const patchSlot = (i: number, patch: Partial<TimeSlot>) =>
    setSlots((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const err = await createSchedule({
      code: code.trim(),
      title: title.trim(),
      section: section.trim(),
      room: room.trim(),
      slots,
    });
    if (err) return setError(err);
    showToast('Schedule saved');
    onClose();
  }

  return (
    <Modal title="Create Schedule" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <input required placeholder="Subject Code (e.g. IT 204)" className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} />
          <input required placeholder="Section (e.g. BSIT 2-A)" className={inputCls} value={section} onChange={(e) => setSection(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input required placeholder="Subject Title" className={`${inputCls} sm:col-span-2`} value={title} onChange={(e) => setTitle(e.target.value)} />
          <input required placeholder="Room" className={inputCls} value={room} onChange={(e) => setRoom(e.target.value)} />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Meeting Days & Times</span>
            <button
              type="button"
              onClick={() => setSlots((p) => [...p, { ...NEW_SLOT, day: 'Wednesday' }])}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              + Add Another Day
            </button>
          </div>

          {slots.map((sl, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <select className={inputCls} value={sl.day} onChange={(e) => patchSlot(i, { day: e.target.value as TimeSlot['day'] })}>
                {DAYS_ORDER.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              <input type="time" className={inputCls} value={sl.start} onChange={(e) => patchSlot(i, { start: e.target.value })} />
              <input type="time" className={inputCls} value={sl.end} onChange={(e) => patchSlot(i, { end: e.target.value })} />
              {slots.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSlots((p) => p.filter((_, idx) => idx !== i))}
                  className="px-2 text-rose-600 text-xs font-semibold cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {error && <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}

        <div className="flex justify-end gap-2 pt-3">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
            Save Schedule
          </button>
        </div>
      </form>
    </Modal>
  );
}
