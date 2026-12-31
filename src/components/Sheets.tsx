import { CheckCircle2, Clock } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { DISHES, SIZES, SPICES } from '../data/catalog';
import type { CartItem, InfoSheetContent, OrderRecord, SpecDraft } from '../types';
import { formatPrize } from '../utils/helpers';
import { QrCode } from './QrCode';

/* ==================== SPEC SELECTOR SHEET ==================== */
interface SpecSelectorSheetProps {
  draft: SpecDraft | null;
  onClose: () => void;
  onChangeDraft: (next: SpecDraft) => void;
  onConfirmAdd: () => void;
}

export function SpecSelectorSheet({
  draft,
  onClose,
  onChangeDraft,
  onConfirmAdd,
}: SpecSelectorSheetProps) {
  const dish = draft ? DISHES.find((d) => d.id === draft.dishId) ?? null : null;
  const unitPrice =
    dish && draft ? dish.price + (draft.size === '大份' ? dish.largeExtra : 0) : 0;

  return (
    <div
      className={`sheet-backdrop ${draft && dish ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        {draft && dish && (
          <>
            <div className="flex items-start justify-between gap-[12px] pb-[12px] border-b-[0.5px] border-[#EFEFEF]">
              <div className="flex gap-[12px] items-center min-w-0">
                <img
                  src={ASSETS[dish.img]}
                  alt={dish.name}
                  className="w-[72px] h-[72px] rounded-[8px] object-cover shrink-0 bg-[#F4F4F4]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-[6px] flex-wrap">
                    <span className="text-[16px] font-bold text-[#1A1A1A]">
                      {dish.name}
                    </span>
                    <span
                      className={
                        dish.isLottery
                          ? 'text-[11px] text-[#D5A32E] border-[0.8px] border-[#E5BC50] rounded-[3px] px-[4px] leading-[1.4] whitespace-nowrap'
                          : 'text-[11px] text-[#888888] border-[0.7px] border-[#BBBBBB] rounded-[3px] px-[4px] whitespace-nowrap'
                      }
                    >
                      {dish.isLottery ? '即时开奖' : '不参与抽奖'}
                    </span>
                  </div>
                  <div className="text-[12.5px] text-[#888888] mt-[4px]">
                    已选：{draft.size} / {draft.spice}
                  </div>
                  <div className="text-[18px] font-bold text-[#D94B26] mt-[6px] tabular-nums">
                    ¥ {unitPrice}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="关闭"
                onClick={onClose}
                className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.06]"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round">
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>

            <div className="mt-[16px]">
              <div className="text-[13.5px] font-semibold text-[#333333] mb-[9px]">份量</div>
              <div className="flex flex-wrap gap-[9px]">
                {SIZES.map((size) => {
                  const active = draft.size === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onChangeDraft({ ...draft, size })}
                      className={`border font-sans text-[13px] py-[6px] px-[15px] rounded-[6px] cursor-pointer transition-all ${
                        active
                          ? 'border-[#E5B900] bg-[#FFF8CC] text-[#1A1A1A] font-semibold'
                          : 'border-[#E5E5E5] bg-[#F6F6F6] text-[#333333]'
                      }`}
                    >
                      {size === '大份' ? `大份 (+¥${dish.largeExtra})` : '份'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-[16px]">
              <div className="text-[13.5px] font-semibold text-[#333333] mb-[9px]">辣度</div>
              <div className="flex flex-wrap gap-[9px]">
                {SPICES.map((spice) => {
                  const active = draft.spice === spice;
                  return (
                    <button
                      key={spice}
                      type="button"
                      onClick={() => onChangeDraft({ ...draft, spice })}
                      className={`border font-sans text-[13px] py-[6px] px-[15px] rounded-[6px] cursor-pointer transition-all ${
                        active
                          ? 'border-[#E5B900] bg-[#FFF8CC] text-[#1A1A1A] font-semibold'
                          : 'border-[#E5E5E5] bg-[#F6F6F6] text-[#333333]'
                      }`}
                    >
                      {spice}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-[18px] flex items-center justify-between">
              <span className="text-[13.5px] font-semibold text-[#333333]">购买数量</span>
              <div className="inline-flex items-center gap-[10px]">
                <button
                  type="button"
                  onClick={() => onChangeDraft({ ...draft, qty: Math.max(1, draft.qty - 1) })}
                  className="w-[26px] h-[26px] rounded-full border border-[#DCDCDC] bg-white text-[#333333] text-[16px] leading-none flex items-center justify-center cursor-pointer p-0"
                >
                  −
                </button>
                <span className="min-w-[20px] text-center font-semibold text-[15px] tabular-nums">
                  {draft.qty}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeDraft({ ...draft, qty: Math.min(20, draft.qty + 1) })}
                  className="w-[26px] h-[26px] rounded-full border border-[#FFE11B] bg-[#FFE11B] text-[#1A1A1A] text-[16px] font-bold leading-none flex items-center justify-center cursor-pointer p-0"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onConfirmAdd}
              className="mt-[20px] w-full h-[42px] border-0 rounded-full bg-[#FFE11B] text-[#1A1A1A] font-sans text-[15px] font-bold cursor-pointer active:bg-[#F0CA00]"
            >
              加入购物车
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ==================== CART DRAWER SHEET ==================== */
interface CartDrawerSheetProps {
  open: boolean;
  cart: CartItem[];
  onClose: () => void;
  onClear: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onGoOrder: () => void;
}

export function CartDrawerSheet({
  open,
  cart,
  onClose,
  onClear,
  onUpdateQty,
  onGoOrder,
}: CartDrawerSheetProps) {
  return (
    <div
      className={`sheet-backdrop ${open ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="flex items-center justify-between gap-[12px] pb-[12px] border-b-[0.5px] border-[#EFEFEF]">
          <span className="text-[15.5px] font-bold text-[#1A1A1A]">已选菜品</span>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-[4px] border-0 bg-transparent text-[12.5px] text-[#888888] cursor-pointer p-1 font-sans active:bg-black/[0.06] rounded-[6px]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
            清空购物车
          </button>
        </div>

        <div>
          {cart.length === 0 ? (
            <div className="text-center text-[#999999] py-[24px] text-[13.5px]">
              购物车还是空的
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-[10px] py-[12px] border-b-[0.5px] border-[#F0F0F0] last:border-b-0"
              >
                <div className="flex items-center gap-[10px] min-w-0">
                  <img
                    src={ASSETS[item.img]}
                    alt={item.name}
                    className="w-[46px] h-[46px] rounded-[6px] object-cover shrink-0 bg-[#F4F4F4]"
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#1A1A1A] truncate">
                      {item.name}
                    </div>
                    <div className="text-[12px] text-[#888888] mt-[2px]">
                      {item.size} · {item.spice}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-[10px] shrink-0">
                  <span className="text-[14px] font-bold text-[#D94B26] tabular-nums">
                    ¥{item.unitPrice * item.qty}
                  </span>
                  <div className="inline-flex items-center gap-[10px]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, -1)}
                      className="w-[26px] h-[26px] rounded-full border border-[#DCDCDC] bg-white text-[#333333] text-[16px] leading-none flex items-center justify-center cursor-pointer p-0"
                    >
                      −
                    </button>
                    <span className="min-w-[16px] text-center text-[13.5px] font-semibold tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, 1)}
                      className="w-[26px] h-[26px] rounded-full border border-[#FFE11B] bg-[#FFE11B] text-[#1A1A1A] text-[16px] font-bold leading-none flex items-center justify-center cursor-pointer p-0"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onGoOrder();
          }}
          className="mt-[20px] w-full h-[42px] border-0 rounded-full bg-[#FFE11B] text-[#1A1A1A] font-sans text-[15px] font-bold cursor-pointer active:bg-[#F0CA00]"
        >
          去结算
        </button>
      </div>
    </div>
  );
}

/* ==================== WECHAT PAY SHEET ==================== */
interface WxPaySheetProps {
  open: boolean;
  amount: number;
  paying: boolean;
  pinFilledCount: number;
  onClose: () => void;
  onConfirmPay: () => void;
}

export function WxPaySheet({
  open,
  amount,
  paying,
  pinFilledCount,
  onClose,
  onConfirmPay,
}: WxPaySheetProps) {
  return (
    <div
      className={`sheet-backdrop ${open ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !paying) onClose();
      }}
    >
      <div
        className={`bg-white pt-[14px] px-[18px] pb-[22px] rounded-t-[16px] w-full transition-transform duration-[260ms] ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="grid grid-cols-[32px_1fr_32px] items-center text-center pb-[12px] border-b-[0.5px] border-[#EFEFEF]">
          <button
            type="button"
            aria-label="取消支付"
            disabled={paying}
            onClick={onClose}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.06] disabled:opacity-40"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
          <span className="text-[16px] font-semibold text-[#191919]">微信支付</span>
          <span />
        </div>

        <div className="text-center mt-[16px] text-[14px] text-[#333333]">
          拼就乐 · 辣湘好湖南土菜
        </div>
        <div className="text-center mt-[6px] text-[36px] font-bold text-[#111111] tabular-nums tracking-[-0.5px]">
          ¥{amount.toFixed(2)}
        </div>

        <div className="mt-[18px] py-[12px] border-y-[0.5px] border-[#EFEFEF] flex items-center justify-between text-[14px] text-[#333333]">
          <span className="text-[#666666]">付款方式</span>
          <span className="inline-flex items-center gap-[6px] font-medium">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#F5A623">
              <circle cx="12" cy="12" r="10" />
              <text x="12" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                ¥
              </text>
            </svg>
            零钱（模拟余额 ¥2,688.00）
          </span>
        </div>

        <div
          className="mt-[18px] grid grid-cols-6 border border-[#DCDCDC] rounded-[6px] overflow-hidden h-[44px]"
          aria-label="支付密码输入进度"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center justify-center border-r border-[#EFEFEF] last:border-r-0"
            >
              <span
                className={`w-[10px] h-[10px] rounded-full bg-[#191919] transition-opacity duration-150 ${
                  i < pinFilledCount ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={paying}
          onClick={onConfirmPay}
          className={`mt-[18px] w-full h-[42px] border-0 rounded-[8px] bg-[#07C160] text-white font-sans text-[15.5px] font-semibold cursor-pointer active:bg-[#06AD56] ${
            paying ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          {paying ? '正在安全支付...' : '确认支付'}
        </button>
        <div className="mt-[10px] text-center text-[11.5px] text-[#999999]">
          模拟演示环境 · 不会产生任何真实扣款
        </div>
      </div>
    </div>
  );
}

/* ==================== INFO SHEET ==================== */
interface InfoSheetProps {
  content: InfoSheetContent;
  orders: OrderRecord[];
  pendingVerifyCount: number;
  onClose: () => void;
  onToast: (msg: string) => void;
  onOpenOrdersHistory: () => void;
  onOpenVerifyConsole: (prefillCode?: string) => void;
  onBackMoments: () => void;
  onCompleteShare: (orderId: string, channel: 'friend' | 'moments') => void;
}

export function InfoSheet({
  content,
  orders,
  pendingVerifyCount,
  onClose,
  onToast,
  onOpenOrdersHistory,
  onOpenVerifyConsole,
  onBackMoments,
  onCompleteShare,
}: InfoSheetProps) {
  let title = '';
  if (content?.kind === 'ad') title = '关于此广告';
  if (content?.kind === 'rules') title = '抽奖规则说明';
  if (content?.kind === 'capsule') title = '拼就乐';
  if (content?.kind === 'share') title = '分享领取奖励';
  if (content?.kind === 'orderDetail') title = '订单核销详情';
  if (content?.kind === 'contact') title = '联系商家';

  const detailOrder =
    content?.kind === 'orderDetail'
      ? orders.find((o) => o.id === content.orderId) ?? null
      : null;

  return (
    <div
      className={`sheet-backdrop ${content ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="flex items-center justify-between gap-[12px] pb-[12px] border-b-[0.5px] border-[#EFEFEF]">
          <span className="text-[15.5px] font-bold text-[#1A1A1A]">{title}</span>
          <button
            type="button"
            aria-label="关闭"
            onClick={onClose}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.06]"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="pt-[12px] text-[13.5px] leading-[1.7] text-[#444444]">
          {content?.kind === 'ad' && (
            <>
              <p className="m-0">
                本条朋友圈推广由 <strong>拼就乐平台</strong> 投放（本页面为 1:1 交互演示）。
              </p>
              <div className="mt-[10px] p-[10px] bg-[#F7F7F7] rounded-[8px] text-[12.5px] text-[#666666]">
                {content.demo === 'demo1' ? (
                  <>
                    <div>广告主：深圳市云客信息技术有限公司</div>
                    <div>推广内容：拼就乐 2027贺新春 · 5000元朋友圈广告免费送</div>
                    <div>落地路径：微信朋友圈广告 → H5活动落地页</div>
                  </>
                ) : (
                  <>
                    <div>广告主：拼就乐本地生活</div>
                    <div>推广内容：辣湘好湖南土菜 · 核销后自动开奖活动</div>
                    <div>落地路径：微信朋友圈广告 → 拼就乐小程序</div>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onToast('已模拟隐藏该类广告');
                }}
                className="mt-[14px] w-full h-[40px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[14px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
              >
                不感兴趣
              </button>
            </>
          )}

          {content?.kind === 'rules' && (
            <ul className="m-0 pl-[18px]">
              <li>
                <strong>下单必中奖</strong>：购买「抽奖」分类或带有「即时开奖」标识的促销菜品，完成核销码核销后自动开启转盘抽奖。
              </li>
              <li>
                <strong>10单保底大奖</strong>：每10笔抽奖订单必有1单中得 <strong>150元</strong> 大奖，其余为1元起现金小奖。
              </li>
              <li>
                <strong>不退单说明</strong>：因涉及抽奖权益，参加抽奖的菜品支付后不支持退单。
              </li>
              <li>
                <strong>领奖要求</strong>：完成核销即可开启转盘抽奖；大奖需完成好友或朋友圈分享登记，小奖开奖后自动到账（模拟演示）。
              </li>
            </ul>
          )}

          {content?.kind === 'capsule' && (
            <div className="flex flex-col gap-[8px]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrdersHistory();
                }}
                className="w-full h-[40px] border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[14px] font-semibold rounded-full cursor-pointer active:bg-[#F0CA00]"
              >
                我的订单（{orders.length}）
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVerifyConsole();
                }}
                className="w-full h-[40px] border border-[#07C160] bg-[#F2FCF6] text-[#06AD56] font-sans text-[14px] font-semibold rounded-full cursor-pointer active:bg-[#E2F8EB]"
              >
                商家核销台{pendingVerifyCount > 0 ? `（${pendingVerifyCount}笔待核销）` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onToast('已模拟转发给朋友');
                }}
                className="w-full h-[40px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[14px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
              >
                转发给朋友
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onToast('已添加到我的小程序');
                }}
                className="w-full h-[40px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[14px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
              >
                添加到我的小程序
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBackMoments();
                }}
                className="w-full h-[40px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[14px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
              >
                返回微信朋友圈
              </button>
            </div>
          )}

          {content?.kind === 'share' && (
            <>
              <p className="m-0">
                根据规则「<strong>大奖需分享</strong>」，请选择分享渠道以完成奖励登记（模拟演示，不会真正发送）：
              </p>
              <div className="flex gap-[10px] mt-[14px]">
                <button
                  type="button"
                  onClick={() => onCompleteShare(content.orderId, 'friend')}
                  className="flex-1 h-[38px] border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[13.5px] font-semibold rounded-full cursor-pointer active:bg-[#F0CA00]"
                >
                  转发给微信好友
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteShare(content.orderId, 'moments')}
                  className="flex-1 h-[38px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[13.5px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
                >
                  分享到朋友圈
                </button>
              </div>
            </>
          )}

          {content?.kind === 'orderDetail' && detailOrder && (
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-[5px] text-[12.5px] font-semibold px-[10px] py-[3px] rounded-full mb-[8px] bg-[#F5F5F5] text-[#444444]">
                {detailOrder.verifyStatus === 'verified' ? (
                  <>
                    <CheckCircle2 className="w-[14px] h-[14px] text-[#07C160]" />
                    <span className="text-[#06AD56]">已核销</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-[14px] h-[14px] text-[#B76E00]" />
                    <span className="text-[#B76E00]">
                      {detailOrder.fulfill === 'reserve'
                        ? `待核销 · 预约 ${detailOrder.reserveSlot}`
                        : '待核销'}
                    </span>
                  </>
                )}
              </div>

              <div className="text-[24px] font-bold tracking-[3px] text-[#1A1A1A] tabular-nums">
                {detailOrder.verifyCode}
              </div>

              <div className="relative my-[10px] p-[8px] border border-[#EAEAEA] rounded-[8px] bg-white">
                <div className={detailOrder.verifyStatus === 'verified' ? 'opacity-30' : ''}>
                  <QrCode code={detailOrder.verifyCode} cellSize={6} label="订单核销二维码" />
                </div>
                {detailOrder.verifyStatus === 'verified' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="border-[2.5px] border-[#07C160] text-[#07C160] font-bold text-[15px] tracking-[2px] px-[10px] py-[4px] rounded-[6px] bg-white/90 anim-stamp">
                      已核销
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full text-left bg-[#F8F8F8] rounded-[8px] p-[10px] text-[12.5px] text-[#555555] flex flex-col gap-[4px]">
                <div className="flex justify-between">
                  <span>订单金额</span>
                  <span className="font-semibold text-[#1A1A1A] tabular-nums">
                    ¥{detailOrder.totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>菜品明细</span>
                  <span className="text-right max-w-[200px] truncate">
                    {detailOrder.items.map((i) => `${i.name}×${i.qty}`).join('、')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>下单时间</span>
                  <span className="tabular-nums">{detailOrder.createdAt}</span>
                </div>
                {detailOrder.verifiedAt && (
                  <div className="flex justify-between">
                    <span>核销时间</span>
                    <span className="tabular-nums text-[#06AD56]">{detailOrder.verifiedAt}</span>
                  </div>
                )}
                {detailOrder.hasLottery && (
                  <div className="flex justify-between">
                    <span>抽奖结果</span>
                    <span className="font-semibold text-[#D93025] tabular-nums">
                      {detailOrder.prizeRevealed && detailOrder.prizeAmount != null ? (
                        <>
                          {detailOrder.isGrandPrize ? '大奖 ' : '小奖 '}¥
                          {formatPrize(detailOrder.prizeAmount)}
                          {detailOrder.prizeSettled ? '（已到账）' : ''}
                        </>
                      ) : (
                        <span className="text-[#888888] font-medium">
                          {detailOrder.verifyStatus === 'verified'
                            ? '已核销 · 待开启抽奖'
                            : '核销后开启转盘抽奖'}
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </div>

              {detailOrder.verifyStatus === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVerifyConsole(detailOrder.verifyCode);
                  }}
                  className="mt-[14px] w-full h-[40px] border-0 bg-[#FFE11B] text-[#1A1A1A] font-sans text-[14px] font-bold rounded-full cursor-pointer active:bg-[#F0CA00]"
                >
                  前往核销台模拟核销
                </button>
              )}
            </div>
          )}

          {content?.kind === 'contact' && (
            <div className="flex flex-col gap-[10px]">
              <div className="bg-[#F7F7F7] rounded-[10px] p-[12px] text-[13px] text-[#444444] flex flex-col gap-[6px]">
                <div className="text-[15px] font-bold text-[#1A1A1A]">
                  辣湘好湖南土菜（五一广场店）
                </div>
                <div className="tabular-nums">联系电话：0731-8866 1520</div>
                <div className="tabular-nums">营业时间：10:30 - 22:00（全年无休）</div>
                <div>门店地址：湖南省长沙市芙蓉区五一大道168号辣湘好门店</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onToast('演示模式：已模拟拨打商家电话 0731-8866 1520');
                }}
                className="w-full h-[40px] border-0 bg-[#07C160] text-white font-sans text-[14px] font-semibold rounded-full cursor-pointer active:bg-[#06AD56]"
              >
                模拟拨打电话
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onToast('演示模式：已为您转接在线客服');
                }}
                className="w-full h-[38px] border border-[#DCDCDC] bg-white text-[#333333] font-sans text-[13.5px] font-medium rounded-full cursor-pointer active:bg-[#F5F5F5]"
              >
                联系在线客服
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
