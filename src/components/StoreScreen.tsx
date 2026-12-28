import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/assets';
import { CATEGORIES, DISHES } from '../data/catalog';
import type { CartItem } from '../types';
import { MiniProgramNavbar, MiniProgramSubheader } from './MiniProgramHeader';

interface StoreScreenProps {
  className: string;
  activeCat: string;
  cart: CartItem[];
  fav: boolean;
  cartBump: boolean;
  lotteryDrawCount: number;
  onSelectCat: (catId: string) => void;
  onToggleFav: () => void;
  onOpenRules: () => void;
  onOpenSpec: (dishId: string) => void;
  onOpenCartDrawer: () => void;
  onCheckout: () => void;
  onBack: () => void;
  onOpenCapsule: () => void;
  onClose: () => void;
}

export function StoreScreen({
  className,
  activeCat,
  cart,
  fav,
  cartBump,
  lotteryDrawCount,
  onSelectCat,
  onToggleFav,
  onOpenRules,
  onOpenSpec,
  onOpenCartDrawer,
  onCheckout,
  onBack,
  onOpenCapsule,
  onClose,
}: StoreScreenProps) {
  const [detailOpen, setDetailOpen] = useState(false);
  const menuMainRef = useRef<HTMLElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const manualScrollUntil = useRef<number>(0);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

  const catQty = (catId: string) => {
    const dishIds = DISHES.filter((d) => d.cat === catId).map((d) => d.id);
    return cart
      .filter((item) => dishIds.includes(item.dishId))
      .reduce((sum, item) => sum + item.qty, 0);
  };

  const dishQty = (dishId: string) =>
    cart
      .filter((item) => item.dishId === dishId)
      .reduce((sum, item) => sum + item.qty, 0);

  const handleSelectCat = (catId: string) => {
    onSelectCat(catId);
    const target = sectionRefs.current[catId];
    if (target) {
      manualScrollUntil.current = Date.now() + 500;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const el = menuMainRef.current;
    if (!el) return;
    const onScroll = () => {
      if (Date.now() < manualScrollUntil.current) return;
      const top = el.getBoundingClientRect().top + 88;
      let current = activeCat;
      for (const cat of CATEGORIES) {
        const sec = sectionRefs.current[cat.id];
        if (sec && sec.getBoundingClientRect().top <= top) {
          current = cat.id;
        }
      }
      if (current !== activeCat) {
        onSelectCat(current);
      }
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [activeCat, onSelectCat]);

  const remainToGrand = 10 - (lotteryDrawCount % 10);

  return (
    <section
      className={`screen-layer modal-slide ${className}`}
      id="screen-store"
      aria-label="辣湘好湖南土菜小程序"
    >
      <MiniProgramNavbar
        title="拼就乐"
        backLabel="返回朋友圈"
        onBack={onBack}
        onOpenCapsule={onOpenCapsule}
        onClose={onClose}
      />

      <MiniProgramSubheader
        title="辣湘好湖南土菜"
        backLabel="返回"
        homeLabel="首页"
        onBack={onBack}
        onHome={onClose}
      />

      {/* Store card */}
      <div className="bg-white px-[14px] pt-[4px] pb-[2px] shrink-0">
        <div className="text-[18px] font-bold text-[#1A1A1A] leading-[1.3]">
          辣湘好湖南土菜
        </div>
        <div className="mt-[6px] flex items-center justify-between text-[12.5px]">
          <div className="inline-flex items-center gap-[2px] text-[#F04E23] font-semibold text-[13px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="#F04E23">
                <path d="M12 2l2.9 6.2L22 9.2l-5 4.8 1.2 6.8L12 17.5 5.8 20.8 7 14 2 9.2l7.1-1L12 2z" />
              </svg>
            ))}
            <span className="ml-[2px]">5.0</span>
          </div>
          <div className="text-[#555555] text-[12.5px] inline-flex items-center gap-[6px]">
            <span>已售356</span>
            <span className="text-[#CFCFCF]">|</span>
            <span>正在计算...</span>
          </div>
        </div>

        <div className="mt-[8px] flex items-center justify-between gap-[8px]">
          <div className="flex flex-wrap gap-[6px]">
            {['抽奖菜品不退单', '美味实惠', '环境好', '湘菜馆'].map((tag) => (
              <span
                key={tag}
                className="text-[11px] text-[#555555] border-[0.7px] border-[#999999] rounded-[3px] px-[5px] py-[1px] leading-[1.35] whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </div>
          <button
            type="button"
            aria-label="收藏店铺"
            onClick={onToggleFav}
            className={`border-0 bg-transparent cursor-pointer p-[2px] flex items-center shrink-0 transition-colors ${
              fav ? 'text-[#F59E0B]' : 'text-[#444444]'
            }`}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill={fav ? '#F59E0B' : 'none'}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            >
              <path d="M12 3l2.7 5.8L21 9.7l-4.5 4.4 1.1 6.3L12 17.4 6.4 20.4l1.1-6.3L3 9.7l6.3-.9L12 3z" />
            </svg>
          </button>
        </div>

        <div className="mt-[9px] rounded-[8px] overflow-hidden w-full aspect-[460/147] bg-[#1B281B]">
          <img
            src={ASSETS.store_banner}
            alt="辣湘好湖南土菜横幅"
            className="w-full h-full object-cover block"
          />
        </div>

        <div
          className={`store-expand-detail text-[12px] text-[#666666] leading-[1.65] ${
            detailOpen ? 'open' : ''
          }`}
        >
          <div>营业时间：10:30 - 22:00（午市/晚市均可核销）</div>
          <div>门店特色：湘西土菜现炒，促销菜品下单自动开奖，大奖150元</div>
          <div>
            服务保障：拼就乐平台交易保障 · 到店出示核销码即取（再抽{remainToGrand}单必中150元）
          </div>
        </div>

        <button
          type="button"
          aria-label="展开门店详情"
          onClick={() => setDetailOpen((v) => !v)}
          className="w-full h-[22px] border-0 bg-transparent flex items-center justify-center text-[#A0A0A0] cursor-pointer"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className={`transition-transform duration-200 ${detailOpen ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      {/* Two-column ordering layout */}
      <div className="flex-1 min-h-0 flex border-t-[0.5px] border-[#EAEAEA] bg-white overflow-hidden">
        <aside className="w-[82px] shrink-0 bg-[#F5F5F5] overflow-y-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const count = catQty(cat.id);
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCat(cat.id)}
                className={`w-full font-sans text-[13px] leading-[1.35] py-[13px] px-[6px] text-center cursor-pointer block relative whitespace-pre-line transition-colors ${
                  active
                    ? 'bg-white text-[#111111] font-bold border border-[#333333] border-r-white z-[2]'
                    : 'bg-transparent text-[#444444] border border-transparent'
                }`}
              >
                {cat.label}
                {count > 0 && (
                  <span className="absolute top-[5px] right-[5px] min-w-[15px] h-[15px] px-[4px] rounded-full bg-[#E62020] text-white text-[10px] leading-[15px] font-semibold tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <main
          ref={menuMainRef}
          className="flex-1 min-w-0 overflow-y-auto bg-white pb-[18px] scroll-smooth"
        >
          <div className="bg-[#FDF6DA] text-[#9C731D] text-[12px] leading-[1.45] py-[7px] px-[10px]">
            促销菜品下单必中奖 抽奖菜品不退单 大奖需分享
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={onOpenRules}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onOpenRules();
            }}
            className="mx-[10px] mt-[10px] mb-[8px] border-[0.9px] border-[#4A4A4A] rounded-[6px] py-[6px] px-[9px] flex items-center justify-between text-[12px] text-[#1A1A1A] cursor-pointer bg-white active:bg-[#FAFAFA]"
          >
            <span>
              10单必有1单中大奖<span className="text-[#D93F2B] font-semibold">150</span>元
            </span>
            <span>
              小奖<span className="text-[#D93F2B] font-semibold">1</span>元起
            </span>
          </div>

          {CATEGORIES.map((cat) => {
            const catDishes = DISHES.filter((d) => d.cat === cat.id);
            return (
              <div
                key={cat.id}
                ref={(node) => {
                  sectionRefs.current[cat.id] = node;
                }}
              >
                {cat.sectionTitle && (
                  <div className="pt-[10px] px-[12px] pb-[6px] text-[14px] font-bold text-[#1A1A1A]">
                    {cat.sectionTitle}
                  </div>
                )}
                {catDishes.map((dish) => {
                  const qty = dishQty(dish.id);
                  const shouldPulse = totalQty === 0 && dish.id === 'shrimp';
                  return (
                    <div key={dish.id} className="flex gap-[10px] px-[10px] pt-[8px] pb-[12px] items-stretch">
                      <div className="w-[96px] h-[96px] shrink-0 rounded-[8px] overflow-hidden bg-[#F4F4F4]">
                        <img
                          src={ASSETS[dish.img]}
                          alt={dish.name}
                          className="w-full h-full object-cover block"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-[2px]">
                        <div>
                          <div className="flex items-start justify-between gap-[4px]">
                            <div className="text-[15px] font-bold text-[#1A1A1A] leading-[1.3]">
                              {dish.name}
                            </div>
                            {!dish.isLottery ? (
                              <span className="text-[11px] text-[#888888] border-[0.7px] border-[#BBBBBB] rounded-[3px] px-[4px] whitespace-nowrap shrink-0 mt-[1px]">
                                不参与抽奖
                              </span>
                            ) : !dish.hideBadgeInMenu ? (
                              <span className="text-[11px] text-[#C99116] border-[0.7px] border-[#E5BC50] bg-[#FFFDF3] rounded-[3px] px-[4px] whitespace-nowrap shrink-0 mt-[1px]">
                                即时开奖
                              </span>
                            ) : null}
                          </div>
                          {dish.sub && (
                            <div className="text-[11.5px] text-[#999999] mt-[3px]">
                              {dish.sub}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-[8px]">
                          <div className="text-[16px] font-bold text-[#D94B26] tabular-nums">
                            ¥ {dish.price}
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenSpec(dish.id)}
                            className={`relative appearance-none border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[12.5px] font-semibold py-[5px] px-[12px] rounded-full cursor-pointer whitespace-nowrap transition-transform active:scale-[0.94] active:bg-[#F2CE00] ${
                              shouldPulse ? 'pulse-guide' : ''
                            }`}
                          >
                            选规格
                            {qty > 0 && (
                              <span className="absolute -top-[6px] -right-[4px] min-w-[17px] h-[17px] px-[4px] rounded-full bg-[#E62020] text-white text-[10px] leading-[17px] font-bold border-[1.5px] border-white tabular-nums">
                                {qty}
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </main>
      </div>

      {/* Bottom cart bar */}
      <div className="h-[58px] shrink-0 bg-white border-t-[0.5px] border-[#EAEAEA] shadow-[0_-2px_10px_rgba(0,0,0,0.04)] px-[14px] flex items-center justify-between z-[12]">
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenCartDrawer}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenCartDrawer();
          }}
          className="flex items-center gap-[10px] cursor-pointer"
        >
          <div
            id="cart-circle"
            className={`relative w-[44px] h-[44px] rounded-full bg-[#333333] text-white flex items-center justify-center transition-transform duration-[180ms] ${
              cartBump ? 'scale-[1.16]' : 'scale-100'
            }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9.5" cy="19.5" r="1.4" fill="#FFFFFF" stroke="none" />
              <circle cx="17.5" cy="19.5" r="1.4" fill="#FFFFFF" stroke="none" />
              <path d="M3 4.5H5.8L7.9 15.2C8.1 16 8.8 16.5 9.6 16.5H17.8C18.6 16.5 19.3 15.9 19.5 15.1L21 8.2H6.6" />
            </svg>
            {totalQty > 0 && (
              <span className="absolute -top-[2px] -right-[2px] min-w-[18px] h-[18px] px-[5px] rounded-full bg-[#E62020] text-white text-[11px] font-bold leading-[15px] flex items-center justify-center border-[1.5px] border-white tabular-nums">
                {totalQty}
              </span>
            )}
          </div>
          <div className="text-[18px] font-bold text-[#1A1A1A] tabular-nums">
            ¥ {totalPrice}
          </div>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          className="appearance-none border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[15px] font-semibold h-[38px] min-w-[108px] px-[22px] rounded-full cursor-pointer transition-all active:bg-[#F0CA00] active:scale-[0.97]"
        >
          结算
        </button>
      </div>
      <div className="home-indicator !mb-[5px] !mt-0" />
    </section>
  );
}
