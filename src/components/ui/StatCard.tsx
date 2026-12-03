import { cardCls } from './inputStyles';

interface StatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  valueClass?: string;
  hintClass?: string;
}

export default function StatCard({
  label,
  value,
  hint,
  valueClass = 'text-[#0F172A] dark:text-white',
  hintClass = 'text-slate-500 dark:text-slate-400',
}: StatCardProps) {
  return (
    <div className={`${cardCls} p-5`}>
      <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{label}</div>
      <div className={`text-3xl font-bold mt-2 ${valueClass}`}>{value}</div>
      {hint && <div className={`text-xs font-medium mt-1 ${hintClass}`}>{hint}</div>}
    </div>
  );
}
