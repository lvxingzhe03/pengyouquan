import { ChevronRight, Clock, Copy, MapPin, Phone } from 'lucide-react';
import { ASSETS } from '../data/assets';
import type { OrderRecord } from '../types';
import { formatPrize } from '../utils/helpers';
import { MiniProgramNavbar, MiniProgramSubheader } from './MiniProgramHeader';
import { QrCode } from './QrCode';

interface SuccessScreenProps {
  className: string;
  order: OrderRecord | null;
  ordersCount: number;
  onRefreshQr: () => void;
  onCopyPayNo: (payNo: string) => void;
  onOpenWheel: () => void;
  onShareReward: (orderId: string) => void;
  onOpenContact: () => void;
  onInviteFriends: () => void;
  onSimulateVerify: (orderId: string) => void;
  onOpenOrdersHistory: () => void;
  onContinueShopping: () => void;
  onBackMoments: () => void;
  onOpenCapsule: () => void;
}

export function SuccessScreen({
  className,
  order,
  ordersCount,
  onRefreshQr,
  onCopyPayNo,
  onOpenWheel,
  onShareReward,
  onOpenContact,
  onInviteFriends,
  onSimulateVerify,
  onOpenOrdersHistory,
  onContinueShopping,
  onBackMoments,
  onOpenCapsule,
}: SuccessScreenProps) {
  const prizeStr =
    order && order.prizeAmount != null ? formatPrize(order.prizeAmount) : '150';
  const isVerified = order?.verifyStatus === 'verified';
  const firstLotteryIdx = order
    ? order.items.findIndex((i) => i.isLottery)
    : -1;

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-success"
      aria-label="订单详情"
    >
      <MiniProgramNavbar
        title="拼就乐"
        backLabel="返回"
        onBack={onContinueShopping}
        onOpenCapsule={onOpenCapsule}
        onClose={onBackMoments}
      />

      <MiniProgramSubheader
        title="订单详情"
        backLabel="返回菜单"
        homeLabel="首页"
        onBack={onContinueShopping}
        onHome={onOpenOrdersHistory}
      />

      <div className="flex-1 bg-[#F5F5F5] overflow-y-auto px-[10px] pt-[10px] pb-[20px]">
        {order ? (
          <>
            {/* Card 1: Verification QR Code */}
            <div className="bg-white rounded-[12px] px-[16px] pt-[18px] pb-[16px] mb-[10px] flex flex-col items-center text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-[16.5px] font-bold text-[#1A1A1A] leading-[1.35]">
                请到辣湘好门店核销后取货
              </div>
              <div className="mt-[6px] text-[14.5px] text-[#555555] tracking-[1.2px] tabular-nums">
                {order.verifyCode}
              </div>

              <div className="mt-[12px] flex items-center justify-center gap-[18px]">
                <div className="relative p-[4px] bg-white">
                  <div className={isVerified ? 'opacity-30' : ''}>
                    <QrCode
                      code={order.verifyCode}
                      cellSize={6}
                      label={`核销码 ${order.verifyCode}`}
                    />
                  </div>
                  {isVerified && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="border-[2.5px] border-[#07C160] text-[#07C160] font-bold text-[14px] tracking-[2px] px-[8px] py-[3px] rounded-[5px] bg-white/95 anim-stamp">
                        已核销
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-left">
                  <div
                    className={`text-[17px] font-bold tabular-nums ${
                      isVerified ? 'text-[#06AD56]' : 'text-[#1A1A1A]'
                    }`}
                  >
                    {isVerified ? '已核销' : '待核销'} x {order.totalQty}
                  </div>
                  {!isVerified && (
                    <button
                      type="button"
                      onClick={() => onSimulateVerify(order.id)}
                      className="mt-[8px] border-0 bg-[#FFF8CC] text-[#7D5405] text-[11.5px] font-semibold px-[10px] py-[4px] rounded-full cursor-pointer font-sans active:bg-[#FFE11B]"
                    >
                      模拟核销
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-[12px] text-[12.5px] text-[#888888] tabular-nums">
                {isVerified && order.verifiedAt
                  ? `核销时间：${order.verifiedAt}`
                  : `核销码：${order.expiresAt} 到期`}
              </div>

              <button
                type="button"
                onClick={onRefreshQr}
                className="mt-[12px] h-[30px] min-w-[92px] px-[22px] rounded-full border border-[#2F80ED] bg-white text-[#2F80ED] text-[13.5px] font-medium font-sans cursor-pointer active:bg-[#EFF6FF]"
              >
                刷新
              </button>
            </div>

            {/* Card 2: Purchased Dishes Only (No Free Gift Row) */}
            <div className="bg-white rounded-[12px] px-[14px] py-[14px] mb-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              {order.items.map((item, idx) => {
                const showLotteryLine = order.hasLottery && idx === firstLotteryIdx;
                return (
                  <div
                    key={item.key}
                    className={`flex gap-[11px] items-start ${
                      idx > 0 ? 'mt-[14px] pt-[14px] border-t-[0.5px] border-[#F0F0F0]' : ''
                    }`}
                  >
                    <img
                      src={ASSETS[item.img]}
                      alt={item.name}
                      className="w-[62px] h-[62px] rounded-[6px] object-cover shrink-0 bg-[#F4F4F4]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-[8px]">
                        <div className="flex items-center flex-wrap gap-[5px] min-w-0">
                          <span className="text-[15px] font-medium text-[#1A1A1A]">
                            {item.name}
                          </span>
                          {item.isLottery && (
                            <span className="text-[10.5px] text-[#D5A32E] border-[0.8px] border-[#E5BC50] rounded-[3px] px-[4px] leading-[1.35] whitespace-nowrap">
                              即时开奖
                            </span>
                          )}
                        </div>
                        <span className="text-[15px] font-medium text-[#1A1A1A] tabular-nums shrink-0">
                          ¥ {item.unitPrice}
                        </span>
                      </div>

                      <div className="mt-[4px] flex items-center justify-between gap-[8px] text-[12.5px] text-[#888888]">
                        <span>
                          {item.size} · {item.spice}
                        </span>
                        <span className="tabular-nums">x{item.qty}</span>
                      </div>

                      {showLotteryLine && (
                        <div className="mt-[6px] flex items-center justify-between gap-[8px] text-[13px]">
                          <span className="text-[#2F80ED] font-medium tabular-nums">
                            {order.prizeRevealed && order.prizeAmount != null
                              ? `已开奖1期 红包￥${prizeStr}`
                              : isVerified
                              ? '已核销 · 待开启转盘抽奖'
                              : '核销后自动开启转盘抽奖'}
                          </span>
                          {order.prizeRevealed ? (
                            <button
                              type="button"
                              onClick={onOpenWheel}
                              className="border-0 bg-transparent text-[#2F80ED] underline underline-offset-2 text-[13px] font-medium p-0 cursor-pointer font-sans shrink-0 active:opacity-75"
                            >
                              查看抽奖
                            </button>
                          ) : isVerified ? (
                            <button
                              type="button"
                              onClick={onOpenWheel}
                              className="border-0 bg-transparent text-[#D94B26] underline underline-offset-2 text-[13px] font-semibold p-0 cursor-pointer font-sans shrink-0 active:opacity-75"
                            >
                              立即抽奖
                            </button>
                          ) : (
                            <span className="text-[12px] text-[#999999] shrink-0">
                              待核销
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4-Button Horizontal Action Strip */}
            <div className="grid grid-cols-4 gap-[8px] mb-[10px] px-[2px]">
              <button
                type="button"
                onClick={() => onShareReward(order.id)}
                className="h-[34px] rounded-full border border-[#2F80ED] bg-white text-[#2F80ED] text-[13px] font-medium font-sans cursor-pointer active:bg-[#EFF6FF] whitespace-nowrap"
              >
                分享
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="h-[34px] rounded-full border border-[#2F80ED] bg-white text-[#2F80ED] text-[13px] font-medium font-sans cursor-pointer active:bg-[#EFF6FF] whitespace-nowrap"
              >
                客服
              </button>
              <button
                type="button"
                onClick={onContinueShopping}
                className="h-[34px] rounded-full border border-[#2F80ED] bg-white text-[#2F80ED] text-[13px] font-medium font-sans cursor-pointer active:bg-[#EFF6FF] whitespace-nowrap"
              >
                再买一单
              </button>
              <button
                type="button"
                onClick={onInviteFriends}
                className="h-[34px] rounded-full border border-[#2F80ED] bg-white text-[#2F80ED] text-[13px] font-medium font-sans cursor-pointer active:bg-[#EFF6FF] whitespace-nowrap"
              >
                邀好友买
              </button>
            </div>

            {/* Card 3: Payment & Order Metadata */}
            <div className="bg-white rounded-[12px] px-[14px] py-[14px] mb-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="text-[16px] font-bold text-[#1A1A1A] mb-[12px] tabular-nums">
                实付金额：¥ {order.totalPrice}
              </div>

              <div className="flex flex-col gap-[9px] text-[13px]">
                <div className="flex items-center justify-between gap-[8px]">
                  <span className="text-[#888888] shrink-0">支付号</span>
                  <div className="flex items-center gap-[6px] min-w-0">
                    <span className="text-[#555555] tabular-nums truncate">
                      {order.payNo}
                    </span>
                    <button
                      type="button"
                      aria-label="复制支付号"
                      onClick={() => onCopyPayNo(order.payNo)}
                      className="border-0 bg-transparent p-[2px] text-[#666666] cursor-pointer flex items-center shrink-0 active:text-[#2F80ED]"
                    >
                      <Copy className="w-[14px] h-[14px]" />
                    </button>
                  </div>
                </div>

                <MetaRow label="下单时间" value={order.createdAt} mono />
                <MetaRow label="微信昵称" value={order.wxNickname} />
                <MetaRow label="手机号码" value={order.maskedPhone} mono />
                <MetaRow label="购买数量" value={String(order.totalQty)} mono />
                <MetaRow label="订单金额" value={`¥ ${order.totalPrice}`} mono />
                <MetaRow label="支付方式" value="微信零钱" />
                <MetaRow label="实付金额" value={`¥ ${order.totalPrice}`} mono />

                {order.hasLottery && (
                  <button
                    type="button"
                    onClick={onOpenWheel}
                    className="w-full flex items-center justify-between gap-[8px] border-0 bg-transparent p-0 font-sans text-[13px] cursor-pointer active:opacity-75"
                  >
                    <span className="text-[#888888]">抽中奖品</span>
                    <span
                      className={`inline-flex items-center gap-[2px] font-semibold tabular-nums ${
                        order.prizeRevealed || isVerified
                          ? 'text-[#D94B26]'
                          : 'text-[#888888] font-medium'
                      }`}
                    >
                      {order.prizeRevealed && order.prizeAmount != null
                        ? `${prizeStr}元红包`
                        : isVerified
                        ? '点击立即抽奖'
                        : '核销后开奖'}
                      {(order.prizeRevealed || isVerified) && (
                        <ChevronRight className="w-[14px] h-[14px] text-[#B2B2B2]" />
                      )}
                    </span>
                  </button>
                )}

                <MetaRow label="就餐方式" value={order.diningMode} />
              </div>
            </div>

            {/* Card 4: Store Information */}
            <div className="bg-white rounded-[12px] px-[14px] py-[13px] mb-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-[8px]">
                <div className="text-[16px] font-bold text-[#1A1A1A]">
                  辣湘好湖南土菜
                </div>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-[4px] border-0 bg-transparent text-[#333333] text-[13.5px] font-medium p-0 cursor-pointer font-sans active:text-[#2F80ED]"
                >
                  <Phone className="w-[14px] h-[14px]" />
                  联系商家
                </button>
              </div>
              <div className="mt-[8px] flex items-center gap-[6px] text-[12.5px] text-[#888888] tabular-nums">
                <Clock className="w-[13.5px] h-[13.5px] text-[#A0A0A0] shrink-0" />
                <span>营业时间：10:30 - 22:00</span>
              </div>
              <button
                type="button"
                onClick={onOpenContact}
                className="w-full mt-[6px] flex items-center gap-[6px] text-[12.5px] text-[#888888] border-0 bg-transparent p-0 font-sans cursor-pointer text-left"
              >
                <MapPin className="w-[13.5px] h-[13.5px] text-[#A0A0A0] shrink-0" />
                <span className="truncate">
                  湖南省长沙市芙蓉区五一大道168号辣湘好门店
                </span>
              </button>
            </div>

            {/* Quiet footer link to Orders History */}
            <button
              type="button"
              onClick={onOpenOrdersHistory}
              className="w-full h-[38px] rounded-full border border-[#DCDCDC] bg-white text-[#444444] text-[13.5px] font-medium font-sans cursor-pointer active:bg-[#F0F0F0]"
            >
              查看全部订单历史{ordersCount > 0 ? `（${ordersCount}）` : ''}
            </button>
          </>
        ) : (
          <div className="bg-white rounded-[12px] p-[28px] text-center text-[#888888] text-[13.5px]">
            暂无订单信息，请返回门店重新点餐
          </div>
        )}
      </div>
    </section>
  );
}

function MetaRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-[8px]">
      <span className="text-[#888888] shrink-0">{label}</span>
      <span className={`text-[#555555] text-right ${mono ? 'tabular-nums' : ''}`}>
        {value}
      </span>
    </div>
  );
}
