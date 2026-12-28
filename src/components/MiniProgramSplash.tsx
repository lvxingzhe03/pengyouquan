import { ASSETS } from '../data/assets';

interface MiniProgramSplashProps {
  open: boolean;
}

export function MiniProgramSplash({ open }: MiniProgramSplashProps) {
  return (
    <div
      aria-hidden={!open}
      className={`absolute inset-0 bg-white z-50 flex flex-col items-center justify-center transition-opacity duration-[220ms] ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="mp-capsule absolute top-[7px] right-[10px]">
        <button
          type="button"
          aria-label="更多"
          className="h-full border-none bg-transparent flex items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#111">
            <circle cx="5" cy="12" r="2.2" />
            <circle cx="12" cy="12" r="2.2" />
            <circle cx="19" cy="12" r="2.2" />
          </svg>
        </button>
        <span className="w-[0.7px] h-[17px] bg-black/15" />
        <button
          type="button"
          aria-label="关闭"
          className="h-full border-none bg-transparent flex items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2">
            <circle cx="12" cy="12" r="7.5" />
            <circle cx="12" cy="12" r="2.4" fill="#111" stroke="none" />
          </svg>
        </button>
      </div>
      <div className="relative w-[72px] h-[72px] flex items-center justify-center">
        <div className="absolute inset-[-5px] rounded-full border-[2.5px] border-transparent border-t-[#07C160] border-r-[#07C160]/25 anim-spin-ring" />
        <div className="w-[58px] h-[58px] rounded-full overflow-hidden border-[0.5px] border-[#EAEAEA] bg-[#F05147] flex items-center justify-center">
          <img
            src={ASSETS.pjl_avatar}
            alt="拼就乐"
            className="w-[86%] h-[86%] object-contain"
          />
        </div>
      </div>
      <div className="mt-[14px] text-[16px] font-semibold text-[#191919]">拼就乐</div>
      <div className="mt-[26px] flex gap-[6px]">
        <span className="w-[6px] h-[6px] rounded-full bg-[#D0D0D0] anim-dot-bounce" />
        <span
          className="w-[6px] h-[6px] rounded-full bg-[#D0D0D0] anim-dot-bounce"
          style={{ animationDelay: '0.16s' }}
        />
        <span
          className="w-[6px] h-[6px] rounded-full bg-[#D0D0D0] anim-dot-bounce"
          style={{ animationDelay: '0.32s' }}
        />
      </div>
    </div>
  );
}
