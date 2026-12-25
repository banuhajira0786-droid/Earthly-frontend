import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useEarthly } from '../context/EarthlyContext';

export function QrEntryPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user, setPendingQrToken, redeemQrToken } = useEarthly();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const cleanToken = (token ?? '').trim().toUpperCase();
    if (!cleanToken) {
      navigate('/', { replace: true });
      return;
    }

    if (!user) {
      setPendingQrToken(cleanToken);
      navigate('/register?from=qr', { replace: true });
      return;
    }

    const res = redeemQrToken(cleanToken);
    navigate('/dashboard', {
      replace: true,
      state: {
        flash: res.message,
        flashTone: res.ok ? 'ok' : 'warn',
      },
    });
  }, [token, user, navigate, setPendingQrToken, redeemQrToken]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-6 text-center">
      <BrandMark tone="dark" showDomain />
      <p className="mt-6 text-[1.02rem] font-medium text-ink">
        Reading your Earthly pack code...
      </p>
      <p className="mt-1.5 font-mono text-[0.8rem] text-ink-soft">{token}</p>
    </div>
  );
}
