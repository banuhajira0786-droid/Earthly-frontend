import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { EarthlyUser } from '../types/earthly';
import { useModalScrollLock } from '../hooks/useModalScrollLock';
import { normalizeIndianPhone } from '../lib/earthlyData';

interface EditProfileModalProps {
  open: boolean;
  user: EarthlyUser;
  onClose: () => void;
  onRequestOtp: (phoneRaw: string) => {
    ok: boolean;
    message: string;
    otpPreview?: string;
    remainingAttempts: number;
  };
  onVerifyOtp: (phoneRaw: string, otp: string) => { ok: boolean; message: string };
  onSave: (payload: {
    fullName: string;
    instagramId: string;
    phoneRaw: string;
    phoneVerifiedOtp?: string;
  }) => { ok: boolean; message: string };
  onSaved: (message: string) => void;
}

function stripCountryCode(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  return digits.slice(-10);
}

export function EditProfileModal({
  open,
  user,
  onClose,
  onRequestOtp,
  onVerifyOtp,
  onSave,
  onSaved,
}: EditProfileModalProps) {
  useModalScrollLock(open);

  const [fullName, setFullName] = useState(user.full_name);
  const [phoneDigits, setPhoneDigits] = useState(stripCountryCode(user.phone_number));
  const [instagramId, setInstagramId] = useState(user.instagram_id ?? '');

  // Phone verification state
  const [otpSentForPhone, setOtpSentForPhone] = useState<string | null>(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [verifiedOtp, setVerifiedOtp] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    setFullName(user.full_name);
    setPhoneDigits(stripCountryCode(user.phone_number));
    setInstagramId(user.instagram_id ?? '');
    setOtpSentForPhone(null);
    setOtpDigits(['', '', '', '']);
    setOtpPreview(null);
    setVerifiedPhone(null);
    setVerifiedOtp(null);
    setResendTimer(0);
    setError(null);
    setInfo(null);
  }, [open, user]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => setResendTimer((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const normalizedEnteredPhone = normalizeIndianPhone(phoneDigits);
  const phoneChanged =
    phoneDigits.length === 10 && normalizedEnteredPhone !== user.phone_number;
  const phoneDigitsModified = normalizedEnteredPhone !== user.phone_number;
  const isNewPhoneVerified =
    phoneChanged && verifiedPhone === normalizedEnteredPhone && Boolean(verifiedOtp);

  const handlePhoneInput = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 10);
    setPhoneDigits(clean);
    setError(null);
    setInfo(null);
    const norm = normalizeIndianPhone(clean);
    if (norm !== verifiedPhone) {
      setVerifiedPhone(null);
      setVerifiedOtp(null);
    }
    if (norm !== otpSentForPhone) {
      setOtpSentForPhone(null);
      setOtpDigits(['', '', '', '']);
    }
  };

  const handleSendOtp = () => {
    setError(null);
    setInfo(null);
    if (phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit WhatsApp-active mobile number.');
      return;
    }
    const res = onRequestOtp(phoneDigits);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setOtpSentForPhone(normalizedEnteredPhone);
    setOtpPreview(res.otpPreview ?? '4819');
    setOtpDigits(['', '', '', '']);
    setResendTimer(30);
    setInfo(`4-digit OTP sent to ${normalizedEnteredPhone} on WhatsApp.`);
    window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, key: string) => {
    if (key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length > 0) {
      e.preventDefault();
      const next = ['', '', '', ''];
      for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
      setOtpDigits(next);
      otpRefs.current[Math.min(3, pasted.length - 1)]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    setError(null);
    const code = otpDigits.join('');
    if (code.length !== 4) {
      setError('Enter all 4 digits from your WhatsApp verification message.');
      return;
    }
    const res = onVerifyOtp(phoneDigits, code);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setVerifiedPhone(normalizedEnteredPhone);
    setVerifiedOtp(code);
    setOtpSentForPhone(null);
    setInfo(res.message);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (phoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit WhatsApp-active mobile number.');
      return;
    }

    if (phoneChanged && !isNewPhoneVerified) {
      setError('Please verify your new mobile number with WhatsApp OTP before saving.');
      return;
    }

    const res = onSave({
      fullName,
      instagramId,
      phoneRaw: phoneDigits,
      phoneVerifiedOtp: isNewPhoneVerified ? verifiedOtp ?? undefined : undefined,
    });

    if (!res.ok) {
      setError(res.message);
      return;
    }

    onSaved(res.message);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#1A140F]/65 p-3 sm:items-center sm:p-6 backdrop-blur-[2px]"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            data-lenis-prevent
            className="relative my-auto flex w-full max-w-[500px] max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-[#F5F0E6] shadow-[0_28px_80px_rgba(14,10,6,0.38)]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#1D1814]/10 px-5 py-4 sm:px-7 sm:py-5">
              <div>
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-[#2F6842]">
                  Account details
                </p>
                <h2
                  id="edit-profile-title"
                  className="mt-1 text-[1.4rem] font-semibold tracking-[-0.02em] text-[#1D1814]"
                >
                  Edit profile
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close edit profile modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1D1814]/15 text-[#4A4138] hover:border-[#1D1814]/40 hover:text-[#1D1814] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              {/* Scrollable body */}
              <div
                className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 space-y-5"
                data-lenis-prevent
              >
                <p className="text-[0.86rem] leading-[1.55] text-[#5C5349]">
                  Update your name, Instagram handle, or WhatsApp mobile number. Your{' '}
                  <strong className="font-medium text-[#1D1814]">
                    {user.lifetime_points.toLocaleString('en-IN')} lifetime points
                  </strong>{' '}
                  and{' '}
                  <strong className="font-medium text-[#1D1814]">
                    {user.trees_earned_count} earned {user.trees_earned_count === 1 ? 'tree' : 'trees'}
                  </strong>{' '}
                  will remain unchanged.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#C46346]/40 bg-[#C46346]/10 px-3.5 py-2.5 text-[0.84rem] text-[#7D321C]"
                  >
                    {error}
                  </div>
                )}

                {info && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-lg border border-[#2F6842]/28 bg-[#DCE4D8]/65 px-3.5 py-2.5 text-[0.84rem] text-[#1E3F2B]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{info}</span>
                  </div>
                )}

                {/* Full name */}
                <div>
                  <label htmlFor="edit-full-name" className="block text-[0.82rem] font-medium text-[#1D1814]">
                    Full name
                  </label>
                  <input
                    id="edit-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    maxLength={80}
                    className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/90 px-3.5 py-2.5 text-[0.94rem] text-[#1D1814] focus:border-[#1E3F2B]"
                  />
                </div>

                {/* WhatsApp Mobile Number */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="edit-phone" className="block text-[0.82rem] font-medium text-[#1D1814]">
                      WhatsApp mobile number
                    </label>
                    {isNewPhoneVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE4D8] px-2.5 py-0.5 font-mono text-[0.68rem] font-medium text-[#1E3F2B]">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    ) : (
                      !phoneDigitsModified && (
                        <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-[#5C5349]">
                          <ShieldCheck className="h-3 w-3 text-[#2F6842]" />
                          Linked
                        </span>
                      )
                    )}
                  </div>

                  <div className="mt-1.5 flex overflow-hidden rounded-lg border border-[#1D1814]/18 bg-white/90 focus-within:border-[#1E3F2B] focus-within:ring-1 focus-within:ring-[#1E3F2B]/30">
                    <span className="inline-flex items-center border-r border-[#1D1814]/12 bg-[#ECE4D5]/60 px-3.5 font-mono text-[0.88rem] text-[#4A4138]">
                      +91
                    </span>
                    <input
                      id="edit-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phoneDigits}
                      onChange={(e) => handlePhoneInput(e.target.value)}
                      className="w-full bg-transparent px-3.5 py-2.5 font-mono text-[0.94rem] tracking-[0.04em] text-[#1D1814] focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[0.78rem] text-[#5C5349]">
                    Please enter a WhatsApp-active mobile number
                  </p>

                  {/* WhatsApp OTP Verification Panel — shown whenever mobile number is changed */}
                  {phoneDigitsModified && !isNewPhoneVerified && (
                    <div className="mt-3.5 rounded-xl border border-[#8C5A3C]/30 bg-[#ECE4D5]/65 p-4 space-y-3">
                      <p className="text-[0.82rem] leading-[1.5] text-[#4A3728]">
                        To re-link your WhatsApp updates, verify this new mobile number with a
                        4-digit OTP before saving changes.
                      </p>

                      {otpSentForPhone !== normalizedEnteredPhone ? (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={phoneDigits.length !== 10}
                          className="w-full rounded-full bg-[#C46346] px-4 py-2.5 text-[0.86rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#A94F35] disabled:opacity-50"
                        >
                          Send WhatsApp OTP
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex justify-between gap-2.5">
                            {otpDigits.map((digit, idx) => (
                              <input
                                key={idx}
                                ref={(el) => {
                                  otpRefs.current[idx] = el;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                aria-label={`OTP digit ${idx + 1}`}
                                value={digit}
                                onChange={(e) => handleOtpChange(idx, e.target.value)}
                                onKeyDown={(e) => handleOtpKeyDown(idx, e.key)}
                                onPaste={handleOtpPaste}
                                className="h-12 w-full rounded-lg border border-[#1D1814]/22 bg-white text-center font-mono text-[1.25rem] font-medium text-[#1D1814] focus:border-[#1E3F2B]"
                              />
                            ))}
                          </div>

                          {otpPreview && (
                            <p className="text-[0.76rem] text-[#5C5349]">
                              Preview OTP:{' '}
                              <button
                                type="button"
                                onClick={() => setOtpDigits(otpPreview.split(''))}
                                className="font-mono font-semibold text-[#1E3F2B] underline underline-offset-2"
                              >
                                {otpPreview}
                              </button>
                            </p>
                          )}

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={handleVerifyOtp}
                              className="flex-1 rounded-full bg-[#1E3F2B] px-4 py-2.5 text-[0.85rem] font-medium text-[#F5F0E6] hover:bg-[#173222] transition-colors"
                            >
                              Verify WhatsApp OTP
                            </button>
                            <button
                              type="button"
                              onClick={handleSendOtp}
                              disabled={resendTimer > 0}
                              className="rounded-full border border-[#1D1814]/18 px-3.5 py-2.5 text-[0.78rem] font-medium text-[#4A4138] disabled:opacity-50"
                            >
                              {resendTimer > 0 ? `${resendTimer}s` : 'Resend'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Instagram Handle */}
                <div>
                  <label htmlFor="edit-instagram" className="block text-[0.82rem] font-medium text-[#1D1814]">
                    Instagram handle <span className="font-normal text-[#7A7065]">(optional)</span>
                  </label>
                  <input
                    id="edit-instagram"
                    type="text"
                    value={instagramId}
                    onChange={(e) => setInstagramId(e.target.value)}
                    maxLength={40}
                    placeholder="@yourhandle"
                    className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/90 px-3.5 py-2.5 text-[0.94rem] text-[#1D1814] placeholder:text-[#968A7E] focus:border-[#1E3F2B]"
                  />
                  <p className="mt-1 text-[0.76rem] text-[#7A7065]">
                    Optional handle for Earthly Hall of Fame updates. Leave empty to remove.
                  </p>
                </div>
              </div>

              {/* Pinned footer actions */}
              <div className="flex shrink-0 items-center gap-3 border-t border-[#1D1814]/10 bg-[#F5F0E6] px-5 py-4 sm:px-7">
                <button
                  type="submit"
                  disabled={phoneDigitsModified && !isNewPhoneVerified}
                  className="flex-1 rounded-full bg-[#1E3F2B] px-5 py-3 text-[0.9rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Save changes
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#1D1814]/18 px-5 py-3 text-[0.88rem] font-medium text-[#4A4138] hover:border-[#1D1814]/40 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
