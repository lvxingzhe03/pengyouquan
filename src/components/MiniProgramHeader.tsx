interface MiniProgramNavbarProps {
  title: string;
  onBack: () => void;
  onOpenCapsule: () => void;
  onClose: () => void;
  backLabel?: string;
}

export function MiniProgramNavbar({
  title,
  onBack,
  onOpenCapsule,
  onClose,
  backLabel = '返回',
}: MiniProgramNavbarProps) {
  return (
    <header className="h-[44px] shrink-0 bg-white grid grid-cols-[92px_1fr_92px] items-center px-[14px] z-10">
      <div className="flex items-center justify-start">
        <button
          type="button"
          aria-label={backLabel}
          onClick={onBack}
          className="inline-flex items-center justify-center p-1 rounded-[6px] text-[#111111] cursor-pointer active:bg-black/[0.08] transition-colors"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#111111"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>
      <div className="text-center text-[17px] font-medium text-[#111111] whitespace-nowrap truncate">
        {title}
      </div>
      <div className="mp-capsule">
        <button
          type="button"
          aria-label="小程序菜单"
          onClick={onOpenCapsule}
          className="h-full border-none bg-transparent flex items-center justify-center cursor-pointer text-[#111111] p-0 active:bg-black/[0.06]"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="#111">
            <circle cx="5" cy="12" r="2.2" />
            <circle cx="12" cy="12" r="2.2" />
            <circle cx="19" cy="12" r="2.2" />
          </svg>
        </button>
        <span className="w-[0.7px] h-[17px] bg-black/15" />
        <button
          type="button"
          aria-label="退出小程序"
          onClick={onClose}
          className="h-full border-none bg-transparent flex items-center justify-center cursor-pointer text-[#111111] p-0 active:bg-black/[0.06]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2">
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2.6" fill="#111" stroke="none" />
          </svg>
        </button>
      </div>
    </header>
  );
}

interface MiniProgramSubheaderProps {
  title: string;
  onBack: () => void;
  onHome: () => void;
  backLabel?: string;
  homeLabel?: string;
}

export function MiniProgramSubheader({
  title,
  onBack,
  onHome,
  backLabel = '返回',
  homeLabel = '首页',
}: MiniProgramSubheaderProps) {
  return (
    <div className="h-[40px] shrink-0 bg-white grid grid-cols-[44px_1fr_44px] items-center px-2">
      <button
        type="button"
        aria-label={backLabel}
        onClick={onBack}
        className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9A9A9A"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      <div className="text-center text-[17px] font-bold text-[#111111] tracking-[0.2px] whitespace-nowrap truncate">
        {title}
      </div>
      <button
        type="button"
        aria-label={homeLabel}
        onClick={onHome}
        className="inline-flex items-center justify-center p-1 rounded-[6px] cursor-pointer active:bg-black/[0.08]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#9A9A9A">
          <path d="M12 3L3 10.5H5.5V20H10V14.5H14V20H18.5V10.5H21L12 3Z" />
        </svg>
      </button>
    </div>
  );
}
