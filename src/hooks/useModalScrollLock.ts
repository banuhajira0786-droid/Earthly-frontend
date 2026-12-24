import { useEffect } from 'react';

interface LenisLike {
  stop?: () => void;
  start?: () => void;
}

/**
 * Prevents background page scrolling (including Lenis smooth scroll) while keeping
 * inner modal/drawer scroll containers completely responsive on desktop and mobile.
 */
export function useModalScrollLock(isOpen: boolean) {
  useEffect(() => {
    if (!isOpen) return;

    const lenis = (window as unknown as { __earthlyLenis?: LenisLike }).__earthlyLenis;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    lenis?.stop?.();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start?.();
    };
  }, [isOpen]);
}
