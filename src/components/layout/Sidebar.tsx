import { LogOut, X } from 'lucide-react';
import type { PortalTab } from '../../types';
import { useAuth } from '../../context/AuthContext';
import type { NavItem } from './navItems';

interface SidebarProps {
  items: NavItem[];
  active: PortalTab;
  open: boolean;
  onClose: () => void;
  onChange: (tab: PortalTab) => void;
}

/** Slide-in drawer menu. Hidden/shown with the hamburger button in the top bar. */
export default function Sidebar({ items, active, open, onClose, onChange }: SidebarProps) {
  const { profile, signOut } = useAuth();
  if (!profile) return null;
  const roleLabel =
    profile.role === 'teacher'
      ? 'Teacher Portal'
      : profile.role === 'admin'
      ? 'Administrator'
      : `${profile.department_or_course} • ${profile.section}`;

  return (
    <>
      {/* Dark backdrop on phones — tap to close */}
      {open && <div onClick={onClose} className="md:hidden fixed inset-0 bg-slate-950/60 z-30" aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0F172A] text-white flex flex-col justify-between transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold text-lg">AttendQR</div>
              <div className="text-xs text-slate-300 mt-0.5 truncate">{profile.full_name}</div>
              <div className="text-[11px] text-blue-300 font-medium mt-0.5">
                {roleLabel}
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Hide menu" className="p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 flex flex-col gap-1">
            {items.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onChange(id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-left transition cursor-pointer ${
                  active === id ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={signOut}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
