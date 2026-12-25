import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useEarthly } from '../context/EarthlyContext';

const linkClass =
  'group relative inline-flex h-11 items-center text-[0.98rem] font-semibold transition-colors';

/** Leaf that opens on the branch below a link */
function BranchLeaf({ on = false }: { on?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -bottom-[7px] left-1/2 h-3.5 w-3.5 origin-bottom-left rounded-[0_75%_0_75%] bg-leaf transition-transform duration-300 group-hover:scale-100 group-focus-visible:scale-100 ${
        on ? 'scale-100' : 'scale-0'
      }`}
    />
  );
}

function SideLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="tabular inline-flex h-11 items-center text-[0.95rem] font-semibold text-neem lg:hidden">
      {children}
    </Link>
  );
}

/** Two halves of one branch, growing outward from the brand as the page is scrolled */
function Branch({ side, growth }: { side: 'left' | 'right'; growth: ReturnType<typeof useSpring> }) {
  const d = 'M0 9C90 2 150 15 250 9C360 3 430 15 540 8C620 3 660 11 720 7';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 720 16"
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      className={`pointer-events-none absolute bottom-0 h-3 w-1/2 ${
        side === 'left' ? 'left-0 -scale-x-100' : 'right-0'
      }`}
    >
      <path d={d} stroke="#4f3322" strokeOpacity="0.28" strokeWidth="2" />
      <motion.path d={d} stroke="#2f7a3c" strokeWidth="4" style={{ pathLength: growth }} />
    </svg>
  );
}

/** The brand hangs from the top edge like a seed pod; its sprout opens with the scroll */
function BrandPod({ growth }: { growth: ReturnType<typeof useSpring> }) {
  const leaf = useTransform(growth, [0, 1], [0.55, 1.15]);
  return (
    <Link
      to="/"
      aria-label="Earthly home"
      className="group absolute left-1/2 top-0 z-10 block h-[88px] w-[230px] -translate-x-1/2 text-mist lg:h-[104px] lg:w-[290px]"
    >
      <svg aria-hidden="true" viewBox="0 0 290 104" className="absolute inset-0 h-full w-full overflow-visible">
        <path
          fill="#123a21"
          d="M0 0H290C256 2 250 18 242 44C232 80 196 102 145 104C94 102 58 80 48 44C40 18 34 2 0 0Z"
        />
        <path d="M145 45V24" stroke="#f0f6ef" strokeWidth="3" strokeLinecap="round" />
        <motion.path
          style={{ scale: leaf, transformOrigin: '0% 100%', transformBox: 'fill-box' }}
          d="M145 29C145 17 154 9 167 9C167 21 158 30 145 29Z"
          fill="#d2ea6f"
        />
        <motion.path
          style={{ scale: leaf, transformOrigin: '100% 100%', transformBox: 'fill-box' }}
          d="M145 36C145 26 137 19 126 19C126 29 134 36 145 36Z"
          fill="#f0f6ef"
        />
      </svg>
      <span className="display absolute inset-x-0 bottom-[13px] text-center text-[1.7rem] leading-none transition-transform duration-300 group-hover:-translate-y-0.5 lg:bottom-[15px] lg:text-[2.15rem]">
        Earthly
      </span>
    </Link>
  );
}

interface NavbarProps {
  /** True on the landing page, where the bar is clear over the growth scene until it is scrolled past */
  heroOverlay?: boolean;
}

export function Navbar({ heroOverlay = false }: NavbarProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useEarthly();
  const { scrollYProgress } = useScroll();
  const growth = useSpring(useTransform(scrollYProgress, [0, 1], [0.04, 1]), {
    stiffness: 90,
    damping: 24,
  });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (!heroOverlay) {
        // Pages that open on the sky keep the bar clear until content moves under it
        setScrolledPastHero(window.scrollY > 6);
        return;
      }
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
        className={`${heroOverlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-40 h-[64px] transition-colors duration-300 ${
          scrolledPastHero ? 'bg-mist' : 'bg-transparent'
        }`}
      >
        <Branch side="left" growth={growth} />
        <Branch side="right" growth={growth} />
        <BrandPod growth={growth} />

        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            {location.pathname === '/' ? (
              navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAnchor(item.id)}
                  className={`${linkClass} text-ink/85 hover:text-ink`}
                >
                  {item.label}
                  <BranchLeaf />
                </button>
              ))
            ) : (
              <>
                <Link to="/" className={`${linkClass} text-ink/85 hover:text-ink`}>
                  Home
                  <BranchLeaf />
                </Link>
                <Link
                  to="/dashboard"
                  className={`${linkClass} ${
                    location.pathname === '/dashboard' ? 'text-neem' : 'text-ink/85 hover:text-ink'
                  }`}
                >
                  Dashboard
                  <BranchLeaf on={location.pathname === '/dashboard'} />
                </Link>
              </>
            )}
          </nav>

          {/* Small screens: the one thing worth a tap beside the menu */}
          <SideLink to={user ? '/dashboard' : '/login'}>
            {user ? `${user.current_points} pts` : 'Sign in'}
          </SideLink>

          <div className="hidden items-center gap-6 lg:flex">
            {user && heroOverlay && !scrolledPastHero ? (
              <Link
                to="/dashboard"
                className="btn-leaf bg-neem px-5 py-2.5 text-[0.95rem] font-semibold text-mist hover:bg-neem-deep"
              >
                Open dashboard
              </Link>
            ) : user ? (
              <>
                <Link to="/dashboard" className={`${linkClass} tabular text-neem hover:text-ink`}>
                  {user.full_name.split(' ')[0]} · {user.current_points} pts
                  <BranchLeaf />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                  className={`${linkClass} text-ink/85 hover:text-ink`}
                >
                  Sign out
                  <BranchLeaf />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={`${linkClass} text-ink/85 hover:text-ink`}>
                  Sign in
                  <BranchLeaf />
                </Link>
                <Link
                  to="/register"
                  className="btn-leaf bg-neem px-5 py-2.5 text-[0.95rem] font-semibold text-mist hover:bg-neem-deep"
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
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-ink lg:hidden"
          >
            <Menu className="h-6 w-6" />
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
            className="fixed inset-0 z-50 bg-humus/55 lg:hidden"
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
