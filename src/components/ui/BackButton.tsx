import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onClick, label = 'Back to Schedules' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
    >
      <ArrowLeft className="w-4 h-4" /> {label}
    </button>
  );
}
