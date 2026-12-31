import { ArrowLeft, MoreHorizontal, Share2, X } from 'lucide-react';

const PROMO_H5_POSTER_URL = '/assets/aistudio/____47c03d20.jpg';

interface PromoH5ScreenProps {
  className: string;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function PromoH5Screen({
  className,
  onClose,
  onToast,
}: PromoH5ScreenProps) {
  const handleShare = () => {
    onToast('已模拟转发「5000元朋友圈广告免费送」活动给好友');
  };

  const handleMore = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onToast('已模拟复制活动链接');
  };

  return (
    <section
      className={`screen-layer ${className}`}
      id="screen-promo-h5"
      aria-label="拼就乐 2027贺新春 H5落地页"
    >
      {/* WeChat in-app H5 browser top bar */}
      <header className="h-[48px] shrink-0 bg-[#EDEDED] border-b-[0.5px] border-[#DFDFDF] grid grid-cols-[64px_1fr_64px] items-center px-[10px] relative z-10">
        <div className="flex items-center justify-start">
          <button
            type="button"
            aria-label="关闭页面"
            onClick={onClose}
            className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-[6px] border-0 bg-transparent text-[#191919] cursor-pointer active:bg-black/[0.08]"
          >
            <X className="w-[21px] h-[21px]" strokeWidth={1.9} />
          </button>
        </div>

        <div className="text-center text-[16px] font-medium text-[#191919] tracking-[0.2px] truncate">
          拼就乐 · 2027贺新春活动
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            aria-label="更多选项"
            onClick={handleMore}
            className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-[6px] border-0 bg-transparent text-[#191919] cursor-pointer active:bg-black/[0.08]"
          >
            <MoreHorizontal className="w-[21px] h-[21px]" strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Scrollable full-bleed H5 poster body */}
      <div className="flex-1 bg-[#FFE6BA] overflow-y-auto overflow-x-hidden">
        <img
          src={PROMO_H5_POSTER_URL}
          alt="拼就乐 祝餐饮老板们年行大运 贺新春2027 5000元朋友圈广告免费送"
          className="w-full h-auto block select-none"
        />

        {/* Quiet footer actions placed strictly below the poster so nothing overlaps the artwork or QR code */}
        <div className="bg-[#FFF7E6] border-t border-[#F2D5A0] px-[14px] pt-[12px] pb-[10px]">
          <div className="grid grid-cols-2 gap-[10px]">
            <button
              type="button"
              onClick={onClose}
              className="h-[40px] rounded-full border border-[#E2C28E] bg-white text-[#5C3D0E] font-sans text-[13.5px] font-semibold inline-flex items-center justify-center gap-[5px] cursor-pointer active:bg-[#FFF0D1]"
            >
              <ArrowLeft className="w-[15px] h-[15px]" />
              返回朋友圈
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="h-[40px] rounded-full border-0 bg-gradient-to-r from-[#E53935] to-[#F57C00] text-white font-sans text-[13.5px] font-semibold inline-flex items-center justify-center gap-[5px] shadow-[0_3px_10px_rgba(229,57,53,0.28)] cursor-pointer active:opacity-90"
            >
              <Share2 className="w-[14.5px] h-[14.5px]" />
              转发给好友
            </button>
          </div>
          <div className="home-indicator !mt-[12px] !mb-0" />
        </div>
      </div>
    </section>
  );
}
