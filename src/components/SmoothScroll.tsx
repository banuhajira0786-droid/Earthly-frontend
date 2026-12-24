import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

export function SmoothScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      window.scrollTo(0, 0);
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    // Expose globally so anchor jumps can use smooth Lenis scrolling
    (window as unknown as { __earthlyLenis?: Lenis }).__earthlyLenis = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      delete (window as unknown as { __earthlyLenis?: Lenis }).__earthlyLenis;
    };
  }, []);

  useEffect(() => {
    const lenis = (window as unknown as { __earthlyLenis?: Lenis }).__earthlyLenis;
    if (hash) {
      const id = hash.replace('#', '');
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target && lenis) {
          lenis.scrollTo(target, { offset: -64, duration: 1.0 });
        } else if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
      return;
    }
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}
