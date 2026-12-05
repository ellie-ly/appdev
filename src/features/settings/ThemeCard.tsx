import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cardCls } from '../../components/ui/inputStyles';

export default function ThemeCard() {
  const { darkMode, toggleDarkMode } = useTheme();
  return (
    <div className={`${cardCls} p-5 flex items-center justify-between`}>
      <div>
        <div className="font-bold text-sm">Dark Mode</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark theme</div>
      </div>
      <button
        type="button"
        onClick={toggleDarkMode}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        {darkMode ? 'Light Mode' : 'Dark Mode'}
      </button>
    </div>
  );
}
