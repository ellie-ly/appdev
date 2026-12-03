import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { inputCls, labelCls } from './inputStyles';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  minLength?: number;
}

/** Password input with a show / hide eye button. */
export default function PasswordField({ label, value, onChange, autoComplete, minLength }: PasswordFieldProps) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <input
          required
          type={show ? 'text' : 'password'}
          minLength={minLength}
          autoComplete={autoComplete}
          className={`${inputCls} pr-10`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-[#2563EB] cursor-pointer"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
