/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { DiscoverScreen } from './components/DiscoverScreen';
import { MiniProgramSplash } from './components/MiniProgramSplash';
import { MomentsScreen } from './components/MomentsScreen';
import { OrderScreen } from './components/OrderScreen';
import { OrdersHistoryScreen } from './components/OrdersHistoryScreen';
import { PromoH5Screen } from './components/PromoH5Screen';
import {
  CartDrawerSheet,
  InfoSheet,
  SpecSelectorSheet,
  WxPaySheet,
} from './components/Sheets';
import { StoreScreen } from './components/StoreScreen';
import { SuccessScreen } from './components/SuccessScreen';
import { VerifyConsoleScreen } from './components/VerifyConsoleScreen';
import { WheelLotteryScreen } from './components/WheelLotteryScreen';
import { ASSETS, type AssetKey } from './data/assets';
import {
  DEFAULT_SAMPLE_CART_ITEM,
  DISHES,
  RESERVE_SLOTS,
} from './data/catalog';
import type {
  CartItem,
  DemoMode,
  FulfillMode,
  InfoSheetContent,
  OrderRecord,
  ScreenId,
  SpecDraft,
} from './types';
import {
  drawLotteryPrize,
  formatExpiryDate,
  formatPrize,
  formatTimestamp,
  generatePayNo,
  generateVerifyCode,
} from './utils/helpers';
import { unlockAudio } from './utils/sound';

interface FlyDotState {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  active: boolean;
}

export default function App() {
  const [demoMode, setDemoMode] = useState<DemoMode>('demo1');
  const [screen, setScreen] = useState<ScreenId>('moments');
  const [historyStack, setHistoryStack] = useState<ScreenId[]>(['discover', 'moments']);
  const [activeCat, setActiveCat] = useState<string>('lottery');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [fulfill, setFulfill] = useState<FulfillMode>('verify');
  const [reserveIdx, setReserveIdx] = useState<number>(0);
  const [promoCode, setPromoCode] = useState<string>('');
  const [fav, setFav] = useState<boolean>(false);
  const [likes, setLikes] = useState<Record<number, boolean>>({});
  const [openPopIdx, setOpenPopIdx] = useState<number | null>(null);

  const [specDraft, setSpecDraft] = useState<SpecDraft | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState<boolean>(false);
  const [wxPayOpen, setWxPayOpen] = useState<boolean>(false);
  const [paying, setPaying] = useState<boolean>(false);
  const [pinFilledCount, setPinFilledCount] = useState<number>(0);
  const [infoSheet, setInfoSheet] = useState<InfoSheetContent>(null);
  const [lightboxAsset, setLightboxAsset] = useState<AssetKey | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [splashOpen, setSplashOpen] = useState<boolean>(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const [lotteryDrawCount, setLotteryDrawCount] = useState<number>(0);
  const [verifyPrefill, setVerifyPrefill] = useState<string>('');
  const [muted, setMuted] = useState<boolean>(false);

  const [cartBump, setCartBump] = useState<boolean>(false);
  const [flyDot, setFlyDot] = useState<FlyDotState | null>(null);

  const phoneRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [clearScheduledTimers]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 1850);
  }, []);

  const navigateTo = useCallback((target: ScreenId, isBack = false) => {
    setOpenPopIdx(null);
    setScreen(target);
    setHistoryStack((prev) => {
      if (isBack) {
        const idx = prev.lastIndexOf(target);
        if (idx >= 0) return prev.slice(0, idx + 1);
        return [target];
      }
      if (prev[prev.length - 1] === target) return prev;
      return [...prev, target];
    });
  }, []);

  const launchMiniProgram = useCallback(() => {
    setOpenPopIdx(null);
    setSplashOpen(true);
    scheduleTimer(() => {
      navigateTo('store');
      scheduleTimer(() => {
        setSplashOpen(false);
      }, 180);
    }, 520);
  }, [navigateTo, scheduleTimer]);

  const goBackFromSecondary = useCallback(
    (fallback: ScreenId) => {
      if (historyStack.length >= 2) {
        const prev = historyStack[historyStack.length - 2];
        navigateTo(prev, true);
      } else {
        navigateTo(fallback, true);
      }
    },
    [historyStack, navigateTo]
  );

  const openOrdersHistory = useCallback(() => {
    navigateTo('orders');
  }, [navigateTo]);

  const openVerifyConsole = useCallback(
    (prefillCode?: string) => {
      setVerifyPrefill(prefillCode ?? '');
      navigateTo('verify');
    },
    [navigateTo]
  );

  const triggerCartBump = useCallback(() => {
    setCartBump(true);
    scheduleTimer(() => setCartBump(false), 260);
  }, [scheduleTimer]);

  const animateFlyToCart = useCallback(() => {
    const phoneEl = phoneRef.current;
    const cartEl = document.getElementById('cart-circle');
    if (!phoneEl || !cartEl) return;
    const phoneRect = phoneEl.getBoundingClientRect();
    const cartRect = cartEl.getBoundingClientRect();
    const startX = phoneRect.width / 2 - 7;
    const startY = phoneRect.height - 120;
    const endX = cartRect.left - phoneRect.left + cartRect.width / 2 - 7;
    const endY = cartRect.top - phoneRect.top + cartRect.height / 2 - 7;
    const id = Date.now();
    setFlyDot({ id, startX, startY, dx: endX - startX, dy: endY - startY, active: false });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setFlyDot((prev) => (prev && prev.id === id ? { ...prev, active: true } : prev));
      });
    });
    scheduleTimer(() => {
      setFlyDot((prev) => (prev && prev.id === id ? null : prev));
    }, 480);
  }, [scheduleTimer]);

  const handleOpenSpec = useCallback((dishId: string) => {
    setSpecDraft({
      dishId,
      size: '份',
      spice: '微辣',
      qty: 1,
    });
  }, []);

  const handleConfirmAddToCart = useCallback(() => {
    if (!specDraft) return;
    const dish = DISHES.find((d) => d.id === specDraft.dishId);
    if (!dish) return;
    const unitPrice = dish.price + (specDraft.size === '大份' ? dish.largeExtra : 0);
    const key = `${dish.id}__${specDraft.size}__${specDraft.spice}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: Math.min(99, i.qty + specDraft.qty) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          dishId: dish.id,
          name: dish.name,
          img: dish.img,
          size: specDraft.size,
          spice: specDraft.spice,
          unitPrice,
          qty: specDraft.qty,
          isLottery: dish.isLottery,
        },
      ];
    });

    setSpecDraft(null);
    animateFlyToCart();
    triggerCartBump();
    showToast(`已加入「${dish.name}」×${specDraft.qty}`);
  }, [animateFlyToCart, showToast, specDraft, triggerCartBump]);

  const handleUpdateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleCheckout = useCallback(() => {
    if (cart.length === 0) {
      setCart([DEFAULT_SAMPLE_CART_ITEM]);
      showToast('已为您加入示例菜品：干煸基尾虾');
    }
    navigateTo('order');
  }, [cart.length, navigateTo, showToast]);

  const createPaidOrder = useCallback(
    (itemsSource: CartItem[], autoReveal = false) => {
      const items = itemsSource.map((i) => ({ ...i }));
      const totalQty = items.reduce((s, i) => s + i.qty, 0);
      const totalPrice = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
      const hasLottery = items.some((i) => i.isLottery);

      const now = new Date();
      const existingCodes = new Set(orders.map((o) => o.verifyCode));
      const verifyCode = generateVerifyCode(existingCodes);
      const id = `ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const nextDrawIndex = hasLottery ? lotteryDrawCount + 1 : null;
      const prizeResult =
        hasLottery && nextDrawIndex != null
          ? drawLotteryPrize(nextDrawIndex)
          : { prizeAmount: null, isGrandPrize: false };

      if (hasLottery && nextDrawIndex != null) {
        setLotteryDrawCount(nextDrawIndex);
      }

      const newOrder: OrderRecord = {
        id,
        payNo: generatePayNo(now),
        verifyCode,
        createdAt: formatTimestamp(now),
        expiresAt: formatExpiryDate(now),
        wxNickname: 'Tony',
        maskedPhone: '131****1779',
        diningMode:
          fulfill === 'reserve'
            ? `预约 · ${RESERVE_SLOTS[reserveIdx]}`
            : '堂食核销',
        items,
        totalQty,
        totalPrice,
        fulfill,
        reserveSlot: RESERVE_SLOTS[reserveIdx],
        promoCode: promoCode.trim(),
        verifyStatus: 'pending',
        verifiedAt: null,
        hasLottery,
        drawIndex: nextDrawIndex,
        prizeAmount: prizeResult.prizeAmount,
        isGrandPrize: prizeResult.isGrandPrize,
        prizeShared: false,
        prizeSettled: false,
        prizeRevealed: autoReveal || !hasLottery,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCurrentOrderId(id);
      setCart([]);
      setPromoCode('');

      return newOrder;
    },
    [fulfill, lotteryDrawCount, orders, promoCode, reserveIdx]
  );

  const handleOpenWxPay = useCallback(() => {
    setPinFilledCount(0);
    setPaying(false);
    setWxPayOpen(true);
  }, []);

  const handleConfirmPay = useCallback(() => {
    if (paying) return;
    unlockAudio();
    setPaying(true);
    setPinFilledCount(0);

    [1, 2, 3, 4, 5, 6].forEach((count, i) => {
      scheduleTimer(() => {
        setPinFilledCount(count);
      }, i * 85);
    });

    scheduleTimer(() => {
      setWxPayOpen(false);
      setPaying(false);
      setPinFilledCount(0);
      const source = cart.length > 0 ? cart : [DEFAULT_SAMPLE_CART_ITEM];
      const newOrder = createPaidOrder(source, false);
      navigateTo('success');
      showToast(
        newOrder.hasLottery
          ? '支付成功！请完成核销后开启转盘抽奖'
          : '支付成功！请出示核销码到店取餐'
      );
    }, 820);
  }, [cart, createPaidOrder, navigateTo, paying, scheduleTimer, showToast]);

  const handleRevealOrderPrize = useCallback(
    (orderId: string, prizeAmount: number, isGrand: boolean) => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            prizeAmount,
            isGrandPrize: isGrand,
            prizeRevealed: true,
            prizeSettled: o.verifyStatus === 'verified' && (!isGrand || o.prizeShared),
          };
        })
      );
    },
    []
  );

  const handleCopyPayNo = useCallback(
    (payNo: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payNo).catch(() => {});
      }
      showToast('支付号已复制');
    },
    [showToast]
  );

  const handleSwitchDemo = useCallback(
    (nextMode: DemoMode) => {
      clearScheduledTimers();
      setOpenPopIdx(null);
      setSpecDraft(null);
      setCartDrawerOpen(false);
      setWxPayOpen(false);
      setPaying(false);
      setPinFilledCount(0);
      setInfoSheet(null);
      setLightboxAsset(null);
      setSplashOpen(false);
      setDemoMode(nextMode);
      setHistoryStack(['discover', 'moments']);
      setScreen('moments');
    },
    [clearScheduledTimers]
  );

  const handleOpenShareSheet = useCallback((orderId: string) => {
    setInfoSheet({ kind: 'share', orderId });
  }, []);

  const handleCompleteShare = useCallback(
    (orderId: string, channel: 'friend' | 'moments') => {
      setInfoSheet(null);
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            prizeShared: true,
            prizeSettled: o.verifyStatus === 'verified' ? true : o.prizeSettled,
          };
        })
      );
      showToast(
        channel === 'friend'
          ? '已模拟分享给微信好友，奖励登记成功'
          : '已模拟分享至朋友圈，奖励登记成功'
      );
    },
    [showToast]
  );

  const handleVerifyOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target || target.verifyStatus === 'verified') return;

      const shouldLaunchWheel = target.hasLottery && !target.prizeRevealed;
      if (shouldLaunchWheel) {
        unlockAudio();
      }

      const nowStr = formatTimestamp(new Date());
      const canSettlePrize =
        target.hasLottery &&
        target.prizeRevealed &&
        (!target.isGrandPrize || target.prizeShared);

      let feedback = '核销成功！';
      if (shouldLaunchWheel) {
        feedback = '核销成功！正在为您开启转盘抽奖';
      } else if (target.hasLottery && target.prizeAmount != null) {
        feedback = canSettlePrize
          ? `核销成功，¥${formatPrize(target.prizeAmount)} 奖励已到账（演示）`
          : '核销成功！完成分享后即可领取 ¥150 大奖';
      }

      setCurrentOrderId(orderId);
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId || o.verifyStatus === 'verified') return o;
          return {
            ...o,
            verifyStatus: 'verified',
            verifiedAt: nowStr,
            prizeSettled: canSettlePrize ? true : o.prizeSettled,
          };
        })
      );
      showToast(feedback);

      if (shouldLaunchWheel) {
        scheduleTimer(() => {
          navigateTo('wheel');
        }, 480);
      }
    },
    [navigateTo, orders, scheduleTimer, showToast]
  );

  const currentOrder =
    orders.find((o) => o.id === currentOrderId) ?? orders[0] ?? null;
  const pendingVerifyCount = orders.filter((o) => o.verifyStatus === 'pending').length;
  const cartTotalPrice = cart.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);

  // Determine layer classes matching prototype slide transitions
  const getLayerClass = (id: ScreenId) => {
    if (screen === id) return 'screen-layer active';
    if (id === 'discover' && screen !== 'discover') return 'screen-layer behind';
    if (
      id === 'moments' &&
      (screen === 'promoH5' ||
        screen === 'store' ||
        screen === 'order' ||
        screen === 'wheel' ||
        screen === 'success' ||
        screen === 'orders' ||
        screen === 'verify')
    ) {
      return 'screen-layer behind';
    }
    if (
      id === 'store' &&
      (screen === 'order' ||
        screen === 'wheel' ||
        screen === 'success' ||
        screen === 'orders' ||
        screen === 'verify')
    ) {
      return 'screen-layer behind';
    }
    if (id === 'order' && screen === 'success') {
      return 'screen-layer behind';
    }
    if (id === 'success' && screen === 'wheel') {
      return 'screen-layer behind';
    }
    if (id === 'orders' && screen === 'verify') return 'screen-layer behind';
    return 'screen-layer';
  };

  return (
    <div className="stage-bg min-h-screen w-full flex flex-col items-center justify-center p-[18px] px-[14px] pb-[22px] gap-[14px]">
      {/* Demo mode switcher bar */}
      <nav
        className="demo-mode-bar flex flex-wrap items-center justify-center gap-[6px] bg-white/85 backdrop-blur-[10px] py-[6px] px-[8px] rounded-full shadow-[0_4px_20px_rgba(15,23,42,0.08)] border border-white/85 shrink-0 max-w-full"
        aria-label="演示流程切换"
      >
        {(
          [
            { id: 'demo1', label: '演示一（5000元朋友圈广告免费送）' },
            { id: 'demo2', label: '演示二（辣湘好朋友圈广告）' },
          ] as const
        ).map((item) => {
          const isActive = demoMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSwitchDemo(item.id)}
              aria-pressed={isActive}
              className={`border-0 rounded-full py-[6px] px-[14px] font-sans text-[12.5px] font-semibold cursor-pointer transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#07C160] text-white shadow-[0_2px_8px_rgba(7,193,96,0.3)]'
                  : 'bg-transparent text-[#555A64] hover:bg-black/[0.05] hover:text-[#111111]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Phone frame */}
      <div
        ref={phoneRef}
        className="phone-frame"
        onClick={() => {
          if (openPopIdx !== null) setOpenPopIdx(null);
        }}
      >
        <DiscoverScreen
          className={getLayerClass('discover')}
          demoMode={demoMode}
          pendingVerifyCount={pendingVerifyCount}
          onEnterMoments={() => navigateTo('moments')}
          onLaunchMiniProgram={launchMiniProgram}
          onOpenVerify={() => openVerifyConsole()}
          onToast={showToast}
        />

        <MomentsScreen
          className={getLayerClass('moments')}
          demoMode={demoMode}
          likes={likes}
          openPopIdx={openPopIdx}
          onBack={() => navigateTo('discover', true)}
          onOpenPromoH5={() => navigateTo('promoH5')}
          onLaunchMiniProgram={launchMiniProgram}
          onOpenAdInfo={() => setInfoSheet({ kind: 'ad', demo: demoMode })}
          onTogglePop={(idx) => setOpenPopIdx((prev) => (prev === idx ? null : idx))}
          onToggleLike={(idx) => {
            setOpenPopIdx(null);
            setLikes((prev) => ({ ...prev, [idx]: !prev[idx] }));
          }}
          onOpenLightbox={(asset) => setLightboxAsset(asset)}
          onToast={showToast}
        />

        <PromoH5Screen
          className={getLayerClass('promoH5')}
          onClose={() => navigateTo('moments', true)}
          onToast={showToast}
        />

        <StoreScreen
          className={getLayerClass('store')}
          activeCat={activeCat}
          cart={cart}
          fav={fav}
          cartBump={cartBump}
          lotteryDrawCount={lotteryDrawCount}
          onSelectCat={setActiveCat}
          onToggleFav={() => {
            setFav((prev) => {
              const next = !prev;
              showToast(next ? '已收藏「辣湘好湖南土菜」' : '已取消收藏');
              return next;
            });
          }}
          onOpenRules={() => setInfoSheet({ kind: 'rules' })}
          onOpenSpec={handleOpenSpec}
          onOpenCartDrawer={() => {
            if (cart.length === 0) {
              showToast('购物车为空，请点击「选规格」添加菜品');
              return;
            }
            setCartDrawerOpen(true);
          }}
          onCheckout={handleCheckout}
          onBack={() => navigateTo('moments', true)}
          onOpenCapsule={() => setInfoSheet({ kind: 'capsule' })}
          onClose={() => navigateTo('moments', true)}
        />

        <OrderScreen
          className={getLayerClass('order')}
          cart={cart}
          fulfill={fulfill}
          reserveSlot={RESERVE_SLOTS[reserveIdx]}
          promoCode={promoCode}
          onSetFulfill={setFulfill}
          onCycleReserve={() => {
            setReserveIdx((prev) => {
              const next = (prev + 1) % RESERVE_SLOTS.length;
              showToast(`已切换预约时间：${RESERVE_SLOTS[next]}`);
              return next;
            });
          }}
          onChangePromo={setPromoCode}
          onCouponClick={() => showToast('当前订单暂不满足优惠券使用条件')}
          onSubmitOrder={handleOpenWxPay}
          onBack={() => navigateTo('store', true)}
          onOpenCapsule={() => setInfoSheet({ kind: 'capsule' })}
          onClose={() => navigateTo('moments', true)}
        />

        <WheelLotteryScreen
          className={`${getLayerClass('wheel')} modal-slide`}
          isActive={screen === 'wheel'}
          order={currentOrder}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRevealOrderPrize={handleRevealOrderPrize}
          onViewOrderDetail={() => navigateTo('success')}
          onShareReward={handleOpenShareSheet}
          onWithdraw={(_orderId, amount) => {
            showToast(`演示模式：已申请提现 ¥${formatPrize(amount)} 至微信零钱`);
            navigateTo('success');
          }}
        />

        <SuccessScreen
          className={getLayerClass('success')}
          order={currentOrder}
          ordersCount={orders.length}
          onRefreshQr={() => showToast('核销码状态已刷新')}
          onCopyPayNo={handleCopyPayNo}
          onOpenWheel={() => {
            if (currentOrder?.verifyStatus === 'verified' || currentOrder?.prizeRevealed) {
              navigateTo('wheel');
            } else {
              showToast('请先完成核销码核销后参与转盘抽奖');
            }
          }}
          onShareReward={handleOpenShareSheet}
          onOpenContact={() => setInfoSheet({ kind: 'contact' })}
          onInviteFriends={() => showToast('已模拟生成邀请链接，好友下单同享福利')}
          onSimulateVerify={(orderId) => handleVerifyOrder(orderId)}
          onOpenOrdersHistory={openOrdersHistory}
          onContinueShopping={() => navigateTo('store', true)}
          onBackMoments={() => navigateTo('moments', true)}
          onOpenCapsule={() => setInfoSheet({ kind: 'capsule' })}
        />

        <OrdersHistoryScreen
          className={getLayerClass('orders')}
          orders={orders}
          lotteryDrawCount={lotteryDrawCount}
          onBack={() => goBackFromSecondary('store')}
          onHome={() => navigateTo('store', true)}
          onOpenCapsule={() => setInfoSheet({ kind: 'capsule' })}
          onClose={() => navigateTo('moments', true)}
          onOpenOrderDetail={(orderId) => setInfoSheet({ kind: 'orderDetail', orderId })}
          onOpenVerifyConsole={openVerifyConsole}
          onShareReward={handleOpenShareSheet}
          onGoStore={() => navigateTo('store', true)}
        />

        <VerifyConsoleScreen
          className={getLayerClass('verify')}
          orders={orders}
          initialCode={verifyPrefill}
          onBack={() => goBackFromSecondary('orders')}
          onHome={() => navigateTo('store', true)}
          onOpenCapsule={() => setInfoSheet({ kind: 'capsule' })}
          onClose={() => navigateTo('moments', true)}
          onConfirmVerify={handleVerifyOrder}
          onShareReward={handleOpenShareSheet}
          onOpenOrdersHistory={openOrdersHistory}
        />

        <MiniProgramSplash open={splashOpen} />

        {/* Sheets */}
        <SpecSelectorSheet
          draft={specDraft}
          onClose={() => setSpecDraft(null)}
          onChangeDraft={setSpecDraft}
          onConfirmAdd={handleConfirmAddToCart}
        />

        <CartDrawerSheet
          open={cartDrawerOpen}
          cart={cart}
          onClose={() => setCartDrawerOpen(false)}
          onClear={() => {
            setCart([]);
            setCartDrawerOpen(false);
            showToast('购物车已清空');
          }}
          onUpdateQty={handleUpdateCartQty}
          onGoOrder={handleCheckout}
        />

        <WxPaySheet
          open={wxPayOpen}
          amount={cartTotalPrice}
          paying={paying}
          pinFilledCount={pinFilledCount}
          onClose={() => setWxPayOpen(false)}
          onConfirmPay={handleConfirmPay}
        />

        <InfoSheet
          content={infoSheet}
          orders={orders}
          pendingVerifyCount={pendingVerifyCount}
          onClose={() => setInfoSheet(null)}
          onToast={showToast}
          onOpenOrdersHistory={openOrdersHistory}
          onOpenVerifyConsole={openVerifyConsole}
          onBackMoments={() => navigateTo('moments', true)}
          onCompleteShare={handleCompleteShare}
        />

        {/* Toast */}
        <div
          role="status"
          aria-live="polite"
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white text-[13.5px] leading-[1.45] py-[10px] px-[18px] rounded-[8px] max-w-[80%] text-center pointer-events-none z-[70] transition-all duration-[180ms] ${
            toast ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.94]'
          }`}
        >
          {toast}
        </div>

        {/* Lightbox */}
        <div
          onClick={() => setLightboxAsset(null)}
          className={`absolute inset-0 bg-black/[0.92] z-[60] flex items-center justify-center p-[20px] transition-opacity duration-200 ${
            lightboxAsset ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {lightboxAsset && (
            <img
              src={ASSETS[lightboxAsset]}
              alt="大图预览"
              className="max-w-full max-h-[82%] rounded-[4px] object-contain"
            />
          )}
        </div>

        {/* Fly-to-cart particle */}
        {flyDot && (
          <div
            className="fly-dot"
            style={{
              left: `${flyDot.startX}px`,
              top: `${flyDot.startY}px`,
              transform: flyDot.active
                ? `translate(${flyDot.dx}px, ${flyDot.dy}px) scale(0.45)`
                : 'translate(0, 0) scale(1)',
              opacity: flyDot.active ? 0.45 : 1,
            }}
          />
        )}
      </div>
    </div>
  );
}
