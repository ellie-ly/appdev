import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}

export default function Modal({ title, onClose, children, maxWidth = 'max-w-lg' }: ModalProps) {
  return (
    <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
      <div
        className={`bg-white dark:bg-[#1E293B] rounded-2xl w-full ${maxWidth} overflow-hidden border border-slate-200 dark:border-slate-700 shadow-xl`}
      >
        <div className="bg-[#0F172A] text-white p-4 flex items-center justify-between">
          <span className="font-bold text-sm">{title}</span>
          <button type="button" onClick={onClose} className="cursor-pointer" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
