import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

/**
 * Opens the rear camera and decodes QR codes from the video feed.
 * Attach `videoRef` to a <video autoPlay playsInline muted />.
 */
export function useQrScanner(active: boolean, onDetect: (text: string) => void) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onDetectRef = useRef(onDetect);
  const [permError, setPermError] = useState<string | null>(null);
  const unsupported = typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia;

  useEffect(() => {
    onDetectRef.current = onDetect;
  });

  useEffect(() => {
    if (!active) return;
    if (!navigator.mediaDevices?.getUserMedia) return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    let raf = 0;
    let lastCode = '';
    let lastAt = 0;
    let lastTick = 0;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const video = videoRef.current;
      if (!video || !ctx || video.readyState < 2 || t - lastTick < 150) return;
      lastTick = t;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const found = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });

      if (found?.data) {
        const now = Date.now();
        // ignore the same code re-detected within 3 seconds
        if (found.data !== lastCode || now - lastAt > 3000) {
          lastCode = found.data;
          lastAt = now;
          onDetectRef.current(found.data);
        }
      }
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((tr) => tr.stop());
          return;
        }
        stream = s;
        setPermError(null);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        raf = requestAnimationFrame(tick);
      })
      .catch(() => setPermError('Unable to access the camera. Allow permission or use manual entry below.'));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [active]);

  const error = active && unsupported ? 'Camera is not available in this browser (HTTPS is required).' : permError;
  return { videoRef, error };
}
