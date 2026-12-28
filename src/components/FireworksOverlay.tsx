import { useEffect, useMemo, useRef } from 'react';
import { playFireworkPop } from '../utils/sound';

interface FireworksOverlayProps {
  active: boolean;
  intense?: boolean;
  burstKey: number;
  muted: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  trail: Array<{ x: number; y: number }>;
}

const COLORS = [
  '#FFE066',
  '#FFD43B',
  '#FF6B6B',
  '#FF922B',
  '#FFF3BF',
  '#FF4D4F',
  '#74C0FC',
  '#FFA8A8',
];

export function FireworksOverlay({
  active,
  intense = true,
  burstKey,
  muted,
}: FireworksOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Precomputed radial explosion packets
  const burstPackets = useMemo(() => {
    const count = intense ? 24 : 10;
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const dist = (intense ? 115 : 85) + Math.random() * 145;
      const bx = Math.cos(angle) * dist;
      const by = Math.sin(angle) * dist - 65;
      const br = (Math.random() - 0.5) * 180;
      const isCoin = i % 3 === 1;
      const delay = Math.random() * 0.26;
      const dur = 1.45 + Math.random() * 0.65;
      return {
        id: `${burstKey}-b-${i}`,
        bx: `${Math.round(bx)}px`,
        by: `${Math.round(by)}px`,
        br: `${Math.round(br)}deg`,
        isCoin,
        delay: `${delay.toFixed(2)}s`,
        dur: `${dur.toFixed(2)}s`,
      };
    });
  }, [burstKey, intense]);

  // Precomputed falling red-packet rain
  const rainPackets = useMemo(() => {
    const count = intense ? 20 : 6;
    return Array.from({ length: count }, (_, i) => {
      const left = 4 + ((i * 19 + Math.random() * 14) % 92);
      const dx = (Math.random() - 0.5) * 60;
      const r0 = `${Math.round((Math.random() - 0.5) * 40)}deg`;
      const r1 = `${Math.round((Math.random() - 0.5) * 140)}deg`;
      const delay = 0.15 + Math.random() * 1.9;
      const dur = 2.4 + Math.random() * 1.2;
      const isCoin = i % 4 === 0;
      return {
        id: `${burstKey}-r-${i}`,
        left: `${left}%`,
        dx: `${Math.round(dx)}px`,
        r0,
        r1,
        delay: `${delay.toFixed(2)}s`,
        dur: `${dur.toFixed(2)}s`,
        isCoin,
      };
    });
  }, [burstKey, intense]);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : 390;
    const height = parent ? parent.clientHeight : 780;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sparks: Spark[] = [];

    const spawnBurst = (cx: number, cy: number, count: number, power = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = (1.6 + Math.random() * 4.4) * power;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.011,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: 2 + Math.random() * 2.5,
          gravity: 0.075,
          trail: [],
        });
      }
    };

    const timeouts: number[] = [];
    const scheduleBurst = (delay: number, xRatio: number, yRatio: number, count: number, power: number, popSound: boolean) => {
      const id = window.setTimeout(() => {
        spawnBurst(width * xRatio, height * yRatio, count, power);
        if (popSound) playFireworkPop(muted);
      }, delay);
      timeouts.push(id);
    };

    // Multi-wave festive fireworks choreography
    scheduleBurst(0, 0.5, 0.36, intense ? 56 : 28, intense ? 1.15 : 0.85, false);
    scheduleBurst(220, 0.22, 0.24, intense ? 42 : 20, 0.95, true);
    scheduleBurst(420, 0.78, 0.22, intense ? 42 : 20, 0.95, false);
    if (intense) {
      scheduleBurst(740, 0.34, 0.18, 44, 1.0, true);
      scheduleBurst(1060, 0.68, 0.3, 48, 1.05, false);
      scheduleBurst(1460, 0.5, 0.2, 54, 1.15, true);
      scheduleBurst(1900, 0.24, 0.34, 36, 0.9, false);
      scheduleBurst(2280, 0.76, 0.26, 36, 0.9, false);
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vy += s.gravity;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t++) {
            ctx.lineTo(s.trail[t].x, s.trail[t].y);
          }
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = s.alpha * 0.45;
          ctx.lineWidth = s.size * 0.8;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(rafId);
    };
  }, [active, burstKey, intense, muted, reducedMotion]);

  if (!active) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-[30]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {!reducedMotion && (
        <>
          {/* Center red-packet & gold coin explosion */}
          {burstPackets.map((p) => (
            <div
              key={p.id}
              className="absolute left-1/2 top-[44%] anim-packet-burst"
              style={
                {
                  '--bx': p.bx,
                  '--by': p.by,
                  '--br': p.br,
                  '--delay': p.delay,
                  '--dur': p.dur,
                } as React.CSSProperties
              }
            >
              {p.isCoin ? <GoldCoin /> : <RedPacket />}
            </div>
          ))}

          {/* Falling red-packet rain */}
          {rainPackets.map((p) => (
            <div
              key={p.id}
              className="absolute top-0 anim-packet-rain"
              style={
                {
                  left: p.left,
                  '--dx': p.dx,
                  '--r0': p.r0,
                  '--r1': p.r1,
                  '--delay': p.delay,
                  '--dur': p.dur,
                } as React.CSSProperties
              }
            >
              {p.isCoin ? <GoldCoin small /> : <RedPacket small />}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function RedPacket({ small = false }: { small?: boolean }) {
  return (
    <div
      className={`${
        small ? 'w-[22px] h-[30px]' : 'w-[28px] h-[38px]'
      } rounded-[4px] bg-gradient-to-b from-[#FF4D4F] to-[#C81E1E] border border-[#FFD666]/80 shadow-[0_3px_10px_rgba(0,0,0,0.28)] relative overflow-hidden flex items-center justify-center`}
    >
      <div className="absolute top-0 inset-x-0 h-[34%] bg-[#E03131] rounded-b-[50%] border-b border-[#FFD666]/70" />
      <div
        className={`${
          small ? 'w-[9px] h-[9px] text-[6px]' : 'w-[12px] h-[12px] text-[8px]'
        } rounded-full bg-gradient-to-br from-[#FFF3B0] to-[#F59F00] text-[#B71C1C] font-black flex items-center justify-center relative z-10 -mt-[4px]`}
      >
        ¥
      </div>
    </div>
  );
}

function GoldCoin({ small = false }: { small?: boolean }) {
  return (
    <div
      className={`${
        small ? 'w-[16px] h-[16px] text-[9px]' : 'w-[22px] h-[22px] text-[11px]'
      } rounded-full bg-gradient-to-br from-[#FFF3B0] via-[#FFD43B] to-[#E67700] border border-[#FFF9DB] shadow-[0_2px_8px_rgba(245,159,0,0.45)] text-[#9C4200] font-extrabold flex items-center justify-center`}
    >
      ¥
    </div>
  );
}
