import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useEarthly } from '../context/EarthlyContext';

interface NavbarProps {
  /** True on the landing page, where the bar is clear over the growth scene until it is scrolled past */
  heroOverlay?: boolean;
}

export function Navbar({ heroOverlay = false }: NavbarProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useEarthly();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!heroOverlay) {
      setScrolledPastHero(true);
      return;
    }

    const handleScroll = () => {
      // Stay clear over the sky; turn solid once the growth scene has scrolled away
      const scene = document.getElementById('growth-scene');
      setScrolledPastHero(!scene || scene.getBoundingClientRect().bottom <= 72);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [heroOverlay]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleAnchor = (id: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const lenis = (window as unknown as { __earthlyLenis?: { scrollTo: (el: Element, opts?: object) => void } })
      .__earthlyLenis;
    if (lenis) {
      lenis.scrollTo(target, { offset: -64, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Growth', id: 'growth' },
    { label: 'How it works', id: 'how-it-works' },
    { label: 'Farmlands', id: 'farmlands' },
    { label: 'Registry', id: 'registry' },
  ];

  return (
    <>
      <header
            className={`${heroOverlay ? 'fixed' : 'sticky'} top-0 inset-x-0 z-40 transition-colors duration-300 ${
              scrolledPastHero ? 'bg-mist' : 'bg-transparent'
            }`}
          >
            <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-3 sm:px-8 lg:px-10">
              <Link to="/" aria-label="Earthly home" className="shrink-0">
                <BrandMark tone="dark" />
              </Link>

              <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
                {heroOverlay || location.pathname === '/' ? (
                  navLinks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAnchor(item.id)}
                      className="text-[0.98rem] font-medium text-ink/80 hover:text-ink transition-colors"
                    >
                      {item.label}
                    </button>
                  ))
                ) : (
                  <>
                    <Link
                      to="/"
                      className="text-[0.98rem] font-medium text-ink/80 hover:text-ink transition-colors"
                    >
                      Home
                    </Link>
                    <Link
                      to="/dashboard"
                      className={`text-[0.98rem] font-medium transition-colors ${
                        location.pathname === '/dashboard'
                          ? 'text-neem font-semibold'
                          : 'text-ink/80 hover:text-ink'
                      }`}
                    >
                      Dashboard
                    </Link>
                  </>
                )}
              </nav>

              <div className="hidden md:flex items-center gap-5">
                {user && !scrolledPastHero ? (
                  <Link
                    to="/dashboard"
                    className="btn-leaf bg-neem px-5 py-2.5 text-[0.95rem] font-semibold text-mist hover:bg-neem-deep"
                  >
                    Open dashboard
                  </Link>
                ) : user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="text-[0.98rem] font-medium text-neem hover:text-ink transition-colors"
                    >
                      {user.full_name.split(' ')[0]} · {user.current_points} pts
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        navigate('/');
                      }}
                      className="btn-leaf border border-ink/18 px-5 py-2.5 text-[0.95rem] font-semibold text-ink hover:border-ink/45 transition-colors"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="text-[0.98rem] font-medium text-ink/80 hover:text-ink transition-colors"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="btn-leaf bg-neem px-5 py-2.5 text-[0.95rem] font-semibold text-mist hover:bg-neem-deep transition-colors"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </header>

      {/* Clean mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-humus/55 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-[82%] max-w-[320px] flex-col bg-mist px-6 py-6"
            >
              <div className="flex items-center justify-between pb-6 border-b border-ink/10">
                <BrandMark tone="dark" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-5">
                {navLinks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAnchor(item.id)}
                    className="text-left text-[1.12rem] font-medium text-ink"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="text-[1.12rem] font-medium text-ink"
                >
                  Dashboard
                </Link>
              </div>

              <div className="mt-auto pt-6 border-t border-ink/10 flex flex-col gap-3">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="btn-leaf bg-neem px-5 py-3 text-center text-[0.95rem] font-medium text-mist"
                    >
                      Open dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setMobileOpen(false);
                        navigate('/');
                      }}
                      className="btn-leaf border border-ink/20 px-5 py-2.5 text-center text-[0.9rem] font-medium text-ink"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="btn-leaf bg-neem px-5 py-3 text-center text-[0.95rem] font-medium text-mist"
                    >
                      Register
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-leaf border border-ink/20 px-5 py-2.5 text-center text-[0.92rem] font-medium text-ink"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
