import { useState } from 'react';
import { ASSETS } from '../data/assets';
import type { CartItem, FulfillMode } from '../types';
import { MiniProgramNavbar, MiniProgramSubheader } from './MiniProgramHeader';

interface OrderScreenProps {
  className: string;
  cart: CartItem[];
  fulfill: FulfillMode;
  reserveSlot: string;
  promoCode: string;
  onSetFulfill: (mode: FulfillMode) => void;
  onCycleReserve: () => void;
  onChangePromo: (val: string) => void;
  onCouponClick: () => void;
  onSubmitOrder: () => void;
  onBack: () => void;
  onOpenCapsule: () => void;
  onClose: () => void;
}

export function OrderScreen({
  className,
  cart,
  fulfill,
  reserveSlot,
  promoCode,
  onSetFulfill,
  onCycleReserve,
  onChangePromo,
  onCouponClick,
  onSubmitOrder,
  onBack,
  onOpenCapsule,
  onClose,
}: OrderScreenProps) {
  const [alertDismissed, setAlertDismissed] = useState(false);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const hasLottery = cart.some((item) => item.isLottery);

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-order"
      aria-label="订单详情"
    >
      <MiniProgramNavbar
        title="拼就乐"
        backLabel="返回"
        onBack={onBack}
        onOpenCapsule={onOpenCapsule}
        onClose={onClose}
      />

      <MiniProgramSubheader
        title="订单详情"
        backLabel="返回菜单"
        homeLabel="回到点餐页"
        onBack={onBack}
        onHome={onBack}
      />

      {hasLottery && !alertDismissed && (
        <div className="bg-[#FFF1F0] border-b border-[#F04848] py-[9px] px-[14px] flex items-center justify-between gap-[8px] shrink-0">
          <div className="flex items-center gap-[7px] text-[13px] text-[#E03131] leading-[1.3]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="#E62020" className="shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="7" x2="12" y2="13.2" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="12" cy="16.8" r="1.4" fill="#FFFFFF" />
            </svg>
            <span>由于抽奖原因，参加抽奖的菜品不能退单</span>
          </div>
          <button
            type="button"
            aria-label="关闭提醒"
            onClick={() => setAlertDismissed(true)}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.06]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#333333" strokeWidth="1.8" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>
      )}

      <div className="flex-1 bg-[#F5F5F5] overflow-y-auto pt-[10px] px-[12px] pb-[20px]">
        {/* Store & items card */}
        <div className="bg-white rounded-[10px] p-[14px] mb-[10px]">
          <div className="flex items-start justify-between gap-[10px]">
            <div>
              <div className="text-[16px] font-bold text-[#1A1A1A]">辣湘好湖南土菜</div>
              <div className="mt-[5px] text-[12.5px] text-[#888888]">
                {fulfill === 'verify'
                  ? '订单生成核销码，随时到店核销取货'
                  : '预约到店时段，到店出示核销码优先出餐'}
              </div>
            </div>
            <div className="inline-flex bg-[#F0F0F0] rounded-full p-[2px] shrink-0">
              <button
                type="button"
                onClick={() => onSetFulfill('verify')}
                className={`border-0 font-sans text-[12.5px] py-[4px] px-[11px] rounded-full cursor-pointer transition-all ${
                  fulfill === 'verify'
                    ? 'bg-[#FFE11B] text-[#1A1A1A] font-semibold'
                    : 'bg-transparent text-[#888888] font-medium'
                }`}
              >
                核销
              </button>
              <button
                type="button"
                onClick={() => onSetFulfill('reserve')}
                className={`border-0 font-sans text-[12.5px] py-[4px] px-[11px] rounded-full cursor-pointer transition-all ${
                  fulfill === 'reserve'
                    ? 'bg-[#FFE11B] text-[#1A1A1A] font-semibold'
                    : 'bg-transparent text-[#888888] font-medium'
                }`}
              >
                预约
              </button>
            </div>
          </div>

          {fulfill === 'reserve' && (
            <button
              type="button"
              onClick={onCycleReserve}
              className="w-full mt-[10px] py-[8px] px-[10px] bg-[#FAFAFA] rounded-[6px] flex items-center justify-between text-[13px] text-[#333333] cursor-pointer border-0 font-sans"
            >
              <span>预计到店时间</span>
              <span className="text-[#1A1A1A] font-semibold">{reserveSlot} ›</span>
            </button>
          )}

          <div className="h-[0.5px] bg-[#EFEFEF] my-[12px]" />

          <div>
            {cart.map((item, idx) => (
              <div
                key={item.key}
                className={`flex gap-[10px] items-start ${idx > 0 ? 'mt-[12px]' : ''}`}
              >
                <img
                  src={ASSETS[item.img]}
                  alt={item.name}
                  className="w-[56px] h-[56px] rounded-[6px] object-cover shrink-0 bg-[#F4F4F4]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-[5px]">
                    <span className="text-[15px] font-medium text-[#1A1A1A]">
                      {item.name}
                    </span>
                    {item.isLottery && (
                      <span className="text-[11px] text-[#D5A32E] border-[0.8px] border-[#E5BC50] rounded-[3px] px-[4px] leading-[1.4] whitespace-nowrap">
                        即时开奖
                      </span>
                    )}
                  </div>
                  <div className="mt-[5px] text-[12.5px] text-[#888888]">
                    {item.size} · {item.spice}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[15px] font-medium text-[#1A1A1A] tabular-nums">
                    ¥{item.unitPrice}
                  </div>
                  <div className="mt-[5px] text-[12.5px] text-[#888888] tabular-nums">
                    ×{item.qty}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Promo card */}
        <div className="bg-white rounded-[10px] p-[14px] mb-[10px]">
          <div className="flex items-center gap-[8px]">
            <label
              htmlFor="promo-input"
              className="text-[14.5px] font-bold text-[#1A1A1A] whitespace-nowrap"
            >
              推广码（非必填）
            </label>
            <input
              id="promo-input"
              type="text"
              value={promoCode}
              onChange={(e) => onChangePromo(e.target.value)}
              placeholder="如有推广人，可填推广码"
              className="border-0 outline-none flex-1 text-[14px] font-sans text-[#1A1A1A] bg-transparent min-w-0 placeholder:text-[#B2B2B2]"
            />
          </div>
        </div>

        {/* Summary card */}
        <div className="bg-white rounded-[10px] p-[14px] mb-[10px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[24px]">
              <span className="text-[14.5px] font-bold text-[#1A1A1A]">商品总价</span>
              <span className="text-[13px] text-[#888888] tabular-nums">
                共{totalQty}件商品
              </span>
            </div>
            <span className="text-[15px] font-semibold text-[#1A1A1A] tabular-nums">
              ¥{totalPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={onCouponClick}
            className="w-full mt-[16px] flex items-center justify-between cursor-pointer bg-transparent border-0 p-0 font-sans"
          >
            <span className="flex items-center gap-[6px] text-[14.5px] font-bold text-[#1A1A1A] whitespace-nowrap">
              <svg width="18" height="16" viewBox="0 0 24 20" fill="#EF4444">
                <path d="M2 3C2 1.9 2.9 1 4 1H20C21.1 1 22 1.9 22 3V7.2C20.6 7.5 19.6 8.6 19.6 10C19.6 11.4 20.6 12.5 22 12.8V17C22 18.1 21.1 19 20 19H4C2.9 19 2 18.1 2 17V12.8C3.4 12.5 4.4 11.4 4.4 10C4.4 8.6 3.4 7.5 2 7.2V3Z" />
                <rect x="8" y="6.2" width="8" height="1.6" rx="0.8" fill="#FFFFFF" />
                <rect x="8" y="12.2" width="8" height="1.6" rx="0.8" fill="#FFFFFF" />
              </svg>
              优惠券
            </span>
            <span className="flex items-center gap-[4px] text-[12.5px] text-[#888888]">
              不满足使用条件，暂无可用优惠券
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#BDBDBD"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <polyline points="9 6 15 12 9 18" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      {/* Bottom sticky bar */}
      <div className="bg-[#E9E9E9] shrink-0 pb-[5px] z-[10]">
        <div className="h-[58px] px-[14px] flex items-center justify-between">
          <div>
            <div className="text-[16px] font-bold text-[#1A1A1A] leading-[1.25] tabular-nums">
              总价 ¥ {totalPrice}
            </div>
            {hasLottery && (
              <div className="text-[12px] text-[#666666] mt-[2px]">
                小奖最少抽得￥1
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onSubmitOrder}
            className="appearance-none border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[15px] font-semibold h-[40px] min-w-[118px] px-[22px] rounded-full cursor-pointer transition-all active:bg-[#F0CA00] active:scale-[0.97]"
          >
            提交订单
          </button>
        </div>
        <div className="home-indicator !mt-[2px] !mb-0 !bg-[#8A8A8A]" />
      </div>
    </section>
  );
}
