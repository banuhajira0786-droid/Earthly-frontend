import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useEarthly } from '../context/EarthlyContext';

interface NavbarProps {
  /** True on the landing page where header sits transparently inside the monumental hero until scrolled */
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
      // Only reveal the solid navbar once the user begins scrolling past the hero
      const threshold = Math.max(260, window.innerHeight * 0.62);
      setScrolledPastHero(window.scrollY >= threshold);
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

  // Transparent in-hero bar (only visible inside hero top)
  const renderHeroBar = () => (
    <header className="absolute top-0 inset-x-0 z-30">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-6 md:px-10 md:py-7">
        <Link to="/" aria-label="Earthly home" className="shrink-0">
          <BrandMark tone="light" />
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleAnchor(item.id)}
              className="text-[0.9rem] font-medium text-[#F5F0E6]/88 hover:text-[#F5F0E6] transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          {user ? (
            <Link
              to="/dashboard"
              className="rounded-full border border-[#F5F0E6]/55 bg-[#1A140F]/25 px-5 py-2 text-[0.88rem] font-medium text-[#F5F0E6] hover:bg-[#F5F0E6] hover:text-[#1A140F] transition-colors"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[0.9rem] font-medium text-[#F5F0E6]/90 hover:text-[#F5F0E6] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full border border-[#F5F0E6]/65 bg-[#1A140F]/25 px-5 py-2 text-[0.88rem] font-medium text-[#F5F0E6] hover:bg-[#F5F0E6] hover:text-[#1A140F] transition-colors"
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
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F0E6]/35 bg-[#1A140F]/30 text-[#F5F0E6]"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>
    </header>
  );

  // Sticky solid navbar — appears ONLY on scroll when heroOverlay is true, always visible otherwise
  const showSolid = !heroOverlay || scrolledPastHero;

  return (
    <>
      {heroOverlay && renderHeroBar()}

      <AnimatePresence>
        {showSolid && (
          <motion.header
            key="solid-nav"
            initial={heroOverlay ? { y: -84, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -84, opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className={`${
              heroOverlay ? 'fixed' : 'sticky'
            } top-0 inset-x-0 z-40 border-b border-[#1D1814]/10 bg-[#F5F0E6]/95 backdrop-blur-md`}
          >
            <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-3.5 md:px-10">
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
                      className="text-[0.89rem] font-medium text-[#4A4138] hover:text-[#1D1814] transition-colors"
                    >
                      {item.label}
                    </button>
                  ))
                ) : (
                  <>
                    <Link
                      to="/"
                      className="text-[0.89rem] font-medium text-[#4A4138] hover:text-[#1D1814] transition-colors"
                    >
                      Home
                    </Link>
                    <Link
                      to="/dashboard"
                      className={`text-[0.89rem] font-medium transition-colors ${
                        location.pathname === '/dashboard'
                          ? 'text-[#1E3F2B] font-semibold'
                          : 'text-[#4A4138] hover:text-[#1D1814]'
                      }`}
                    >
                      Dashboard
                    </Link>
                  </>
                )}
              </nav>

              <div className="hidden md:flex items-center gap-5">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="text-[0.89rem] font-medium text-[#1E3F2B] hover:text-[#1D1814] transition-colors"
                    >
                      {user.full_name.split(' ')[0]} · {user.current_points} pts
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        navigate('/');
                      }}
                      className="rounded-full border border-[#1D1814]/18 px-4 py-1.5 text-[0.84rem] font-medium text-[#1D1814] hover:border-[#1D1814]/45 transition-colors"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="text-[0.89rem] font-medium text-[#4A4138] hover:text-[#1D1814] transition-colors"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-full bg-[#1E3F2B] px-5 py-2 text-[0.86rem] font-medium text-[#F5F0E6] hover:bg-[#173222] transition-colors"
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
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1D1814]/15 text-[#1D1814]"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Clean mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#1A140F]/55 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-[82%] max-w-[320px] flex-col bg-[#F5F0E6] px-6 py-6"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#1D1814]/10">
                <BrandMark tone="dark" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1D1814]/15 text-[#1D1814]"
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
                    className="text-left text-[1.12rem] font-medium text-[#1D1814]"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="text-[1.12rem] font-medium text-[#1D1814]"
                >
                  Dashboard
                </Link>
              </div>

              <div className="mt-auto pt-6 border-t border-[#1D1814]/10 flex flex-col gap-3">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-[#1E3F2B] px-5 py-3 text-center text-[0.95rem] font-medium text-[#F5F0E6]"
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
                      className="rounded-full border border-[#1D1814]/20 px-5 py-2.5 text-center text-[0.9rem] font-medium text-[#1D1814]"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-[#1E3F2B] px-5 py-3 text-center text-[0.95rem] font-medium text-[#F5F0E6]"
                    >
                      Register
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full border border-[#1D1814]/20 px-5 py-2.5 text-center text-[0.92rem] font-medium text-[#1D1814]"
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
