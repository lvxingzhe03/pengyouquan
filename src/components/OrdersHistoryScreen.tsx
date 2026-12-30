import { useState } from 'react';
import { CheckCircle2, Clock, Gift, QrCode as QrCodeIcon, ReceiptText, ScanLine, Share2 } from 'lucide-react';
import { ASSETS } from '../data/assets';
import type { OrderRecord } from '../types';
import { formatPrize } from '../utils/helpers';
import { MiniProgramNavbar, MiniProgramSubheader } from './MiniProgramHeader';

type FilterTab = 'all' | 'pending' | 'verified';

interface OrdersHistoryScreenProps {
  className: string;
  orders: OrderRecord[];
  lotteryDrawCount: number;
  onBack: () => void;
  onHome: () => void;
  onOpenCapsule: () => void;
  onClose: () => void;
  onOpenOrderDetail: (orderId: string) => void;
  onOpenVerifyConsole: (prefillCode?: string) => void;
  onShareReward: (orderId: string) => void;
  onGoStore: () => void;
}

export function OrdersHistoryScreen({
  className,
  orders,
  lotteryDrawCount,
  onBack,
  onHome,
  onOpenCapsule,
  onClose,
  onOpenOrderDetail,
  onOpenVerifyConsole,
  onShareReward,
  onGoStore,
}: OrdersHistoryScreenProps) {
  const [tab, setTab] = useState<FilterTab>('all');

  const pendingCount = orders.filter((o) => o.verifyStatus === 'pending').length;
  const verifiedCount = orders.filter((o) => o.verifyStatus === 'verified').length;

  const filtered = orders.filter((o) => {
    if (tab === 'pending') return o.verifyStatus === 'pending';
    if (tab === 'verified') return o.verifyStatus === 'verified';
    return true;
  });

  const cyclePos = lotteryDrawCount % 10;
  const remain = 10 - cyclePos;

  const getPrizeStatusText = (order: OrderRecord) => {
    if (!order.hasLottery || order.prizeAmount == null) return null;
    if (!order.prizeRevealed) {
      return order.verifyStatus === 'verified'
        ? '已核销 · 待开启转盘抽奖'
        : '待核销 · 核销后开启转盘抽奖';
    }
    const amt = formatPrize(order.prizeAmount);
    if (order.isGrandPrize) {
      if (order.prizeSettled) return `大奖 ¥${amt} · 已到账`;
      if (order.prizeShared && order.verifyStatus === 'pending') return `大奖 ¥${amt} · 已分享待核销`;
      if (!order.prizeShared && order.verifyStatus === 'verified') return `大奖 ¥${amt} · 待分享领奖`;
      return `大奖 ¥${amt} · 待分享与核销`;
    }
    return order.prizeSettled ? `小奖 ¥${amt} · 已到账` : `小奖 ¥${amt} · 核销后到账`;
  };

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-orders"
      aria-label="我的订单"
    >
      <MiniProgramNavbar
        title="拼就乐"
        backLabel="返回"
        onBack={onBack}
        onOpenCapsule={onOpenCapsule}
        onClose={onClose}
      />

      <MiniProgramSubheader
        title="我的订单"
        backLabel="返回"
        homeLabel="回到店铺"
        onBack={onBack}
        onHome={onHome}
      />

      {/* Lottery progress strip */}
      <div className="bg-[#FDF6DA] px-[14px] py-[9px] shrink-0 flex items-center justify-between gap-[8px] border-b border-[#EFE3B6]">
        <div className="flex items-center gap-[6px] text-[12px] text-[#7D5405] min-w-0">
          <Gift className="w-[14px] h-[14px] text-[#C99116] shrink-0" />
          <span className="truncate tabular-nums">
            本轮抽奖进度 {cyclePos}/10 单（再抽 {remain} 单必中 ¥150）
          </span>
        </div>
        <div className="w-[54px] h-[5px] rounded-full bg-[#EFE0B0] overflow-hidden shrink-0">
          <div
            className="h-full bg-[#D94B26] rounded-full transition-all duration-300"
            style={{ width: `${(cyclePos / 10) * 100}%` }}
          />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="bg-white border-b-[0.5px] border-[#EAEAEA] px-[12px] py-[8px] shrink-0">
        <div className="grid grid-cols-3 bg-[#F3F3F3] rounded-full p-[3px] gap-[2px]">
          {(
            [
              { id: 'all', label: `全部 (${orders.length})` },
              { id: 'pending', label: `待核销 (${pendingCount})` },
              { id: 'verified', label: `已核销 (${verifiedCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`border-0 font-sans text-[12.5px] py-[5px] rounded-full cursor-pointer transition-all tabular-nums ${
                tab === item.id
                  ? 'bg-white text-[#1A1A1A] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'bg-transparent text-[#666666] font-medium'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order list */}
      <div className="flex-1 bg-[#F5F5F5] overflow-y-auto px-[12px] pt-[10px] pb-[18px]">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-[12px] px-[20px] py-[42px] flex flex-col items-center text-center mt-[8px]">
            <div className="w-[48px] h-[48px] rounded-full bg-[#F5F5F5] flex items-center justify-center text-[#B2B2B2]">
              <ReceiptText className="w-[24px] h-[24px]" />
            </div>
            <div className="mt-[12px] text-[15px] font-semibold text-[#1A1A1A]">
              {orders.length === 0 ? '暂无下单记录' : '该分类下暂无订单'}
            </div>
            <div className="mt-[6px] text-[12.5px] text-[#888888] leading-[1.6]">
              {orders.length === 0
                ? '前往「辣湘好湖南土菜」下单即可体验自动开奖与到店核销'
                : '切换其他筛选条件查看全部订单记录'}
            </div>
            {orders.length === 0 && (
              <button
                type="button"
                onClick={onGoStore}
                className="mt-[18px] h-[38px] px-[22px] border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[14px] font-semibold rounded-full cursor-pointer active:bg-[#F0CA00]"
              >
                去门店点餐
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-[10px]">
            {filtered.map((order) => {
              const prizeText = getPrizeStatusText(order);
              const isVerified = order.verifyStatus === 'verified';
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-[10px] p-[13px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  {/* Card header */}
                  <div className="flex items-center justify-between gap-[8px] pb-[9px] border-b-[0.5px] border-[#F0F0F0]">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-[#1A1A1A] truncate">
                        辣湘好湖南土菜
                      </div>
                      <div className="text-[11.5px] text-[#888888] mt-[1px] tabular-nums">
                        {order.createdAt} ·{' '}
                        {order.fulfill === 'reserve'
                          ? `预约 ${order.reserveSlot}`
                          : '到店核销'}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-[4px] text-[12px] font-semibold px-[8px] py-[2px] rounded-full shrink-0 ${
                        isVerified
                          ? 'bg-[#EEFBF3] text-[#06AD56]'
                          : 'bg-[#FFF7E6] text-[#B76E00]'
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 className="w-[12.5px] h-[12.5px]" />
                      ) : (
                        <Clock className="w-[12.5px] h-[12.5px]" />
                      )}
                      {isVerified ? '已核销' : '待核销'}
                    </span>
                  </div>

                  {/* Dishes */}
                  <div className="py-[10px] flex flex-col gap-[8px]">
                    {order.items.map((item) => (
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
                          <div className="text-[11.5px] text-[#888888] mt-[2px]">
                            {item.size} · {item.spice}
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-[13px] font-medium text-[#1A1A1A]">
                            ¥{item.unitPrice}
                          </div>
                          <div className="text-[11.5px] text-[#888888]">×{item.qty}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Meta & verify code */}
                  <div className="flex items-center justify-between gap-[8px] pt-[8px] border-t-[0.5px] border-[#F0F0F0] text-[12px]">
                    <span className="text-[#666666] tabular-nums">
                      核销码 <strong className="text-[#1A1A1A] tracking-[0.8px]">{order.verifyCode}</strong>
                    </span>
                    <span className="text-[#1A1A1A] font-semibold tabular-nums">
                      共{order.totalQty}件 · 实付 <span className="text-[#D94B26]">¥{order.totalPrice}</span>
                    </span>
                  </div>

                  {prizeText && (
                    <div className="mt-[8px] px-[9px] py-[5px] rounded-[6px] bg-[#FFFDF2] border border-[#F0DFAB] flex items-center justify-between text-[11.5px] text-[#8C6218]">
                      <span>{prizeText}</span>
                      {order.prizeRevealed && order.isGrandPrize && !order.prizeShared && (
                        <button
                          type="button"
                          onClick={() => onShareReward(order.id)}
                          className="inline-flex items-center gap-[3px] border-0 bg-transparent text-[#D93025] font-semibold cursor-pointer p-0 font-sans"
                        >
                          <Share2 className="w-[11.5px] h-[11.5px]" />
                          去分享
                        </button>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-[10px] flex items-center justify-end gap-[8px]">
                    <button
                      type="button"
                      onClick={() => onOpenOrderDetail(order.id)}
                      className="inline-flex items-center gap-[4px] h-[30px] px-[12px] rounded-full border border-[#DCDCDC] bg-white text-[#333333] text-[12px] font-medium font-sans cursor-pointer active:bg-[#F5F5F5]"
                    >
                      <QrCodeIcon className="w-[13px] h-[13px]" />
                      查看核销码
                    </button>
                    {!isVerified && (
                      <button
                        type="button"
                        onClick={() => onOpenVerifyConsole(order.verifyCode)}
                        className="inline-flex items-center gap-[4px] h-[30px] px-[12px] rounded-full border-0 bg-[#FFE11B] text-[#1A1A1A] text-[12px] font-semibold font-sans cursor-pointer active:bg-[#F0CA00]"
                      >
                        <ScanLine className="w-[13px] h-[13px]" />
                        模拟到店核销
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer quick entry */}
      <div className="bg-white border-t-[0.5px] border-[#EAEAEA] px-[14px] pt-[9px] pb-[5px] shrink-0">
        <button
          type="button"
          onClick={() => onOpenVerifyConsole()}
          className="w-full h-[38px] rounded-full border border-[#07C160] bg-[#F2FCF6] text-[#06AD56] font-sans text-[13.5px] font-semibold flex items-center justify-center gap-[6px] cursor-pointer active:bg-[#E2F8EB]"
        >
          <ScanLine className="w-[16px] h-[16px]" />
          打开商家核销台{pendingCount > 0 ? `（${pendingCount}笔待核销）` : ''}
        </button>
        <div className="home-indicator !mt-[6px] !mb-0" />
      </div>
    </section>
  );
}
