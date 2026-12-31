import type { DemoMode } from '../types';

interface DiscoverScreenProps {
  className: string;
  demoMode: DemoMode;
  pendingVerifyCount: number;
  onEnterMoments: () => void;
  onLaunchMiniProgram: () => void;
  onOpenVerify: () => void;
  onToast: (msg: string) => void;
}

export function DiscoverScreen({
  className,
  demoMode,
  pendingVerifyCount,
  onEnterMoments,
  onLaunchMiniProgram,
  onOpenVerify,
  onToast,
}: DiscoverScreenProps) {
  const isDemo1 = demoMode === 'demo1';
  return (
    <section className={className} aria-label="微信发现页">
      <header className="h-[48px] shrink-0 bg-[#EDEDED] grid grid-cols-[76px_1fr_76px] items-center px-[12px] relative z-10">
        <div />
        <div className="text-center text-[17px] font-medium text-[#191919] tracking-[0.2px] whitespace-nowrap">
          发现
        </div>
        <div className="flex items-center justify-end gap-[16px]">
          <button
            type="button"
            aria-label="搜索"
            onClick={() => onToast('演示流程：请点击下方「朋友圈」')}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#191919"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="16.2" y1="16.2" x2="21" y2="21" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="更多"
            onClick={() => onToast('演示流程：请点击下方「朋友圈」')}
            className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#191919"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="9.5" />
              <line x1="12" y1="7.5" x2="12" y2="16.5" />
              <line x1="7.5" y1="12" x2="16.5" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex-1 bg-[#EDEDED] overflow-y-auto overflow-x-hidden">
        <div className="bg-white mb-[8px]">
          <button
            type="button"
            onClick={onEnterMoments}
            className="pulse-guide w-full h-[55px] px-[16px] flex items-center justify-between cursor-pointer bg-white hover:bg-[#F5F5F5] active:bg-[#F5F5F5] transition-colors text-left"
          >
            <span className="flex items-center gap-[15px]">
              <svg width="24" height="24" viewBox="0 0 36 36">
                <g transform="translate(18,18)">
                  <circle r="15" fill="none" stroke="#EAEAEA" strokeWidth="0.4" />
                  <path d="M-2,-14 A14,14 0 0,1 10,-9.8 L2.5,-2.5 Z" fill="#F65B5B" />
                  <path d="M10.8,-8.8 A14,14 0 0,1 14,2 L3.5,2 Z" fill="#FFA22D" />
                  <path d="M13.6,3.4 A14,14 0 0,1 8.8,10.8 L2,3.2 Z" fill="#FFD32A" />
                  <path d="M7.6,11.6 A14,14 0 0,1 -3,13.6 L-1.5,3.5 Z" fill="#7DD835" />
                  <path d="M-4.3,13.3 A14,14 0 0,1 -11.8,7.4 L-3.2,1.8 Z" fill="#18C16A" />
                  <path d="M-12.5,6.2 A14,14 0 0,1 -13.6,-4.2 L-3.4,-1.2 Z" fill="#25B5E8" />
                  <path d="M-13.2,-5.5 A14,14 0 0,1 -7.2,-12 L-1.8,-3.2 Z" fill="#4D7DF8" />
                  <path d="M-6,-12.6 A14,14 0 0,1 -3.2,-13.6 L-1,-3.5 Z" fill="#9A5BF5" />
                  <polygon points="0,-5.4 3.8,-3.8 5.4,0 3.8,3.8 0,5.4 -3.8,3.8 -5.4,0 -3.8,-3.8" fill="#FFFFFF" />
                </g>
              </svg>
              <span className="text-[16px] text-[#191919] font-normal">朋友圈</span>
            </span>
            <ChevronRight />
          </button>
        </div>

        <div className="bg-white mb-[8px]">
          <button
            type="button"
            onClick={() => onToast('演示流程：请点击上方「朋友圈」查看广告')}
            className="w-full h-[55px] px-[16px] flex items-center justify-between cursor-pointer bg-white hover:bg-[#F5F5F5] active:bg-[#F5F5F5] transition-colors text-left"
          >
            <span className="flex items-center gap-[15px]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12C4 7.5 6.8 6 8.8 8.2L12 12L15.2 8.2C17.2 6 20 7.5 20 12C20 16.5 17.2 18 15.2 15.8L12 12L8.8 15.8C6.8 18 4 16.5 4 12Z"
                  stroke="#F7A734"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-[16px] text-[#191919] font-normal">视频号</span>
            </span>
            <ChevronRight />
          </button>
        </div>

        <div className="bg-white mb-[8px]">
          <button
            type="button"
            onClick={() =>
              isDemo1 ? onToast('演示一：请点击上方「朋友圈」查看活动') : onOpenVerify()
            }
            className="w-full h-[55px] px-[16px] flex items-center justify-between cursor-pointer bg-white hover:bg-[#F5F5F5] active:bg-[#F5F5F5] transition-colors text-left"
          >
            <span className="flex items-center gap-[15px]">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#3196F3"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7.5C4 6.1 5.1 5 6.5 5H10.5L12 7.5L10.5 10H6.5C5.1 10 4 8.9 4 7.5Z" />
                <path d="M20 16.5C20 17.9 18.9 19 17.5 19H13.5L12 16.5L13.5 14H17.5C18.9 14 20 15.1 20 16.5Z" />
                <path d="M12 7.5H16.5C17.9 7.5 19 8.6 19 10V11" />
                <path d="M12 16.5H7.5C6.1 16.5 5 15.4 5 14V13" />
              </svg>
              <span className="text-[16px] text-[#191919] font-normal">扫一扫</span>
            </span>
            <span className="flex items-center gap-2">
              {!isDemo1 && pendingVerifyCount > 0 && (
                <span className="text-[12px] text-[#888888] tabular-nums">
                  {pendingVerifyCount}笔待核销
                </span>
              )}
              <ChevronRight />
            </span>
          </button>
        </div>

        <div className="bg-white mb-[8px]">
          <button
            type="button"
            onClick={() =>
              isDemo1 ? onToast('演示一：请点击上方「朋友圈」查看活动') : onLaunchMiniProgram()
            }
            className="w-full h-[55px] px-[16px] flex items-center justify-between cursor-pointer bg-white hover:bg-[#F5F5F5] active:bg-[#F5F5F5] transition-colors text-left"
          >
            <span className="flex items-center gap-[15px]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9.6" stroke="#7062E8" strokeWidth="1.6" />
                <path
                  d="M12.7 8.4C14 7.3 15.8 8 15.8 9.8C15.8 11.4 14.3 12 13.1 12L10.9 12C9.7 12 8.2 12.6 8.2 14.2C8.2 16 10 16.7 11.3 15.6"
                  stroke="#7062E8"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[16px] text-[#191919] font-normal">小程序</span>
            </span>
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* Bottom Tab Bar */}
      <nav
        className="shrink-0 bg-[#F7F7F7] border-t-[0.5px] border-[#DCDCDC] flex flex-col pt-[6px] pb-[6px]"
        aria-label="微信底栏"
      >
        <div className="grid grid-cols-4 h-[46px] items-center">
          <button
            type="button"
            onClick={() => onToast('演示流程：请点击「朋友圈」')}
            className="flex flex-col items-center justify-center gap-[3px] cursor-pointer text-[#191919] text-[11px] bg-transparent border-none py-[2px]"
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M12 4.5C7 4.5 3 7.7 3 11.6C3 13.8 4.2 15.7 6.2 17L5.4 19.7L8.4 18.2C9.5 18.5 10.7 18.7 12 18.7C17 18.7 21 15.5 21 11.6C21 7.7 17 4.5 12 4.5Z" />
            </svg>
            <span>微信</span>
          </button>
          <button
            type="button"
            onClick={() => onToast('演示流程：请点击「朋友圈」')}
            className="flex flex-col items-center justify-center gap-[3px] cursor-pointer text-[#191919] text-[11px] bg-transparent border-none py-[2px]"
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9.5" cy="8.5" r="3.4" />
              <path d="M3.5 19C3.5 15.8 6.2 13.6 9.5 13.6C12.8 13.6 15.5 15.8 15.5 19" />
              <line x1="16" y1="8.5" x2="20.5" y2="8.5" />
              <line x1="16" y1="11.5" x2="20.5" y2="11.5" />
              <line x1="16" y1="14.5" x2="19.5" y2="14.5" />
            </svg>
            <span>通讯录</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center justify-center gap-[3px] cursor-pointer text-[#07C160] text-[11px] bg-transparent border-none py-[2px]"
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.5" fill="#07C160" />
              <path d="M15.8 8.2L13.4 13.4L8.2 15.8L10.6 10.6L15.8 8.2Z" fill="#FFFFFF" />
            </svg>
            <span>发现</span>
          </button>
          <button
            type="button"
            onClick={() => onToast('演示流程：请点击「朋友圈」')}
            className="flex flex-col items-center justify-center gap-[3px] cursor-pointer text-[#191919] text-[11px] bg-transparent border-none py-[2px]"
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8.5" r="3.6" />
              <path d="M5 19.2C5 15.8 8.1 13.5 12 13.5C15.9 13.5 19 15.8 19 19.2" />
            </svg>
            <span>我</span>
          </button>
        </div>
        <div className="home-indicator" />
      </nav>
    </section>
  );
}

function ChevronRight() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#BDBDBD"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 6 15 12 9 18" />
    </svg>
  );
}
