import { QRCodeSVG } from 'qrcode.react';
import { QR_BG_PRESETS, QR_FG_PRESETS } from '../../constants';
import { cardCls } from '../../components/ui/inputStyles';

interface QrAppearanceCardProps {
  value: string;
  bg: string;
  fg: string;
  onBgChange: (hex: string) => void;
  onFgChange: (hex: string) => void;
}

export default function QrAppearanceCard({ value, bg, fg, onBgChange, onFgChange }: QrAppearanceCardProps) {
  const swatchBtn = (active: boolean) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
      active
        ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-500/10 text-[#2563EB]'
        : 'border-slate-200 dark:border-slate-700'
    }`;

  return (
    <div className={`${cardCls} p-5 space-y-4`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-bold text-base">Customized QR Appearance</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Choose QR background and pattern colors</div>
        </div>
        <div style={{ backgroundColor: bg }} className="p-2 rounded-xl border border-slate-200 shrink-0">
          <QRCodeSVG value={value} size={56} bgColor={bg} fgColor={fg} />
        </div>
      </div>

      <div>
        <div className="text-xs font-semibold mb-2">QR Background Color</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {QR_BG_PRESETS.map((p) => (
            <button key={p.name} type="button" onClick={() => onBgChange(p.value)} className={swatchBtn(bg === p.value)}>
              <span style={{ backgroundColor: p.value }} className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
              <span className="truncate">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs font-semibold mb-2">QR Pattern Color</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {QR_FG_PRESETS.map((p) => (
            <button key={p.name} type="button" onClick={() => onFgChange(p.value)} className={swatchBtn(fg === p.value)}>
              <span style={{ backgroundColor: p.value }} className="w-4 h-4 rounded-full shrink-0" />
              <span className="truncate">{p.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
