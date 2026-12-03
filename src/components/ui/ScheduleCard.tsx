import type { ReactNode } from 'react';
import type { ScheduleItem } from '../../types';
import { formatTime12h } from '../../utils/date';
import { cardCls } from './inputStyles';

interface ScheduleCardProps {
  schedule: ScheduleItem;
  onClick?: () => void;
  footer?: ReactNode;
}

/** Card used on schedule lists. Clickable when onClick is given. */
export default function ScheduleCard({ schedule: s, onClick, footer }: ScheduleCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="px-2.5 py-0.5 rounded bg-[#0F172A] text-white text-xs font-bold">{s.code}</span>
        <span className="text-xs font-bold text-[#2563EB]">
          {s.section} • {s.room}
        </span>
      </div>
      <div className="font-bold text-base text-[#0F172A] dark:text-white mt-2.5">{s.title}</div>
      <div className="mt-2.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
        {s.slots.map((sl, i) => (
          <div key={i}>
            • <b>{sl.day}</b>: {formatTime12h(sl.start)} – {formatTime12h(sl.end)}
          </div>
        ))}
      </div>
      {footer && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs font-semibold text-[#2563EB]">
          {footer}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${cardCls} text-left p-5 border-2 hover:border-[#2563EB] transition cursor-pointer`}
      >
        {body}
      </button>
    );
  }
  return <div className={`${cardCls} p-5`}>{body}</div>;
}
