import { CheckCircle2, Clock, XCircle } from 'lucide-react';

export interface ScanPopupData {
  kind: 'success' | 'late' | 'error';
  title: string;
  name?: string;
  studentNumber?: string;
  detail?: string;
}

const STYLES = {
  success: { bg: 'bg-emerald-600', bar: 'bg-emerald-200', Icon: CheckCircle2 },
  late: { bg: 'bg-amber-500', bar: 'bg-amber-100', Icon: Clock },
  error: { bg: 'bg-rose-600', bar: 'bg-rose-200', Icon: XCircle },
} as const;

/** Full-cover overlay shown on top of the scanner view for ~3 seconds after each scan. */
export default function ScanPopup({ popup }: { popup: ScanPopupData }) {
  const { bg, bar, Icon } = STYLES[popup.kind];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`scan-pop absolute inset-0 z-30 ${bg} text-white flex flex-col items-center justify-center text-center px-5 gap-1.5`}
    >
      <Icon className="w-14 h-14" strokeWidth={2.2} />
      <div className="text-lg font-extrabold leading-tight">{popup.title}</div>
      {popup.name && <div className="text-base font-bold leading-tight">{popup.name}</div>}
      {popup.studentNumber && <div className="font-mono text-xs opacity-90">{popup.studentNumber}</div>}
      {popup.detail && <div className="text-xs font-medium opacity-95 max-w-[15rem]">{popup.detail}</div>}
      {/* 3-second countdown bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/20">
        <div key={`${popup.title}-${popup.studentNumber}-${popup.detail}`} className={`scan-pop-bar h-full ${bar}`} />
      </div>
    </div>
  );
}
