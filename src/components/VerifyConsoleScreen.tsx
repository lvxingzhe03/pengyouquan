import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, ScanLine, Search, X } from 'lucide-react';
import { ASSETS } from '../data/assets';
import type { OrderRecord } from '../types';
import { formatPrize, normalizeCode } from '../utils/helpers';
import { MiniProgramNavbar, MiniProgramSubheader } from './MiniProgramHeader';

interface VerifyConsoleScreenProps {
  className: string;
  orders: OrderRecord[];
  initialCode?: string;
  onBack: () => void;
  onHome: () => void;
  onOpenCapsule: () => void;
  onClose: () => void;
  onConfirmVerify: (orderId: string) => void;
  onShareReward: (orderId: string) => void;
  onOpenOrdersHistory: () => void;
}

function formatCodeInput(raw: string): string {
  const digits = normalizeCode(raw);
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)} ${digits.slice(4)}`;
}

export function VerifyConsoleScreen({
  className,
  orders,
  initialCode = '',
  onBack,
  onHome,
  onOpenCapsule,
  onClose,
  onConfirmVerify,
  onShareReward,
  onOpenOrdersHistory,
}: VerifyConsoleScreenProps) {
  const [inputCode, setInputCode] = useState(formatCodeInput(initialCode));
  const [lookedUpCode, setLookedUpCode] = useState<string | null>(
    initialCode ? normalizeCode(initialCode) : null
  );
  const [justVerifiedId, setJustVerifiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCode) {
      setInputCode(formatCodeInput(initialCode));
      setLookedUpCode(normalizeCode(initialCode));
      setJustVerifiedId(null);
    }
  }, [initialCode]);

  const matchedOrder =
    lookedUpCode && lookedUpCode.length === 8
      ? orders.find((o) => normalizeCode(o.verifyCode) === lookedUpCode) ?? null
      : null;

  const pendingOrders = orders.filter((o) => o.verifyStatus === 'pending');
  const recentVerified = orders.filter((o) => o.verifyStatus === 'verified').slice(0, 5);

  const handleLookup = () => {
    const digits = normalizeCode(inputCode);
    setJustVerifiedId(null);
    setLookedUpCode(digits);
  };

  const handleQuickFill = (order: OrderRecord) => {
    const digits = normalizeCode(order.verifyCode);
    setInputCode(formatCodeInput(digits));
    setLookedUpCode(digits);
    setJustVerifiedId(null);
  };

  const handleClear = () => {
    setInputCode('');
    setLookedUpCode(null);
    setJustVerifiedId(null);
  };

  const handleVerify = (order: OrderRecord) => {
    onConfirmVerify(order.id);
    setJustVerifiedId(order.id);
  };

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-verify"
      aria-label="到店核销台"
    >
      <MiniProgramNavbar
        title="拼就乐"
        backLabel="返回"
        onBack={onBack}
        onOpenCapsule={onOpenCapsule}
        onClose={onClose}
      />

      <MiniProgramSubheader
        title="到店核销台"
        backLabel="返回"
        homeLabel="回到订单"
        onBack={onBack}
        onHome={onOpenOrdersHistory}
      />

      <div className="flex-1 bg-[#F5F5F5] overflow-y-auto px-[12px] pt-[12px] pb-[20px]">
        {/* Lookup box */}
        <div className="bg-white rounded-[12px] p-[14px] mb-[12px]">
          <div className="flex items-center gap-[7px] text-[14.5px] font-bold text-[#1A1A1A]">
            <ScanLine className="w-[17px] h-[17px] text-[#07C160]" />
            <span>输入8位到店核销码</span>
          </div>
          <div className="mt-[4px] text-[12px] text-[#888888]">
            商家模拟端：支持输入或点选下方待核销订单自动填入
          </div>

          <div className="mt-[12px] flex items-center gap-[8px]">
            <div className="flex-1 h-[42px] rounded-[8px] border border-[#DCDCDC] bg-[#FAFAFA] px-[12px] flex items-center gap-[6px] focus-within:border-[#07C160] focus-within:bg-white transition-colors">
              <input
                type="text"
                inputMode="numeric"
                value={inputCode}
                onChange={(e) => setInputCode(formatCodeInput(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLookup();
                }}
                placeholder="例如 8492 3106"
                aria-label="8位核销码"
                className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[16px] font-semibold tracking-[1.5px] text-[#1A1A1A] tabular-nums placeholder:text-[#B2B2B2] placeholder:font-normal placeholder:tracking-normal"
              />
              {inputCode && (
                <button
                  type="button"
                  aria-label="清空输入"
                  onClick={handleClear}
                  className="border-0 bg-transparent p-0.5 text-[#999999] cursor-pointer flex items-center"
                >
                  <X className="w-[16px] h-[16px]" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleLookup}
              className="h-[42px] px-[15px] rounded-[8px] border-0 bg-[#07C160] text-white font-sans text-[13.5px] font-semibold inline-flex items-center gap-[4px] cursor-pointer shrink-0 active:bg-[#06AD56]"
            >
              <Search className="w-[15px] h-[15px]" />
              查询
            </button>
          </div>
        </div>

        {/* Lookup result states */}
        {lookedUpCode !== null && lookedUpCode.length < 8 && (
          <div className="bg-[#FFF7E6] border border-[#F5D08A] rounded-[10px] px-[13px] py-[11px] mb-[12px] flex items-start gap-[8px] text-[12.5px] text-[#9A5B00]">
            <AlertCircle className="w-[16px] h-[16px] shrink-0 mt-[1px]" />
            <span>请输入完整的 8 位数字核销码（可带或不带空格）。</span>
          </div>
        )}

        {lookedUpCode !== null && lookedUpCode.length === 8 && !matchedOrder && (
          <div className="bg-[#FFF1F0] border border-[#F5B5B5] rounded-[10px] px-[13px] py-[12px] mb-[12px] flex items-start gap-[8px] text-[13px] text-[#C92A2A]">
            <AlertCircle className="w-[17px] h-[17px] shrink-0 mt-[1px]" />
            <div>
              <div className="font-semibold">未找到该核销码对应的订单</div>
              <div className="text-[12px] mt-[2px] opacity-90">
                请核对核销码是否输入正确，或直接从下方待核销列表选择。
              </div>
            </div>
          </div>
        )}

        {matchedOrder && matchedOrder.verifyStatus === 'verified' && (
          <div
            className={`rounded-[12px] p-[14px] mb-[12px] border relative overflow-hidden ${
              justVerifiedId === matchedOrder.id
                ? 'bg-[#EEFBF3] border-[#96E0B4]'
                : 'bg-[#FFF9E6] border-[#EED38A]'
            }`}
          >
            <div className="flex items-start justify-between gap-[10px]">
              <div className="flex items-start gap-[8px]">
                {justVerifiedId === matchedOrder.id ? (
                  <CheckCircle2 className="w-[20px] h-[20px] text-[#07C160] shrink-0 mt-[1px]" />
                ) : (
                  <AlertCircle className="w-[20px] h-[20px] text-[#C27803] shrink-0 mt-[1px]" />
                )}
                <div>
                  <div
                    className={`text-[14.5px] font-bold ${
                      justVerifiedId === matchedOrder.id
                        ? 'text-[#067D3F]'
                        : 'text-[#925400]'
                    }`}
                  >
                    {justVerifiedId === matchedOrder.id
                      ? '核销成功！已通知后厨出餐'
                      : '该核销码已核销，不可重复使用'}
                  </div>
                  <div className="text-[12px] text-[#666666] mt-[3px] tabular-nums">
                    核销时间：{matchedOrder.verifiedAt ?? '--'}
                  </div>
                </div>
              </div>
              {justVerifiedId === matchedOrder.id && (
                <div className="border-2 border-[#07C160] text-[#07C160] text-[12px] font-bold px-[7px] py-[2px] rounded-[4px] bg-white/90 anim-stamp shrink-0">
                  已核销
                </div>
              )}
            </div>

            {matchedOrder.hasLottery && (
              <div className="mt-[10px] pt-[9px] border-t border-black/[0.06] text-[12.5px] text-[#444444] flex items-center justify-between gap-[8px]">
                <span>
                  {!matchedOrder.prizeRevealed
                    ? '核销成功，即将为您开启转盘抽奖...'
                    : matchedOrder.prizeAmount != null
                    ? matchedOrder.isGrandPrize
                      ? matchedOrder.prizeSettled
                        ? `¥${formatPrize(matchedOrder.prizeAmount)} 大奖已发放至账户（演示）`
                        : `还差一步：完成分享即可领取 ¥${formatPrize(matchedOrder.prizeAmount)} 大奖`
                      : `¥${formatPrize(matchedOrder.prizeAmount)} 现金小奖已到账可提现（演示）`
                    : '抽奖结果待揭晓'}
                </span>
                {matchedOrder.prizeRevealed && matchedOrder.isGrandPrize && !matchedOrder.prizeShared && (
                  <button
                    type="button"
                    onClick={() => onShareReward(matchedOrder.id)}
                    className="border-0 bg-[#E03131] text-white text-[11.5px] font-semibold px-[10px] py-[4px] rounded-full cursor-pointer shrink-0 font-sans"
                  >
                    去分享
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {matchedOrder && matchedOrder.verifyStatus === 'pending' && (
          <div className="bg-white rounded-[12px] p-[14px] mb-[12px] border border-[#FFE11B] shadow-[0_2px_10px_rgba(255,216,0,0.18)]">
            <div className="flex items-center justify-between pb-[9px] border-b-[0.5px] border-[#F0F0F0]">
              <div className="text-[14px] font-bold text-[#1A1A1A] tabular-nums">
                待核销 · {matchedOrder.verifyCode}
              </div>
              <span className="inline-flex items-center gap-[3px] text-[11.5px] font-semibold text-[#B76E00] bg-[#FFF7E6] px-[7px] py-[2px] rounded-full">
                <Clock className="w-[12px] h-[12px]" />
                {matchedOrder.fulfill === 'reserve'
                  ? `预约 ${matchedOrder.reserveSlot}`
                  : '即时核销'}
              </span>
            </div>

            <div className="py-[10px] flex flex-col gap-[8px]">
              {matchedOrder.items.map((item) => (
                <div key={item.key} className="flex items-center gap-[9px]">
                  <img
                    src={ASSETS[item.img]}
                    alt={item.name}
                    className="w-[46px] h-[46px] rounded-[6px] object-cover shrink-0 bg-[#F4F4F4]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-medium text-[#1A1A1A] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11.5px] text-[#888888]">
                      {item.size} · {item.spice}
                    </div>
                  </div>
                  <div className="text-[13px] font-semibold text-[#1A1A1A] tabular-nums">
                    ×{item.qty}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-[8px] border-t-[0.5px] border-[#F0F0F0] text-[12.5px] text-[#666666]">
              <span className="tabular-nums">下单时间：{matchedOrder.createdAt}</span>
              <span className="font-bold text-[#D94B26] tabular-nums">
                实付 ¥{matchedOrder.totalPrice}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleVerify(matchedOrder)}
              className="mt-[12px] w-full h-[40px] border-0 rounded-full bg-[#FFE11B] text-[#1A1A1A] font-sans text-[14.5px] font-bold cursor-pointer active:bg-[#F0CA00]"
            >
              确认核销
            </button>
          </div>
        )}

        {/* Pending orders quick-pick */}
        <div className="bg-white rounded-[12px] p-[14px] mb-[12px]">
          <div className="flex items-center justify-between mb-[10px]">
            <span className="text-[13.5px] font-bold text-[#1A1A1A]">
              待核销订单（{pendingOrders.length}）
            </span>
            <button
              type="button"
              onClick={onHome}
              className="border-0 bg-transparent text-[12px] text-[#576B95] font-sans cursor-pointer p-0"
            >
              去点新订单 ›
            </button>
          </div>

          {pendingOrders.length === 0 ? (
            <div className="text-[12.5px] text-[#999999] text-center py-[14px]">
              当前没有待核销订单
            </div>
          ) : (
            <div className="flex flex-col gap-[8px]">
              {pendingOrders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => handleQuickFill(order)}
                  className="w-full text-left border border-[#EAEAEA] bg-[#FAFAFA] rounded-[8px] px-[11px] py-[9px] flex items-center justify-between gap-[8px] cursor-pointer font-sans active:bg-[#F0F0F0]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#1A1A1A] tracking-[1px] tabular-nums">
                      {order.verifyCode}
                    </div>
                    <div className="text-[11.5px] text-[#888888] truncate mt-[2px]">
                      {order.items[0]?.name}
                      {order.totalQty > 1 ? ` 等${order.totalQty}件` : ''} · ¥{order.totalPrice}
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-[#06AD56] shrink-0">
                    填入核销
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent verified log */}
        {recentVerified.length > 0 && (
          <div className="bg-white rounded-[12px] p-[14px]">
            <div className="text-[13.5px] font-bold text-[#1A1A1A] mb-[8px]">
              近期已核销（{recentVerified.length}）
            </div>
            <div className="flex flex-col divide-y divide-[#F2F2F2]">
              {recentVerified.map((order) => (
                <div
                  key={order.id}
                  className="py-[8px] flex items-center justify-between gap-[8px] text-[12px]"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#1A1A1A] tabular-nums tracking-[0.6px]">
                      {order.verifyCode}
                    </span>
                    <span className="text-[#888888] ml-[6px] truncate">
                      {order.items[0]?.name}
                    </span>
                  </div>
                  <span className="text-[#06AD56] tabular-nums shrink-0">
                    {order.verifiedAt?.slice(11, 16) ?? '已核销'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="home-indicator !mb-[5px] !mt-0" />
    </section>
  );
}
