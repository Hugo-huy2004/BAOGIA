import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
/** Smoke that curls in from whoever speaks and settles around the words. Children are the words. */
export default function Smoke({ tone = "#ffcb6b", from = -1, still, className = "", onClose, closeLabel, labelledBy, children }) {
  const canvas = useRef(null), box = useRef(null);
  useEffect(() => { box.current.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (still) return undefined;
    const el = canvas.current, g = el.getContext("2d"), puff = document.createElement("canvas"), W = el.clientWidth, H = el.clientHeight, k = 0.5; // half size: smoke has no edges to lose
    puff.width = puff.height = 128; const p = puff.getContext("2d"), wash = p.createRadialGradient(64, 64, 4, 64, 64, 64); wash.addColorStop(0, "rgba(150,164,226,.4)"); wash.addColorStop(0.5, "rgba(96,110,184,.18)"); wash.addColorStop(1, "rgba(80,95,170,0)"); p.fillStyle = wash; p.fillRect(0, 0, 128, 128); p.globalCompositeOperation = "source-atop"; p.globalAlpha = 0.28; p.fillStyle = tone; p.fillRect(0, 0, 128, 128);
    el.width = W * k; el.height = H * k; g.scale(k, k);
    const puffs = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * TAU, wave = 0.82 + 0.14 * Math.sin(i * 2.4); return { x: W / 2 + Math.cos(a) * (W / 2 - 50) * wave, y: H / 2 + Math.sin(a) * (H / 2 - 46) * wave, a, size: 90 + (i * 37) % 90, late: (i * 0.618) % 1, turn: i % 2 ? 1 : -1 }; });
    const sx = W / 2 + from * W * 0.62, sy = H * 0.62; let raf = 0, start = 0;
    const draw = (now) => { start ||= now; const t = (now - start) / 1000; g.clearRect(0, 0, W, H); for (const q of puffs) { const e = Math.min(1, Math.max(0, (t - q.late * 0.5) / 1.1)), s = 1 - (1 - e) ** 3, curl = (1 - s) * 150, a = q.a + s * 4 * q.turn; const x = sx + (q.x - sx) * s + Math.cos(a) * curl + Math.sin(t * 0.5 + q.a * 3) * 9, y = sy + (q.y - sy) * s + Math.sin(a) * curl + Math.cos(t * 0.4 + q.a * 2) * 8, size = q.size * (0.35 + s * 0.65); g.globalAlpha = Math.min(1, e * 3) * (0.5 + 0.16 * Math.sin(t * 0.8 + q.a * 5)); g.save(); g.translate(x, y); g.rotate(t * 0.12 * q.turn + q.a); g.scale(1.25, 0.85); g.drawImage(puff, -size, -size, size * 2, size * 2); g.restore(); } raf = requestAnimationFrame(draw); };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [still, tone, from]);
  return (
    <div ref={box} className={`vl-smoke ${className}`} role="dialog" aria-labelledby={labelledBy} tabIndex={-1} style={{ "--tone": tone }}>
      <canvas ref={canvas} aria-hidden="true" />
      {onClose && <button type="button" className="vl-x" aria-label={closeLabel} onClick={onClose}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg></button>}
      <div className="vl-words">{children}</div>
    </div>
  );
}
