import { useEffect, useRef, useState, type FormEvent, type ClipboardEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useEarthly } from '../context/EarthlyContext';
import { TERMS_VERSION } from '../types/earthly';

interface AuthPageProps {
  mode: 'register' | 'login';
}

export function AuthPage({ mode: initialMode }: AuthPageProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [fullName, setFullName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [instagramId, setInstagramId] = useState('');
  const [consent, setConsent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { pendingQrToken, requestOtp, verifyOtpAndSignIn, signInDemoAccount, user } = useEarthly();

  useEffect(() => {
    setMode(initialMode);
    setStep('details');
    setError(null);
    setInfo(null);
  }, [initialMode]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const fromQr = searchParams.get('from') === 'qr';

  const handleRequestOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const digitsOnly = phoneDigits.replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      setError('Please enter a 10-digit WhatsApp-active mobile number.');
      return;
    }

    if (mode === 'register' && !consent) {
      setError(
        'Please tick the consent box covering Terms & Conditions and transactional WhatsApp updates.'
      );
      return;
    }

    const res = requestOtp(digitsOnly);
    if (!res.ok) {
      setError(res.message);
      return;
    }

    setOtpPreview(res.otpPreview ?? '4819');
    setInfo(res.message);
    setStep('otp');
    setOtpDigits(['', '', '', '']);
    setResendTimer(30);
    window.setTimeout(() => otpRefs.current[0]?.focus(), 100);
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

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = otpDigits.join('');
    if (code.length !== 4) {
      setError('Enter all 4 digits from your WhatsApp verification message.');
      return;
    }

    const res = verifyOtpAndSignIn({
      phoneRaw: phoneDigits,
      otp: code,
      fullName,
      instagramId,
      consent,
      mode,
    });

    if (!res.ok) {
      setError(res.message);
      return;
    }

    navigate('/dashboard', {
      state: {
        flash: res.redeemedResult?.message ?? 'Signed in with WhatsApp verification.',
        flashTone: res.redeemedResult && !res.redeemedResult.ok ? 'warn' : 'ok',
      },
    });
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    setError(null);
    const res = requestOtp(phoneDigits);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setOtpPreview(res.otpPreview ?? '4819');
    setInfo('A new 4-digit code was sent via WhatsApp.');
    setResendTimer(30);
  };

  const handleDemoLogin = () => {
    signInDemoAccount();
    navigate('/dashboard', {
      state: { flash: 'Loaded preview account for Arjun Patel.', flashTone: 'ok' },
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left documentary editorial panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#1A140F] p-10 text-[#F5F0E6]">
        <img
          src={mode === 'register' ? '/media/hero-soil-seed.jpg' : '/media/hero-sapling-plant.jpg'}
          alt="Hands planting native tree in Tamil Nadu soil"
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#16110C]/68 via-[#1A140F]/35 to-[#16110C]/86" />

        <div className="relative z-10">
          <Link to="/">
            <BrandMark tone="light" showDomain />
          </Link>
        </div>

        <div className="relative z-10 max-w-[440px]">
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-[#F3DFB9]">
            Earthly Farmlands · Tamil Nadu
          </p>
          <h2 className="mt-3 text-[2.25rem] font-semibold leading-[1.15] tracking-[-0.025em]">
            One number, zero passwords, every tree accounted for.
          </h2>
          <p className="mt-4 text-[0.94rem] leading-[1.66] text-[#F5F0E6]/78">
            We use WhatsApp only for 4-digit sign-in codes, 1,000-point milestone updates, and the
            photograph and GPS coordinates when your sapling goes into the ground.
          </p>
          <div className="mt-7 flex items-center gap-2 text-[0.8rem] font-mono text-[#F5F0E6]/68">
            <ShieldCheck className="h-4 w-4 text-[#8AC076]" />
            <span>DPDP Act aligned · Terms {TERMS_VERSION}</span>
          </div>
        </div>
      </aside>

      {/* Right clean registration / login surface */}
      <main className="flex flex-col px-6 py-7 md:px-12 lg:px-16 lg:py-10">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[0.88rem] font-medium text-[#5C5349] hover:text-[#1D1814] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Earthly</span>
          </Link>
          <div className="lg:hidden">
            <Link to="/">
              <BrandMark tone="dark" />
            </Link>
          </div>
          <Link
            to={mode === 'register' ? '/login' : '/register'}
            className="hidden sm:inline text-[0.88rem] font-medium text-[#1E3F2B] hover:underline"
          >
            {mode === 'register' ? 'Already registered? Sign in' : 'New here? Create account'}
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[460px] py-10">
          {pendingQrToken && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#2F6842]/28 bg-[#DCE4D8]/65 px-4 py-3.5 text-[0.86rem] text-[#1E3F2B]">
              <QrCode className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">
                  {fromQr ? 'Pack QR detected and saved' : 'Pending pack code ready'}
                </p>
                <p className="mt-0.5 text-[0.82rem] text-[#2F4B37]">
                  Token <span className="font-mono font-medium">{pendingQrToken}</span> will be
                  redeemed automatically after WhatsApp verification.
                </p>
              </div>
            </div>
          )}

          {user && (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#1D1814]/12 bg-[#ECE4D5]/75 px-4 py-3 text-[0.86rem]">
              <span className="text-[#4A4138]">
                Signed in as <strong className="text-[#1D1814]">{user.full_name}</strong>
              </span>
              <Link to="/dashboard" className="font-medium text-[#1E3F2B] hover:underline">
                Go to dashboard
              </Link>
            </div>
          )}

          {/* Clean underline mode switcher */}
          <div className="flex gap-6 border-b border-[#1D1814]/12">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setStep('details');
                setError(null);
              }}
              className={`pb-3 text-[0.94rem] font-medium transition-colors relative ${
                mode === 'register' ? 'text-[#1D1814]' : 'text-[#7A7065] hover:text-[#1D1814]'
              }`}
            >
              Create account
              {mode === 'register' && (
                <motion.span
                  layoutId="auth-tab"
                  className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#1E3F2B]"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setStep('details');
                setError(null);
              }}
              className={`pb-3 text-[0.94rem] font-medium transition-colors relative ${
                mode === 'login' ? 'text-[#1D1814]' : 'text-[#7A7065] hover:text-[#1D1814]'
              }`}
            >
              Sign in
              {mode === 'login' && (
                <motion.span
                  layoutId="auth-tab"
                  className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#1E3F2B]"
                />
              )}
            </button>
          </div>

          <div className="mt-8">
            <h1 className="text-[1.95rem] font-semibold leading-[1.15] tracking-[-0.025em] text-[#1D1814]">
              {step === 'otp'
                ? 'Enter the 4-digit code.'
                : mode === 'register'
                  ? 'Start your Earthly ledger.'
                  : 'Welcome back.'}
            </h1>
            <p className="mt-2.5 text-[0.93rem] leading-[1.6] text-[#5C5349]">
              {step === 'otp'
                ? `We sent a 4-digit verification code on WhatsApp to +91 ${phoneDigits}.`
                : mode === 'register'
                  ? 'Register in seconds to save your Green Points and follow every tree allocated in your name.'
                  : 'Enter your WhatsApp mobile number to continue tracking your points and planted trees.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#C46346]/40 bg-[#C46346]/10 px-4 py-3 text-[0.86rem] text-[#7D321C]"
            >
              {error}
            </div>
          )}

          {info && step === 'otp' && (
            <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-[#2F6842]/24 bg-[#DCE4D8]/55 px-4 py-3 text-[0.85rem] text-[#1E3F2B]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {step === 'details' ? (
            <form onSubmit={handleRequestOtp} className="mt-7 space-y-5" noValidate>
              {mode === 'register' && (
                <div>
                  <label htmlFor="full-name" className="block text-[0.84rem] font-medium text-[#1D1814]">
                    Full name
                  </label>
                  <input
                    id="full-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Arjun Patel"
                    className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/85 px-4 py-3 text-[0.95rem] text-[#1D1814] placeholder:text-[#968A7E] focus:border-[#1E3F2B]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="whatsapp-phone" className="block text-[0.84rem] font-medium text-[#1D1814]">
                  Mobile number
                </label>
                <div className="mt-1.5 flex overflow-hidden rounded-lg border border-[#1D1814]/18 bg-white/85 focus-within:border-[#1E3F2B] focus-within:ring-1 focus-within:ring-[#1E3F2B]/30">
                  <span className="inline-flex items-center border-r border-[#1D1814]/12 bg-[#ECE4D5]/60 px-3.5 font-mono text-[0.9rem] text-[#4A4138]">
                    +91
                  </span>
                  <input
                    id="whatsapp-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full bg-transparent px-4 py-3 font-mono text-[0.95rem] tracking-[0.04em] text-[#1D1814] placeholder:text-[#968A7E] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[0.8rem] text-[#5C5349]">
                  Please enter a WhatsApp-active mobile number
                </p>
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="instagram-handle" className="block text-[0.84rem] font-medium text-[#1D1814]">
                    Instagram handle <span className="font-normal text-[#7A7065]">(optional)</span>
                  </label>
                  <input
                    id="instagram-handle"
                    type="text"
                    value={instagramId}
                    onChange={(e) => setInstagramId(e.target.value)}
                    placeholder="@arjun_greens"
                    className="mt-1.5 w-full rounded-lg border border-[#1D1814]/18 bg-white/85 px-4 py-3 text-[0.95rem] text-[#1D1814] placeholder:text-[#968A7E] focus:border-[#1E3F2B]"
                  />
                </div>
              )}

              {mode === 'register' && (
                <label className="flex items-start gap-3 rounded-xl border border-[#1D1814]/12 bg-[#ECE4D5]/45 p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#1E3F2B]"
                  />
                  <span className="text-[0.82rem] leading-[1.55] text-[#4A4138]">
                    I agree to the Earthly Terms &amp; Conditions ({TERMS_VERSION}) and explicitly
                    opt in to receive transactional WhatsApp messages for OTP sign-in, 1,000-point
                    milestones, and tree planting updates.
                  </span>
                </label>
              )}

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3F2B] px-6 py-3.5 text-[0.95rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
              >
                <span>Send 4-digit WhatsApp OTP</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-7 space-y-6">
              <div>
                <div className="flex justify-between gap-3">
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
                      className="h-16 w-full rounded-xl border border-[#1D1814]/22 bg-white/90 text-center font-mono text-[1.55rem] font-medium text-[#1D1814] focus:border-[#1E3F2B]"
                    />
                  ))}
                </div>

                {otpPreview && (
                  <p className="mt-3.5 rounded-lg border border-dashed border-[#8C5A3C]/40 bg-[#ECE4D5]/65 px-3.5 py-2.5 text-[0.8rem] text-[#4A3728]">
                    Frontend preview mode — use code{' '}
                    <button
                      type="button"
                      onClick={() => setOtpDigits(otpPreview.split(''))}
                      className="font-mono font-semibold text-[#1E3F2B] underline underline-offset-2"
                    >
                      {otpPreview}
                    </button>{' '}
                    to verify immediately.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3F2B] px-6 py-3.5 text-[0.95rem] font-medium text-[#F5F0E6] transition-colors hover:bg-[#173222]"
              >
                <span>Verify &amp; open dashboard</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <div className="flex items-center justify-between text-[0.84rem] text-[#5C5349]">
                <button
                  type="button"
                  onClick={() => {
                    setStep('details');
                    setError(null);
                  }}
                  className="hover:text-[#1D1814] underline underline-offset-2"
                >
                  Change number
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendTimer > 0}
                  className="disabled:opacity-50 text-[#1E3F2B] font-medium hover:underline"
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          {/* Subtle frontend preview shortcut */}
          <div className="mt-9 border-t border-[#1D1814]/12 pt-6 text-center">
            <p className="text-[0.82rem] text-[#6B6155]">Want to inspect the customer dashboard directly?</p>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="mt-2 text-[0.88rem] font-medium text-[#C46346] hover:text-[#A94F35] underline underline-offset-4"
            >
              Open preview account (Arjun Patel · 450 pts)
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
