import { useState, type ReactNode } from 'react';
import { Menu } from 'lucide-react';
import type { PortalTab } from '../../types';
import Sidebar from './Sidebar';
import type { NavItem } from './navItems';

interface PortalLayoutProps {
  items: NavItem[];
  active: PortalTab;
  onChange: (tab: PortalTab) => void;
  children: ReactNode;
}

const isDesktop = () => window.matchMedia('(min-width: 768px)').matches;

export default function PortalLayout({ items, active, onChange, children }: PortalLayoutProps) {
  // Open by default on desktop, hidden by default on phones.
  const [open, setOpen] = useState(isDesktop);

  function handleChange(tab: PortalTab) {
    onChange(tab);
    if (!isDesktop()) setOpen(false); // auto-hide after choosing a page on phones
  }

  const activeLabel = items.find((i) => i.id === active)?.label ?? '';

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-slate-100">
      <Sidebar items={items} active={active} open={open} onClose={() => setOpen(false)} onChange={handleChange} />

      <div className={`min-h-screen flex flex-col transition-[padding] duration-200 ${open ? 'md:pl-64' : ''}`}>
        <header className="sticky top-0 z-20 bg-[#0F172A] text-white flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Hide menu' : 'Show menu'}
            className="p-2 rounded-xl hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="font-bold text-sm">AttendQR</div>
          <div className="text-xs text-slate-300 truncate">/ {activeLabel}</div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full space-y-6">{children}</main>
      </div>
    </div>
  );
}
