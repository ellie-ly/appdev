import { useRef } from 'react';
import { Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';

export default function MyQr() {
  const { profile } = useAuth();
  const qrRef = useRef<HTMLDivElement | null>(null);
  if (!profile) return null;

  const bg = profile.qr_bg_color || '#FFFFFF';
  const fg = profile.qr_fg_color || '#0F172A';

  function downloadPng() {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg || !profile) return;
    const svgStr = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 400, 400);
      ctx.drawImage(img, 30, 30, 340, 340);
      const a = document.createElement('a');
      a.download = `${profile.school_id}-QR.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStr)));
  }

  return (
    <div className="max-w-md mx-auto space-y-5">
      <div className="bg-[#0F172A] text-white rounded-3xl p-7 text-center shadow-xl border border-slate-800">
        <div className="text-[11px] uppercase tracking-widest text-blue-300 font-semibold">Official Student Attendance QR Pass</div>
        <h2 className="text-xl font-bold mt-1.5">{profile.full_name}</h2>
        <div className="text-xs font-mono text-slate-300 mt-1">
          {profile.school_id} • {profile.department_or_course} {profile.section}
        </div>

        <div ref={qrRef} style={{ backgroundColor: bg }} className="p-4 rounded-2xl inline-block my-6 shadow-inner">
          <QRCodeSVG value={profile.school_id} size={220} bgColor={bg} fgColor={fg} level="H" />
        </div>

        <div className="text-xs text-slate-300">Present this QR code to your instructor's scanner upon arrival</div>
        <div className="text-[11px] text-slate-400 mt-1">Your QR is generated from your unique student number.</div>
      </div>

      <button type="button" onClick={downloadPng} className="w-full py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer">
        <Download className="w-4 h-4" /> Download QR (PNG)
      </button>
    </div>
  );
}
