import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera } from 'lucide-react';
import { cardCls, inputCls, labelCls } from '../../components/ui/inputStyles';
import { useData } from '../../context/DataContext';
import { useQrScanner } from '../../hooks/useQrScanner';
import { evaluateScanStatus, getElapsedMinutes, getTodaySlot } from '../../utils/attendance';
import { toLocalISODate } from '../../utils/date';
import { STUDENT_NUMBER_ERROR, cleanStudentNumber, isValidStudentNumber } from '../../utils/validation';
import ScanPopup, { type ScanPopupData } from './ScanPopup';

const POPUP_MS = 3000;

export default function QrScanner() {
  const { schedules, rosterMap, saveRecord } = useData();
  const [scheduleId, setScheduleId] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [manual, setManual] = useState('');
  const [popup, setPopup] = useState<ScanPopupData | null>(null);
  const popupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 'live' = real clock. Others simulate minutes after class start (for testing outside class hours).
  const [simElapsed, setSimElapsed] = useState<'live' | '5' | '22' | '35'>('live');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  // clear the popup timer if the page is left
  useEffect(
    () => () => {
      if (popupTimer.current) clearTimeout(popupTimer.current);
    },
    []
  );

  /** Show the popup on top of the scanner for 3 seconds (a new scan replaces the current one). */
  function showPopup(data: ScanPopupData) {
    if (popupTimer.current) clearTimeout(popupTimer.current);
    setPopup(data);
    popupTimer.current = setTimeout(() => setPopup(null), POPUP_MS);
  }

  function dismissPopup() {
    if (popupTimer.current) clearTimeout(popupTimer.current);
    setPopup(null);
  }

  const schedule = schedules.find((s) => s.id === scheduleId) ?? schedules[0];
  const todaySlot = schedule ? getTodaySlot(schedule.slots, now) : undefined;
  const elapsed: number | null =
    simElapsed !== 'live' ? Number(simElapsed) : todaySlot ? getElapsedMinutes(todaySlot.start, now) : null;
  const rule = elapsed === null ? null : evaluateScanStatus(elapsed);
  const locked = rule?.locked ?? false;
  const noClass = elapsed === null;

  async function recordScan(raw: string) {
    const code = raw.trim();
    if (!code || !schedule) return;
    if (noClass || !rule || elapsed === null) {
      return showPopup({ kind: 'error', title: 'No class today', detail: 'No class is scheduled today for this schedule.' });
    }

    if (!isValidStudentNumber(code)) {
      return showPopup({ kind: 'error', title: 'Invalid QR code', detail: STUDENT_NUMBER_ERROR });
    }

    const student = (rosterMap[schedule.id] ?? []).find((s) => s.student_number === code);
    if (!student) {
      return showPopup({ kind: 'error', title: 'Not on roster', studentNumber: code, detail: 'This student is not on the selected class roster.' });
    }
    const studentName = `${student.last_name}, ${student.first_name}`;

    const date = toLocalISODate();
    const err = await saveRecord(schedule.id, code, date, rule.status);
    if (err) return showPopup({ kind: 'error', title: 'Could not save', detail: err });

    if (locked) {
      showPopup({
        kind: 'error',
        title: 'Scanning closed',
        name: studentName,
        studentNumber: code,
        detail: `${elapsed} mins after start — marked Absent (A).`,
      });
    } else {
      showPopup({
        kind: rule.status === 'P' ? 'success' : 'late',
        title: rule.status === 'P' ? 'Attendance recorded!' : 'Recorded as Late',
        name: studentName,
        studentNumber: code,
        detail: `${rule.status === 'P' ? 'Present (P)' : 'Late (L)'} • ${date}`,
      });
    }
  }

  const { videoRef, error: cameraError } = useQrScanner(cameraOn, recordScan);

  function handleManual(e: FormEvent) {
    e.preventDefault();
    recordScan(manual);
    setManual('');
  }

  const tone =
    elapsed === null
      ? 'bg-slate-500/10 border-slate-500/30 text-slate-600 dark:text-slate-300'
      : elapsed <= 15
      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
      : elapsed <= 30
      ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300';

  const ruleLabel =
    elapsed === null
      ? 'No class today for this schedule.'
      : elapsed <= 15
      ? 'Within 15-min grace period → Marked PRESENT (P)'
      : elapsed <= 30
      ? '16–30 mins elapsed → Marked LATE (L)'
      : 'Over 30 mins elapsed → ABSENT (A) — scanning closed';

  return (
    <div className={`${cardCls} max-w-2xl mx-auto p-6 space-y-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">QR Attendance Scanner</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">0–15m: Present (P) • 16–30m: Late (L) • &gt;30m: Absent (A / Locked)</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${tone}`}>
          {elapsed === null ? 'No class today' : `${elapsed} mins elapsed`}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Active Class Schedule</label>
          <select className={inputCls} value={schedule?.id ?? ''} onChange={(e) => { setScheduleId(e.target.value); dismissPopup(); }}>
            {schedules.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.section}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Elapsed time (testing)</label>
          <select className={inputCls} value={simElapsed} onChange={(e) => setSimElapsed(e.target.value as typeof simElapsed)}>
            <option value="live">Live (real clock)</option>
            <option value="5">Simulate: 5 mins (Present)</option>
            <option value="22">Simulate: 22 mins (Late)</option>
            <option value="35">Simulate: 35 mins (Absent / Locked)</option>
          </select>
        </div>
      </div>

      <div className={`p-3 rounded-xl text-xs font-semibold border ${tone}`}>{ruleLabel}</div>

      <div className="aspect-square max-h-72 w-full mx-auto bg-[#0F172A] rounded-2xl relative flex items-center justify-center overflow-hidden border-4 border-[#0F172A]">
        {cameraOn && <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />}
        <div className={`w-48 h-48 border-2 ${locked ? 'border-rose-500' : 'border-[#3B82F6]'} rounded-2xl relative flex items-center justify-center p-4 text-center z-10`}>
          {!locked && cameraOn && <div className="scanner-beam absolute left-2 right-2 h-0.5 bg-[#3B82F6] shadow-[0_0_10px_#3B82F6]" />}
          {!cameraOn && (
            <span className={`text-xs font-semibold ${locked ? 'text-rose-300' : 'text-blue-200'}`}>
              {locked ? 'Scanner locked (>30 mins)' : 'Camera standby'}
            </span>
          )}
        </div>
        {popup && <ScanPopup popup={popup} />}
      </div>

      <button
        type="button"
        onClick={() => setCameraOn((p) => !p)}
        disabled={locked}
        className="w-full py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        <Camera className="w-4 h-4" /> {cameraOn ? 'Stop Camera' : 'Start Camera'}
      </button>
      {cameraError && <div className="text-xs font-semibold text-rose-600">{cameraError}</div>}

      <form onSubmit={handleManual} className="flex gap-2">
        <input
          className={`${inputCls} font-mono`}
          disabled={locked}
          inputMode="numeric"
          maxLength={9}
          placeholder={locked ? 'Scanning closed for this session' : 'Manual entry: 9-digit Student Number'}
          value={manual}
          onChange={(e) => setManual(cleanStudentNumber(e.target.value))}
        />
        <button type="submit" disabled={locked} className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:bg-slate-400 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap">
          Record Scan
        </button>
      </form>

    </div>
  );
}
