import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gift, Volume2, VolumeX, X } from 'lucide-react';
import type { OrderRecord } from '../types';
import { formatPrize } from '../utils/helpers';
import {
  playGrandWinFanfare,
  playSmallWinChime,
  playWheelTick,
  unlockAudio,
} from '../utils/sound';
import { FireworksOverlay } from './FireworksOverlay';

interface WheelSlice {
  label: '大奖' | '小奖';
  isGrand: boolean;
  bg: string;
  textColor: string;
}

const WHEEL_SLICES: WheelSlice[] = [
  { label: '大奖', isGrand: true, bg: '#C91818', textColor: '#FFF3B0' },
  { label: '小奖', isGrand: false, bg: '#FFF4D6', textColor: '#B8330A' },
  { label: '小奖', isGrand: false, bg: '#FFD766', textColor: '#9E2A00' },
  { label: '小奖', isGrand: false, bg: '#FFF4D6', textColor: '#B8330A' },
  { label: '大奖', isGrand: true, bg: '#C91818', textColor: '#FFF3B0' },
  { label: '小奖', isGrand: false, bg: '#FFF4D6', textColor: '#B8330A' },
  { label: '小奖', isGrand: false, bg: '#FFD766', textColor: '#9E2A00' },
  { label: '小奖', isGrand: false, bg: '#FFF4D6', textColor: '#B8330A' },
];

interface WheelLotteryScreenProps {
  className: string;
  isActive: boolean;
  order: OrderRecord | null;
  muted: boolean;
  onToggleMute: () => void;
  onRevealOrderPrize: (orderId: string, prizeAmount: number, isGrand: boolean) => void;
  onViewOrderDetail: () => void;
  onShareReward: (orderId: string) => void;
  onWithdraw: (orderId: string, amount: number) => void;
}

const SLICE_DEG = 360 / WHEEL_SLICES.length; // 45°
const SPIN_MS = 3400;

export function WheelLotteryScreen({
  className,
  isActive,
  order,
  muted,
  onToggleMute,
  onRevealOrderPrize,
  onViewOrderDetail,
  onShareReward,
  onWithdraw,
}: WheelLotteryScreenProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(1);
  const [pointerBounce, setPointerBounce] = useState(false);

  const timerRefs = useRef<number[]>([]);
  const autoSpunOrderIdRef = useRef<string | null>(null);

  const clearAllTimers = useCallback(() => {
    timerRefs.current.forEach((id) => window.clearTimeout(id));
    timerRefs.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Pick a matching wheel slice (大奖 -> index 0 or 4, 小奖 -> non-grand slice)
  const pickTargetSliceIdx = useCallback((targetOrder: OrderRecord): number => {
    if (targetOrder.isGrandPrize) {
      return 0;
    }
    const smallIndices = [1, 2, 3, 5, 6, 7];
    return smallIndices[targetOrder.drawIndex ? targetOrder.drawIndex % smallIndices.length : 0];
  }, []);

  const startAutoSpin = useCallback(
    (targetOrder: OrderRecord) => {
      unlockAudio();
      clearAllTimers();

      const sliceIdx = pickTargetSliceIdx(targetOrder);
      const targetCenter = sliceIdx * SLICE_DEG + SLICE_DEG / 2;
      const jitter = (Math.random() - 0.5) * 14;
      const extraSpins = 6 * 360;
      const finalRotation = extraSpins + (360 - targetCenter + jitter);

      setRotation(0);
      setSpinning(false);
      setShowCelebration(false);
      setResultModalOpen(false);

      // Next animation frame ensures CSS transition kicks in cleanly from 0°
      const kickId = window.setTimeout(() => {
        setSpinning(true);
        setRotation(finalRotation);

        // Decelerating pointer clicks synchronized to spin duration
        const totalTicks = 24;
        for (let i = 0; i < totalTicks; i++) {
          const p = i / totalTicks;
          const ms = Math.round(Math.pow(p, 1.85) * (SPIN_MS - 300)) + 40;
          const tid = window.setTimeout(() => {
            playWheelTick(muted, 1.15 - p * 0.35);
            setPointerBounce(true);
            const bid = window.setTimeout(() => setPointerBounce(false), 60);
            timerRefs.current.push(bid);
          }, ms);
          timerRefs.current.push(tid);
        }

        // Reveal prize, launch fireworks & red packets, and pop the grand-prize card
        const doneId = window.setTimeout(() => {
          setSpinning(false);
          const wonAmount =
            targetOrder.prizeAmount != null
              ? targetOrder.prizeAmount
              : targetOrder.isGrandPrize
              ? 150
              : 5;
          onRevealOrderPrize(targetOrder.id, wonAmount, targetOrder.isGrandPrize);
          setBurstKey((k) => k + 1);
          setShowCelebration(true);

          if (targetOrder.isGrandPrize) {
            playGrandWinFanfare(muted);
          } else {
            playSmallWinChime(muted);
          }

          const modalId = window.setTimeout(() => {
            setResultModalOpen(true);
          }, 360);
          timerRefs.current.push(modalId);
        }, SPIN_MS + 80);
        timerRefs.current.push(doneId);
      }, 120);
      timerRefs.current.push(kickId);
    },
    [clearAllTimers, muted, onRevealOrderPrize, pickTargetSliceIdx]
  );

  // Auto-start spinning immediately when entering wheel screen for an unrevealed order
  useEffect(() => {
    if (!isActive || !order) {
      if (!isActive) {
        clearAllTimers();
      }
      return;
    }

    if (!order.prizeRevealed && autoSpunOrderIdRef.current !== order.id) {
      autoSpunOrderIdRef.current = order.id;
      startAutoSpin(order);
    } else if (
      order.prizeRevealed &&
      autoSpunOrderIdRef.current !== order.id &&
      !spinning &&
      !resultModalOpen
    ) {
      // Viewing an already revealed order from Order Detail ("查看抽奖")
      const sliceIdx = pickTargetSliceIdx(order);
      const targetCenter = sliceIdx * SLICE_DEG + SLICE_DEG / 2;
      setRotation(360 - targetCenter);
    }
  }, [
    clearAllTimers,
    isActive,
    order,
    pickTargetSliceIdx,
    resultModalOpen,
    spinning,
    startAutoSpin,
  ]);

  const handleLeaveToOrder = () => {
    clearAllTimers();
    onViewOrderDetail();
  };

  const handleReplayFireworks = () => {
    clearAllTimers();
    unlockAudio();
    setBurstKey((k) => k + 1);
    setShowCelebration(true);
    playGrandWinFanfare(muted);
  };

  const wonIsGrand = order?.isGrandPrize ?? false;
  const wonAmtStr =
    order && order.prizeAmount != null ? formatPrize(order.prizeAmount) : '150';

  const bulbs = useMemo(() => Array.from({ length: 16 }, (_, i) => i), []);

  // Build crisp 8-slice SVG geometry (only 大奖 / 小奖 labels)
  const wheelPaths = useMemo(() => {
    const cx = 150;
    const cy = 150;
    const r = 136;
    return WHEEL_SLICES.map((slice, i) => {
      const startDeg = i * SLICE_DEG - 90;
      const endDeg = (i + 1) * SLICE_DEG - 90;
      const sRad = (startDeg * Math.PI) / 180;
      const eRad = (endDeg * Math.PI) / 180;
      const x1 = cx + r * Math.cos(sRad);
      const y1 = cy + r * Math.sin(sRad);
      const x2 = cx + r * Math.cos(eRad);
      const y2 = cy + r * Math.sin(eRad);
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
      const midDeg = i * SLICE_DEG + SLICE_DEG / 2;
      return { slice, d, midDeg, i };
    });
  }, []);

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-wheel"
      aria-label="幸运大转盘抽奖"
      aria-hidden={!isActive}
    >
      <div className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#E6392A_0%,#B71C1C_56%,#7A0B0B_100%)] text-white">
        {/* Soft rotating sunburst */}
        <div
          className="absolute inset-[-120px] opacity-[0.14] pointer-events-none anim-rays-spin"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, #FFE082 0deg 10deg, transparent 10deg 30deg)',
          }}
        />

        {/* Top bar */}
        <div className="relative z-10 w-full px-[14px] pt-[14px] flex items-center justify-between">
          <button
            type="button"
            onClick={handleLeaveToOrder}
            className="inline-flex items-center gap-[3px] border border-white/30 bg-black/20 backdrop-blur-sm text-white/95 text-[12px] font-medium px-[10px] py-[6px] rounded-full cursor-pointer font-sans active:bg-black/35"
          >
            <X className="w-[13px] h-[13px]" />
            查看订单
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '开启音效' : '关闭音效'}
            className="inline-flex items-center gap-[4px] border border-white/35 bg-black/25 backdrop-blur-sm text-white text-[12px] font-medium px-[10px] py-[6px] rounded-full cursor-pointer font-sans active:bg-black/40"
          >
            {muted ? (
              <>
                <VolumeX className="w-[14px] h-[14px] text-[#FFD8A8]" />
                <span>静音</span>
              </>
            ) : (
              <>
                <Volume2 className="w-[14px] h-[14px] text-[#FFE066]" />
                <span>音效开</span>
              </>
            )}
          </button>
        </div>

        {/* Title */}
        <div className="relative z-10 text-center px-[18px] mt-[4px]">
          <div className="text-[12.5px] font-semibold tracking-[1.5px] text-[#FFE8A3]">
            核销成功 · 正在为您开奖
          </div>
          <h1 className="m-0 mt-[6px] text-[30px] font-black tracking-[1.5px] text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9DB] via-[#FFE066] to-[#F59F00] drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)]">
            幸运大转盘
          </h1>
          <div className="mt-[6px] text-[13px] text-white/90">
            {spinning
              ? '好运飞速旋转中，即将揭晓结果...'
              : order?.prizeRevealed
              ? `本次开奖结果：${order.isGrandPrize ? '大奖' : '小奖'}`
              : '自动开奖 · 大奖小奖人人有份'}
          </div>
        </div>

        {/* Wheel stage (all layers strictly centered by geometry/flex) */}
        <div className="relative z-10 w-[312px] h-[312px] shrink-0 flex items-center justify-center my-[6px]">
          {/* Outer golden bezel */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-b from-[#FFF3B0] via-[#F59F00] to-[#B45309] shadow-[0_14px_40px_rgba(0,0,0,0.45),inset_0_2px_6px_rgba(255,255,255,0.7)]" />

          {/* Marquee lights */}
          {bulbs.map((i) => {
            const deg = (i * 360) / bulbs.length;
            const rad = ((deg - 90) * Math.PI) / 180;
            const bx = 156 + Math.cos(rad) * 147;
            const by = 156 + Math.sin(rad) * 147;
            return (
              <span
                key={i}
                className={`absolute w-[9px] h-[9px] rounded-full shadow-[0_0_8px_#FFF3B0] ${
                  i % 2 === 0 ? 'bg-[#FFF9DB] anim-bulb-a' : 'bg-[#FF6B6B] anim-bulb-b'
                }`}
                style={{ left: `${bx - 4.5}px`, top: `${by - 4.5}px` }}
              />
            );
          })}

          {/* Rotating crisp SVG wheel */}
          <div
            className="relative w-[276px] h-[276px] rounded-full overflow-hidden shadow-[inset_0_0_16px_rgba(0,0,0,0.3)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.86, 0.14, 1)`
                : 'none',
            }}
          >
            <svg viewBox="0 0 300 300" className="w-full h-full block">
              <defs>
                <radialGradient id="grandSliceGrad" cx="50%" cy="50%" r="72%">
                  <stop offset="0%" stopColor="#FF4D4F" />
                  <stop offset="100%" stopColor="#A61111" />
                </radialGradient>
              </defs>
              {wheelPaths.map(({ slice, d, midDeg, i }) => (
                <g key={i}>
                  <path
                    d={d}
                    fill={slice.isGrand ? 'url(#grandSliceGrad)' : slice.bg}
                    stroke="#F5B041"
                    strokeWidth="2"
                  />
                  <g transform={`translate(150, 150) rotate(${midDeg})`}>
                    <text
                      x="0"
                      y="-88"
                      textAnchor="middle"
                      fill={slice.textColor}
                      fontSize={slice.isGrand ? '22' : '19'}
                      fontWeight="900"
                      letterSpacing="1"
                    >
                      {slice.label}
                    </text>
                    <circle
                      cx="0"
                      cy="-62"
                      r={slice.isGrand ? '5' : '3.5'}
                      fill={slice.isGrand ? '#FFE066' : slice.textColor}
                      opacity={slice.isGrand ? 0.95 : 0.35}
                    />
                  </g>
                </g>
              ))}
              <circle
                cx="150"
                cy="150"
                r="136"
                fill="none"
                stroke="#FFE082"
                strokeWidth="3"
              />
            </svg>
          </div>

          {/* Top pointer (flex-centered container — zero translate conflict!) */}
          <div className="absolute -top-[6px] left-0 right-0 flex justify-center z-20 pointer-events-none">
            <svg
              width="34"
              height="44"
              viewBox="0 0 34 44"
              className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] transition-transform duration-75"
              style={{
                transform: `rotate(${pointerBounce ? -12 : 0}deg)`,
                transformOrigin: '17px 12px',
              }}
            >
              <path
                d="M17 42 L4 15 A13 13 0 1 1 30 15 Z"
                fill="#FFE066"
                stroke="#9C4200"
                strokeWidth="2"
              />
              <circle cx="17" cy="14" r="5.5" fill="#D93025" />
            </svg>
          </div>

          {/* Center hub button (flex-centered overlay — guaranteed dead-center!) */}
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <button
              type="button"
              disabled={spinning}
              onClick={
                order?.prizeRevealed ? handleLeaveToOrder : undefined
              }
              className={`pointer-events-auto w-[78px] h-[78px] rounded-full border-[4px] border-[#FFF3B0] bg-gradient-to-b from-[#FF5E4D] via-[#D9261C] to-[#9E140E] text-[#FFF9DB] shadow-[0_8px_22px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,255,255,0.45)] flex flex-col items-center justify-center cursor-pointer font-sans active:scale-[0.94] disabled:cursor-default ${
                !spinning && order?.prizeRevealed ? 'anim-cta-pulse-gold' : ''
              }`}
            >
              <span className="text-[16px] font-black leading-[1.15] tracking-[1px]">
                {spinning
                  ? '开奖中'
                  : order?.prizeRevealed
                  ? order.isGrandPrize
                    ? '中大奖'
                    : '中小奖'
                  : '抽奖'}
              </span>
              {!spinning && order?.prizeRevealed && (
                <span className="text-[11px] font-semibold text-[#FFE066] mt-[2px]">
                  看详情
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="relative z-10 w-full px-[18px] pb-[24px] text-center">
          <div className="bg-black/22 border border-white/15 rounded-[12px] px-[14px] py-[10px] text-[12px] text-white/90 leading-[1.55]">
            <div className="flex items-center justify-center gap-[5px] text-[#FFE066] font-bold mb-[2px]">
              <Gift className="w-[14px] h-[14px]" />
              <span>辣湘好湖南土菜 · 专属回馈</span>
            </div>
            <div>
              {order?.prizeRevealed ? (
                <button
                  type="button"
                  onClick={handleReplayFireworks}
                  className="border-0 bg-transparent text-[#FFE066] underline underline-offset-2 text-[12px] font-semibold cursor-pointer font-sans p-0"
                >
                  点此再放一次礼花与红包雨
                </button>
              ) : (
                '已自动开始转盘抽奖，开奖后弹出红包结果'
              )}
            </div>
          </div>
          <div className="home-indicator !mt-[12px] !mb-0 !bg-white/45" />
        </div>

        {/* Fireworks & Red-Packet Explosion Overlay */}
        <FireworksOverlay
          active={showCelebration}
          intense={wonIsGrand}
          burstKey={burstKey}
          muted={muted}
        />

        {/* Win Celebration Popup (1:1 reference 02_bfd851e8.png) */}
        {resultModalOpen && order && (
          <div className="absolute inset-0 z-[35] bg-black/72 flex flex-col items-center justify-center px-[18px] py-[20px]">
            {/* Festive red-orange outer card */}
            <div className="w-full max-w-[342px] rounded-[20px] bg-gradient-to-b from-[#CF1717] via-[#E53E25] to-[#F36E38] px-[18px] pt-[18px] pb-[20px] relative overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.62)] anim-pop-in">
              {/* Diagonal warm golden ribbon accents at bottom corners */}
              <div className="pointer-events-none absolute -bottom-[18px] left-[22px] w-[14px] h-[110px] bg-gradient-to-t from-[#FFA940]/75 to-[#FFE066]/0 -rotate-[26deg] rounded-full" />
              <div className="pointer-events-none absolute -bottom-[18px] right-[26px] w-[12px] h-[118px] bg-gradient-to-t from-[#FFA940]/70 to-[#FFE066]/0 rotate-[28deg] rounded-full" />
              <div className="pointer-events-none absolute -bottom-[24px] right-[48px] w-[9px] h-[95px] bg-gradient-to-t from-[#FFD43B]/65 to-[#FFE066]/0 rotate-[28deg] rounded-full" />

              {/* Decorative light bokeh dots */}
              <span className="pointer-events-none absolute top-[10px] left-[46px] w-[6px] h-[6px] rounded-full bg-[#FFF3BF]/75" />
              <span className="pointer-events-none absolute top-[12px] right-[72px] w-[5px] h-[5px] rounded-full bg-[#FFE082]/70" />
              <span className="pointer-events-none absolute top-[92px] left-[8px] w-[7px] h-[7px] rounded-full bg-[#FFD666]/55 blur-[1px]" />
              <span className="pointer-events-none absolute bottom-[126px] right-[10px] w-[8px] h-[8px] rounded-full bg-[#FFE58F]/60 blur-[1px]" />

              {/* Edge-peeking golden coins matching reference */}
              <EdgeCoin className="-top-[6px] -right-[10px] rotate-[24deg] w-[42px] h-[30px]" />
              <EdgeCoin className="top-[112px] -left-[16px] -rotate-[18deg] w-[36px] h-[28px]" />
              <EdgeCoin className="top-[132px] -right-[15px] rotate-[32deg] w-[38px] h-[30px]" />
              <EdgeCoin className="bottom-[42px] -right-[12px] -rotate-[22deg] w-[42px] h-[32px]" />

              {/* Inner warm ivory card */}
              <div className="relative z-10 bg-[#FFFBF2] rounded-[16px] px-[18px] pt-[24px] pb-[24px] text-center shadow-[0_6px_18px_rgba(120,20,0,0.16)]">
                <div className="flex items-center justify-center gap-[8px]">
                  <FireworkIcon />
                  <span className="text-[22px] font-black tracking-[0.5px] text-[#A91D19]">
                    {wonIsGrand ? '手气爆棚' : '手气不错'}
                  </span>
                </div>

                <div className="mt-[8px] text-[15px] font-medium text-[#E03131]">
                  {wonIsGrand ? '恭喜您抽中大额现金红包' : '恭喜您抽中现金红包'}
                </div>

                <div className="mt-[18px] mb-[18px] flex items-center justify-center gap-[6px]">
                  <span className="text-[28px] font-extrabold text-[#E5222C] translate-y-[6px]">
                    ¥
                  </span>
                  <span className="text-[60px] font-black leading-none text-[#E5222C] tabular-nums tracking-[-1.5px]">
                    {wonAmtStr}
                  </span>
                  <MiniRedPacketIcon />
                </div>

                <div className="text-[13.5px] text-[#666666] leading-[1.75]">
                  <div>
                    红包自动到账您的<strong className="text-[#1A1A1A] font-bold">钱包</strong>
                  </div>
                  <div>可用于下次点餐抵扣或直接提现</div>
                </div>
              </div>

              {/* Primary glossy gold button: 马上提现 */}
              <button
                type="button"
                onClick={() => {
                  clearAllTimers();
                  onWithdraw(order.id, order.prizeAmount ?? 150);
                }}
                className="relative z-10 mt-[18px] w-full h-[46px] rounded-full border-[1.5px] border-[#FFFDF0]/90 bg-gradient-to-b from-[#FFF176] via-[#FFD233] to-[#F5A007] text-[#6B3300] font-sans text-[17px] font-extrabold tracking-[0.5px] shadow-[0_6px_16px_rgba(140,40,0,0.28),inset_0_2px_4px_rgba(255,255,255,0.65)] cursor-pointer active:scale-[0.97]"
              >
                马上提现
              </button>

              {/* Secondary translucent button: 转发朋友圈 */}
              <button
                type="button"
                onClick={() => {
                  clearAllTimers();
                  onShareReward(order.id);
                }}
                className="relative z-10 mt-[12px] w-full h-[46px] rounded-full border border-white/75 bg-white/[0.18] text-white font-sans text-[16px] font-bold tracking-[0.5px] cursor-pointer active:bg-white/[0.28]"
              >
                转发朋友圈
              </button>
            </div>

            {/* Bottom circular close button — closes popup and opens Order Detail */}
            <button
              type="button"
              aria-label="关闭弹窗并查看订单详情"
              onClick={handleLeaveToOrder}
              className="mt-[22px] w-[42px] h-[42px] rounded-full border-[1.5px] border-white/80 bg-black/25 text-white flex items-center justify-center cursor-pointer active:bg-white/20"
            >
              <X className="w-[20px] h-[20px]" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function FireworkIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Radial burst rays */}
      <line x1="12" y1="1.8" x2="12" y2="6.2" stroke="#F03E3E" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="12" y1="17.8" x2="12" y2="22.2" stroke="#5C7CFA" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="1.8" y1="12" x2="6.2" y2="12" stroke="#FF922B" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="17.8" y1="12" x2="22.2" y2="12" stroke="#F76707" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="4.8" y1="4.8" x2="7.9" y2="7.9" stroke="#FCC419" strokeWidth="2" strokeLinecap="round" />
      <line x1="16.1" y1="16.1" x2="19.2" y2="19.2" stroke="#E64980" strokeWidth="2" strokeLinecap="round" />
      <line x1="19.2" y1="4.8" x2="16.1" y2="7.9" stroke="#339AF0" strokeWidth="2" strokeLinecap="round" />
      <line x1="7.9" y1="16.1" x2="4.8" y2="19.2" stroke="#AE3EC9" strokeWidth="2" strokeLinecap="round" />
      {/* Spark dots */}
      <circle cx="8.6" cy="4.4" r="1.1" fill="#F06595" />
      <circle cx="15.6" cy="4.4" r="1.1" fill="#FCC419" />
      <circle cx="19.8" cy="8.5" r="1.1" fill="#F03E3E" />
      <circle cx="19.8" cy="15.6" r="1.1" fill="#339AF0" />
      <circle cx="15.6" cy="19.7" r="1.1" fill="#FF922B" />
      <circle cx="8.6" cy="19.7" r="1.1" fill="#20C997" />
      <circle cx="4.3" cy="15.5" r="1.1" fill="#FCC419" />
      <circle cx="4.3" cy="8.5" r="1.1" fill="#5C7CFA" />
      {/* Glowing center star */}
      <circle cx="12" cy="12" r="2.2" fill="#FFE066" />
    </svg>
  );
}

function MiniRedPacketIcon() {
  return (
    <svg
      width="28"
      height="34"
      viewBox="0 0 28 34"
      fill="none"
      aria-hidden="true"
      className="shrink-0 translate-y-[4px] drop-shadow-[0_3px_6px_rgba(201,24,24,0.28)]"
    >
      {/* Packet body */}
      <rect x="2" y="2" width="24" height="30" rx="4" fill="#F0282F" />
      {/* Top curved flap */}
      <path
        d="M2 6C2 3.79086 3.79086 2 6 2H22C24.2091 2 26 3.79086 26 6V10.5C22.2 14.3 17.5 16.2 14 16.2C10.5 16.2 5.8 14.3 2 10.5V6Z"
        fill="#E01E26"
      />
      {/* Golden seam arc */}
      <path
        d="M2 10.5C5.8 14.3 10.5 16.2 14 16.2C17.5 16.2 22.2 14.3 26 10.5"
        stroke="#FFE066"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Center gold button */}
      <circle cx="14" cy="15.8" r="3.6" fill="#FFD43B" stroke="#FFF3BF" strokeWidth="1" />
      <circle cx="14" cy="15.8" r="1.4" fill="#F08C00" />
    </svg>
  );
}

function EdgeCoin({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 rounded-full border-[2px] border-[#FFF3B0] bg-[linear-gradient(145deg,#FFF176_0%,#FFD43B_48%,#F08C00_100%)] shadow-[0_4px_10px_rgba(120,30,0,0.35),inset_0_2px_4px_rgba(255,255,255,0.75)] flex items-center justify-center ${className}`}
    >
      <div className="w-[74%] h-[68%] rounded-full border-[1.5px] border-[#D97706]/55 bg-[radial-gradient(circle_at_35%_30%,#FFF3BF_0%,#FFC107_60%,#E67700_100%)]" />
    </div>
  );
}

