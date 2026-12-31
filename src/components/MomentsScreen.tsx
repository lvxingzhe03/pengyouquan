import { ASSETS, type AssetKey } from '../data/assets';
import type { DemoMode } from '../types';

const DEMO1_AD_HERO_URL = '/assets/aistudio/___c756e22e.jpg';

interface MomentsScreenProps {
  className: string;
  demoMode: DemoMode;
  likes: Record<number, boolean>;
  openPopIdx: number | null;
  onBack: () => void;
  onOpenPromoH5: () => void;
  onLaunchMiniProgram: () => void;
  onOpenAdInfo: () => void;
  onTogglePop: (idx: number) => void;
  onToggleLike: (idx: number) => void;
  onOpenLightbox: (asset: AssetKey) => void;
  onToast: (msg: string) => void;
}

export function MomentsScreen({
  className,
  demoMode,
  likes,
  openPopIdx,
  onBack,
  onOpenPromoH5,
  onLaunchMiniProgram,
  onOpenAdInfo,
  onTogglePop,
  onToggleLike,
  onOpenLightbox,
  onToast,
}: MomentsScreenProps) {
  const isDemo1 = demoMode === 'demo1';
  const handleAdClick = isDemo1 ? onOpenPromoH5 : onLaunchMiniProgram;
  return (
    <section className={className} aria-label="微信朋友圈">
      <header className="h-[48px] shrink-0 bg-[#EDEDED] grid grid-cols-[76px_1fr_76px] items-center px-[12px] relative z-10">
        <div className="flex items-center justify-start">
          <button
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#191919"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>
        <div className="text-center text-[17px] font-medium text-[#191919] tracking-[0.2px] whitespace-nowrap">
          朋友圈
        </div>
        <div className="flex items-center justify-end">
          <button
            type="button"
            aria-label="拍照"
            onClick={() => onToast('演示模式：请点击第一个「拼就乐」广告')}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#191919" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8L9.5 4.5H14.5L16 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z" />
              <circle cx="12" cy="13" r="3.4" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex-1 bg-white overflow-y-auto">
        {/* Item 1: 拼就乐 广告 (演示一: 贺新春H5落地页 / 演示二: 辣湘好小程序) */}
        <article className="flex gap-[11px] pt-[14px] px-[14px] pb-[13px] border-b-[0.5px] border-[#F0F0F0] relative">
          <div
            onClick={handleAdClick}
            className="w-[42px] h-[42px] shrink-0 rounded-[6px] overflow-hidden bg-transparent cursor-pointer"
          >
            <img src={ASSETS.pjl_avatar} alt="拼就乐" className="w-full h-full object-contain block" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span
                onClick={handleAdClick}
                className="text-[15.5px] font-medium text-[#576B95] cursor-pointer leading-[1.3]"
              >
                拼就乐
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAdInfo();
                }}
                className="border-none bg-[#F5F5F5] active:bg-[#EAEAEA] text-[#999999] text-[11.5px] px-[7px] py-[2px] rounded-[4px] inline-flex items-center gap-[2px] cursor-pointer"
              >
                广告
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            {isDemo1 ? (
              <div
                onClick={onOpenPromoH5}
                className="pulse-guide mt-[8px] bg-[#F7F7F7] active:bg-[#F2F2F2] active:scale-[0.992] rounded-[6px] overflow-hidden border-[0.5px] border-[#ECECEC] cursor-pointer transition-transform duration-150 group"
              >
                <div className="p-[8px] pb-0">
                  <div className="relative w-full aspect-[16/9] rounded-[5px] overflow-hidden bg-[#FFCE85]">
                    <img
                      src={DEMO1_AD_HERO_URL}
                      alt="祝餐饮老板们年行大运 贺新春2027 5000元朋友圈广告免费送"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                </div>
                <div className="pt-[10px] px-[10px] pb-[9px] text-[15px] leading-[1.44] text-[#191919]">
                  2027贺新春！5000元朋友圈广告免费送
                  <br />
                  扶持1000家深圳餐饮门店0元入驻获客！
                </div>
                <div className="px-[10px] pb-[10px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPromoH5();
                    }}
                    className="w-full h-[36px] border-none rounded-[4px] bg-white group-hover:bg-[#F9FFF9] active:bg-[#EAF8EE] text-[#07C160] text-[14px] font-medium cursor-pointer flex items-center justify-center shadow-[0_1px_1px_rgba(0,0,0,0.03)] transition-colors"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={onLaunchMiniProgram}
                className="pulse-guide mt-[8px] bg-[#F7F7F7] active:bg-[#F2F2F2] active:scale-[0.992] rounded-[6px] overflow-hidden border-[0.5px] border-[#ECECEC] cursor-pointer transition-transform duration-150 group"
              >
                <div className="p-[8px] pb-0">
                  <div className="relative w-full aspect-[956/540] rounded-[5px] overflow-hidden bg-[#3B281E]">
                    <img
                      src={ASSETS.ad_hero}
                      alt="辣湘好湖南土菜招牌菜"
                      className="w-full h-full object-cover block"
                    />
                    {/* Soft warm top-left scrim for badge legibility without dimming the dishes */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_56%_at_16%_14%,rgba(28,6,0,0.68)_0%,rgba(28,6,0,0.28)_55%,transparent_85%)]"
                    />
                    {/* Clean Red Packet Icon + 150元 Overlay */}
                    <div
                      aria-label="红包150元"
                      className="pointer-events-none absolute top-[8px] left-[9px] flex items-center gap-[5px] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                    >
                      <svg
                        width="24"
                        height="30"
                        viewBox="0 0 28 35"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0 block"
                      >
                        <rect x="0" y="0" width="28" height="35" rx="4" fill="#E5222C" />
                        <path
                          d="M0 4C0 1.79086 1.79086 0 4 0H24C26.2091 0 28 1.79086 28 4V11C23.5 15.2 18.4 17.2 14 17.2C9.6 17.2 4.5 15.2 0 11V4Z"
                          fill="#C9151E"
                        />
                        <path
                          d="M0 11C4.5 15.2 9.6 17.2 14 17.2C18.4 17.2 23.5 15.2 28 11"
                          stroke="#FFD43B"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                        <circle cx="14" cy="17" r="4.8" fill="#FFD43B" />
                        <text
                          x="14"
                          y="19.6"
                          textAnchor="middle"
                          fill="#B81D13"
                          fontSize="7"
                          fontWeight="900"
                          fontFamily="sans-serif"
                        >
                          ¥
                        </text>
                      </svg>
                      <div className="flex items-baseline leading-none">
                        <span className="text-[24px] font-black tracking-[-0.5px] text-transparent bg-clip-text bg-gradient-to-b from-[#FFFBE6] via-[#FFE066] to-[#FFA900] tabular-nums drop-shadow-[0_1.5px_2px_rgba(120,20,0,0.85)]">
                          150
                        </span>
                        <span className="ml-[1px] text-[12px] font-extrabold text-[#FFE066] drop-shadow-[0_1.5px_2px_rgba(120,20,0,0.9)]">
                          元
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-[10px] px-[10px] pb-[9px] text-[15px] leading-[1.44] text-[#191919]">
                  辣湘好湖南土菜，点餐促销菜品抽大奖
                  <br />
                  150元，自动开奖，人人有奖！
                </div>
                <div className="px-[10px] pb-[10px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLaunchMiniProgram();
                    }}
                    className="w-full h-[36px] border-none rounded-[4px] bg-white group-hover:bg-[#F9FFF9] active:bg-[#EAF8EE] text-[#07C160] text-[14px] font-medium cursor-pointer flex items-center justify-center shadow-[0_1px_1px_rgba(0,0,0,0.03)] transition-colors"
                  >
                    立即购买
                  </button>
                </div>
                <div className="px-[10px] py-[8px] border-t-[0.5px] border-[#EAEAEA] flex items-center gap-[8px] text-[12px]">
                  <span className="inline-flex items-center gap-[3px] text-[#999999]">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#999999"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    小程序
                  </span>
                  <span className="inline-flex items-center gap-[3px] text-[#07C160] font-medium">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="#07C160">
                      <path d="M12 2L4 5.5V11.2C4 16.4 7.4 21 12 22.4C16.6 21 20 16.4 20 11.2V5.5L12 2Z" />
                      <text
                        x="12"
                        y="15.8"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="sans-serif"
                      >
                        P
                      </text>
                    </svg>
                    交易保障
                  </span>
                </div>
              </div>
            )}

            <MomentFooter
              time="14分钟前"
              liked={Boolean(likes[0])}
              popOpen={openPopIdx === 0}
              onTogglePop={() => onTogglePop(0)}
              onToggleLike={() => onToggleLike(0)}
              onComment={() => onToast('评论功能已模拟')}
            />
          </div>
        </article>

        {/* Item 2: 瑞弘优选 */}
        <article className="flex gap-[11px] pt-[14px] px-[14px] pb-[13px] border-b-[0.5px] border-[#F0F0F0] relative">
          <div className="w-[42px] h-[42px] shrink-0 rounded-full border-[0.5px] border-[#ECECEC] overflow-hidden bg-[#F5F5F5]">
            <img src={ASSETS.rh_avatar} alt="瑞弘优选" className="w-full h-full object-cover block" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15.5px] font-medium text-[#576B95] leading-[1.3]">瑞弘优选</div>
            <div className="mt-[5px] text-[15px] leading-[1.48] text-[#191919] whitespace-pre-line">
              {'小巧精致～温暖生活\n小熊创意小家电系列'}
            </div>
            <div
              onClick={() => onOpenLightbox('rh_img')}
              className="mt-[8px] w-[98px] rounded-[2px] overflow-hidden cursor-pointer border-[0.5px] border-[#EFEFEF]"
            >
              <img src={ASSETS.rh_img} alt="小熊创意小家电系列" className="w-full block" />
            </div>
            <MomentFooter
              time="4小时前"
              liked={Boolean(likes[1])}
              popOpen={openPopIdx === 1}
              onTogglePop={() => onTogglePop(1)}
              onToggleLike={() => onToggleLike(1)}
              onComment={() => onToast('评论功能已模拟')}
            />
          </div>
        </article>

        {/* Item 3: 牙膏厂(加工定制) */}
        <article className="flex gap-[11px] pt-[14px] px-[14px] pb-[13px] border-b-[0.5px] border-[#F0F0F0] relative">
          <div className="w-[42px] h-[42px] shrink-0 rounded-full border-[0.5px] border-[#ECECEC] overflow-hidden bg-[#F5F5F5]">
            <img
              src={ASSETS.yg_avatar}
              alt="牙膏厂(加工定制)"
              className="w-full h-full object-cover block"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15.5px] font-medium text-[#576B95] leading-[1.3]">
              牙膏厂(加工定制)
            </div>
            <div className="mt-[5px] text-[15px] leading-[1.48] text-[#191919]">安排发货</div>
            <div
              onClick={() => onOpenLightbox('yg_img')}
              className="mt-[8px] w-[178px] rounded-[2px] overflow-hidden cursor-pointer"
            >
              <img src={ASSETS.yg_img} alt="安排发货" className="w-full block" />
            </div>
            <MomentFooter
              time="12分钟前"
              liked={Boolean(likes[2])}
              popOpen={openPopIdx === 2}
              onTogglePop={() => onTogglePop(2)}
              onToggleLike={() => onToggleLike(2)}
              onComment={() => onToast('评论功能已模拟')}
            />
          </div>
        </article>
      </div>
    </section>
  );
}

interface MomentFooterProps {
  time: string;
  liked: boolean;
  popOpen: boolean;
  onTogglePop: () => void;
  onToggleLike: () => void;
  onComment: () => void;
}

function MomentFooter({
  time,
  liked,
  popOpen,
  onTogglePop,
  onToggleLike,
  onComment,
}: MomentFooterProps) {
  return (
    <>
      <div className="mt-[10px] flex items-center justify-between relative">
        <span className="text-[12px] text-[#B2B2B2]">{time}</span>
        <div className={`moment-action-pop ${popOpen ? 'open' : ''}`}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike();
            }}
            className="border-none bg-transparent text-white text-[12px] px-[12px] py-[6px] cursor-pointer whitespace-nowrap"
          >
            {liked ? '取消' : '赞'}
          </button>
          <span className="w-[0.5px] h-[16px] bg-white/25" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onComment();
            }}
            className="border-none bg-transparent text-white text-[12px] px-[12px] py-[6px] cursor-pointer whitespace-nowrap"
          >
            评论
          </button>
        </div>
        <button
          type="button"
          aria-label="互动"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePop();
          }}
          className="border-none bg-[#F5F5F5] rounded-[4px] w-[32px] h-[20px] inline-flex items-center justify-center gap-[4px] cursor-pointer"
        >
          <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#576B95] block" />
          <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#576B95] block" />
        </button>
      </div>
      {liked && (
        <div className="mt-[8px] bg-[#F7F7F7] rounded-[4px] py-[5px] px-[8px] text-[13px] text-[#576B95] flex items-center gap-[5px]">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#576B95" strokeWidth="2">
            <path d="M12 21s-7-4.5-9-9C1.5 8 4 5 7 5c1.8 0 3.3 1 5 2.8C13.7 6 15.2 5 17 5c3 0 5.5 3 4 7-2 4.5-9 9-9 9z" />
          </svg>
          <span>我</span>
        </div>
      )}
    </>
  );
}
