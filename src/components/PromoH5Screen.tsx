import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MoreHorizontal,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

const PROMO_H5_TOP_URL = '/assets/moments/promo_h5_v2_top.jpg';
const PROMO_H5_FOOTER_URL = '/assets/moments/promo_h5_v2_footer.jpg';
const PHONE_REGEX = /^1[3-9]\d{9}$/;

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
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [verifyCode, setVerifyCode] = useState('');

  const [sentCode, setSentCode] = useState<string | null>(null);
  const [sentPhone, setSentPhone] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    code?: string;
  }>({});
  const [submitted, setSubmitted] = useState<{
    name: string;
    phone: string;
  } | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    timerRef.current = window.setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [countdown]);

  const phoneValid = PHONE_REGEX.test(phone);

  const handlePhoneChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    setPhone(digits);
    setErrors((prev) => ({ ...prev, phone: undefined }));

    // Invalidate previous verification code if user changes phone number
    if (sentPhone && digits !== sentPhone) {
      setSentCode(null);
      setSentPhone(null);
      setVerifyCode('');
      setCountdown(0);
    }
  };

  const handleSendCode = () => {
    if (countdown > 0) return;
    if (!phone) {
      setErrors((prev) => ({ ...prev, phone: '请输入11位手机号码' }));
      return;
    }
    if (!PHONE_REGEX.test(phone)) {
      setErrors((prev) => ({
        ...prev,
        phone: '手机号格式不正确，请输入有效的11位手机号',
      }));
      return;
    }

    const generated = String(Math.floor(1000 + Math.random() * 9000));
    setSentCode(generated);
    setSentPhone(phone);
    setVerifyCode('');
    setCountdown(60);
    setErrors((prev) => ({ ...prev, phone: undefined, code: undefined }));
    onToast(`【演示短信】您的验证码为：${generated}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string; code?: string } = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      nextErrors.name = '请输入您的姓名';
    }
    if (!phone) {
      nextErrors.phone = '请输入11位手机号码';
    } else if (!PHONE_REGEX.test(phone)) {
      nextErrors.phone = '手机号格式不正确，请输入有效的11位手机号';
    }

    if (!nextErrors.phone) {
      if (!sentCode || sentPhone !== phone) {
        nextErrors.code = '请先获取并验证手机短信验证码';
      } else if (!verifyCode.trim()) {
        nextErrors.code = '请输入4位短信验证码';
      } else if (verifyCode.trim() !== sentCode) {
        nextErrors.code = '验证码不正确，请核对后重新输入';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted({ name: trimmedName, phone });
    onToast('提交成功！手机号已验证，我们将尽快联系您');
  };

  const handleResetForm = () => {
    setSubmitted(null);
    setName('');
    setPhone('');
    setVerifyCode('');
    setSentCode(null);
    setSentPhone(null);
    setCountdown(0);
    setErrors({});
  };

  const handleMore = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onToast('已模拟复制活动链接');
  };

  const maskedSubmittedPhone = submitted
    ? `${submitted.phone.slice(0, 3)}****${submitted.phone.slice(7)}`
    : '';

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

      {/* Scrollable full-bleed H5 poster body with lead form placed cleanly above 深圳市云客信息技术有限公司 */}
      <div className="flex-1 bg-[#FFE6BA] overflow-y-auto overflow-x-hidden">
        <img
          src={PROMO_H5_TOP_URL}
          alt="拼就乐 祝餐饮老板们年行大运 贺新春2027 5000元朋友圈广告免费送"
          className="w-full h-auto block select-none"
        />

        {/* Seamlessly blended lead registration section directly above the company footer */}
        <div className="bg-[linear-gradient(90deg,#FD843F_0%,#FED095_25%,#FEC47A_50%,#FEB159_75%,#FD8828_100%)] px-[14px] pt-[12px] pb-[6px]">
          <div className="bg-[#FFFDF8] rounded-[14px] border border-[#F3C982] shadow-[0_6px_18px_rgba(166,70,0,0.16)] px-[14px] py-[14px]">
            <div className="flex items-center justify-between gap-[8px] mb-[11px]">
              <div className="text-[15.5px] font-bold text-[#B82913] tracking-[0.2px]">
                填写信息 · 申请合作名额
              </div>
              <span className="inline-flex items-center gap-[3px] text-[11px] font-medium text-[#07C160]">
                <ShieldCheck className="w-[13px] h-[13px]" />
                信息加密保护
              </span>
            </div>

            {submitted ? (
              <div className="py-[10px] text-center">
                <div className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-full bg-[#EEFBF3] text-[#07C160] mb-[8px]">
                  <CheckCircle2 className="w-[24px] h-[24px]" />
                </div>
                <div className="text-[15px] font-bold text-[#1A1A1A]">
                  提交成功，手机号已验证
                </div>
                <div className="mt-[5px] text-[12.5px] text-[#666666] leading-[1.6] tabular-nums">
                  {submitted.name}（{maskedSubmittedPhone}）
                  <br />
                  专属顾问将于24小时内联系您确认合作名额
                </div>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="mt-[10px] border-0 bg-transparent text-[#D94B26] text-[12.5px] font-medium underline underline-offset-2 cursor-pointer font-sans p-0"
                >
                  重新填写信息
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[10px]">
                {/* 姓名 */}
                <div>
                  <div
                    className={`h-[40px] rounded-[9px] border bg-white px-[11px] flex items-center gap-[8px] transition-colors ${
                      errors.name
                        ? 'border-[#D93025]'
                        : 'border-[#E8D2AA] focus-within:border-[#E65100]'
                    }`}
                  >
                    <User className="w-[16px] h-[16px] text-[#C87D32] shrink-0" />
                    <label htmlFor="promo-name" className="sr-only">
                      姓名
                    </label>
                    <input
                      id="promo-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="请输入您的姓名（如：张先生）"
                      className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[14px] text-[#1A1A1A] font-sans placeholder:text-[#B5A082]"
                    />
                  </div>
                  {errors.name && (
                    <div className="mt-[4px] flex items-center gap-[4px] text-[11.5px] text-[#D93025]">
                      <AlertCircle className="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{errors.name}</span>
                    </div>
                  )}
                </div>

                {/* 手机号 */}
                <div>
                  <div
                    className={`h-[40px] rounded-[9px] border bg-white px-[11px] flex items-center gap-[8px] transition-colors ${
                      errors.phone
                        ? 'border-[#D93025]'
                        : phoneValid
                        ? 'border-[#07C160]'
                        : 'border-[#E8D2AA] focus-within:border-[#E65100]'
                    }`}
                  >
                    <Phone className="w-[16px] h-[16px] text-[#C87D32] shrink-0" />
                    <label htmlFor="promo-phone" className="sr-only">
                      手机号
                    </label>
                    <input
                      id="promo-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="请输入11位手机号码"
                      className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[14px] text-[#1A1A1A] font-sans tabular-nums placeholder:text-[#B5A082]"
                    />
                    {phoneValid && (
                      <CheckCircle2 className="w-[16px] h-[16px] text-[#07C160] shrink-0" />
                    )}
                  </div>
                  {errors.phone && (
                    <div className="mt-[4px] flex items-center gap-[4px] text-[11.5px] text-[#D93025]">
                      <AlertCircle className="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{errors.phone}</span>
                    </div>
                  )}
                </div>

                {/* 短信验证码 */}
                <div>
                  <div className="flex items-center gap-[8px]">
                    <div
                      className={`flex-1 min-w-0 h-[40px] rounded-[9px] border bg-white px-[11px] flex items-center gap-[8px] transition-colors ${
                        errors.code
                          ? 'border-[#D93025]'
                          : 'border-[#E8D2AA] focus-within:border-[#E65100]'
                      }`}
                    >
                      <ShieldCheck className="w-[16px] h-[16px] text-[#C87D32] shrink-0" />
                      <label htmlFor="promo-code" className="sr-only">
                        短信验证码
                      </label>
                      <input
                        id="promo-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={verifyCode}
                        onChange={(e) => {
                          setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                          if (errors.code) {
                            setErrors((prev) => ({ ...prev, code: undefined }));
                          }
                        }}
                        placeholder="请输入短信验证码"
                        className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[14px] text-[#1A1A1A] font-sans tabular-nums placeholder:text-[#B5A082]"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={countdown > 0}
                      onClick={handleSendCode}
                      className={`h-[40px] px-[12px] rounded-[9px] text-[12.5px] font-semibold font-sans whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums ${
                        countdown > 0
                          ? 'border-0 bg-[#EFE5D5] text-[#9E8B70] cursor-not-allowed'
                          : 'border border-[#F5B971] bg-[#FFF0D6] text-[#C2410C] active:bg-[#FFE1B0]'
                      }`}
                    >
                      {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                    </button>
                  </div>

                  {sentCode && sentPhone === phone && !errors.code && (
                    <div className="mt-[4px] text-[11.5px] text-[#06AD56] tabular-nums">
                      演示短信已发送，验证码：<strong>{sentCode}</strong>
                    </div>
                  )}
                  {errors.code && (
                    <div className="mt-[4px] flex items-center gap-[4px] text-[11.5px] text-[#D93025]">
                      <AlertCircle className="w-[12.5px] h-[12.5px] shrink-0" />
                      <span>{errors.code}</span>
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="mt-[2px] w-full h-[42px] rounded-full border-0 bg-gradient-to-r from-[#E52E2A] via-[#F4511E] to-[#FF8F00] text-white font-sans text-[15px] font-bold tracking-[0.5px] shadow-[0_4px_12px_rgba(229,46,42,0.3)] cursor-pointer active:scale-[0.98]"
                >
                  立即提交申请
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Original bottom company info & QR code footer */}
        <img
          src={PROMO_H5_FOOTER_URL}
          alt="深圳市云客信息技术有限公司 地址：广东省深圳市南山区科苑路16号东方科技大厦1007室"
          className="w-full h-auto block select-none"
        />
      </div>
    </section>
  );
}
