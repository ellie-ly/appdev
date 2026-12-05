import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

const ToastContext = createContext<((msg: string) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('');

  const showToast = useCallback((text: string) => {
    setMsg(text);
    setTimeout(() => setMsg((cur) => (cur === text ? '' : cur)), 2800);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {msg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-semibold shadow-lg border border-slate-700">
          {msg}
        </div>
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
