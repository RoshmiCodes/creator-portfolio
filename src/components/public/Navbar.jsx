// src/components/public/Navbar.jsx
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'Reels', href: '#reels', id: 'reels' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Brands', href: '#collaborations', id: 'collaborations' },
  { label: 'Packages', href: '#services', id: 'services' },
];

export default function Navbar({ profile }) {
  const navWrapRef = useRef(null);
  const ctaRef = useRef(null);
  const ctaInnerRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('');

  const brandName = profile?.display_name || 'Shrijita Maitra';

  // Magnetic pull on "Book a Campaign" CTA
  useEffect(() => {
    const btn = ctaRef.current;
    const inner = ctaInnerRef.current;
    if (!btn || !inner) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference) and (any-pointer: fine)', () => {
      const handleMouseMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const deltaX = e.clientX - (rect.left + rect.width / 2);
        const deltaY = e.clientY - (rect.top + rect.height / 2);

        gsap.to(btn, {
          x: deltaX * 0.28,
          y: deltaY * 0.34,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        gsap.to(inner, {
          x: deltaX * 0.14,
          y: deltaY * 0.16,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      const handleMouseLeave = () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.65,
          ease: 'elastic.out(1, 0.45)',
          overwrite: 'auto',
        });

        gsap.to(inner, {
          x: 0,
          y: 0,
          duration: 0.65,
          ease: 'elastic.out(1, 0.45)',
          overwrite: 'auto',
        });
      };

      btn.addEventListener('mousemove', handleMouseMove);
      btn.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        btn.removeEventListener('mousemove', handleMouseMove);
        btn.removeEventListener('mouseleave', handleMouseLeave);
        gsap.killTweensOf([btn, inner]);
        gsap.set([btn, inner], { clearProps: 'x,y' });
      };
    });

    return () => mm.revert();
  }, []);

  // Scroll state, progress bar & active section tracking
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(Math.max(y / docHeight, 0), 1));
      } else {
        setScrollProgress(0);
      }

      const probeY = y + 180;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (probeY >= top && probeY < top + height) {
            current = item.id;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Close mobile dropdown on outside tap, Escape key, or desktop resize
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e) => {
      if (navWrapRef.current && !navWrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    const handleResize = () => {
      if (window.innerWidth > 820) setMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div
      ref={navWrapRef}
      className={`site-nav-wrap ${scrolled ? 'is-scrolled' : ''} ${
        menuOpen ? 'is-open' : ''
      }`}
    >
      <header className="site-nav">
        <div className="container site-nav__inner">
          {/* Brand Lockup with Circular Logo */}
          <a href="#top" className="site-nav__brand" onClick={closeMenu}>
            <img
              src="/logo.png"
              alt=""
              aria-hidden="true"
              className="site-nav__logo"
            />
            <span className="site-nav__name">
              {brandName}
              <span className="site-nav__dot" aria-hidden="true" />
            </span>
          </a>

          {/* Centered Desktop Links */}
          <nav className="site-nav__links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`site-nav__link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  <span>{item.label}</span>
                  <span className="site-nav__link-pip" aria-hidden="true" />
                </a>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="site-nav__actions">
            <a ref={ctaRef} href="#contact" className="site-nav__cta">
              <span ref={ctaInnerRef} className="site-nav__cta-inner">
                <span>Book a Campaign</span>
                <span className="site-nav__cta-icon" aria-hidden="true">
                  <ArrowUpRight size={14} />
                </span>
              </span>
            </a>

            {/* Editorial Two-Line Mobile Toggle */}
            <button
              type="button"
              className="site-nav__toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-dropdown"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="site-nav__burger" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        {/* Hairline Bottom Border + Subtle Scroll Progress */}
        <div className="site-nav__border" aria-hidden="true">
          <div
            className="site-nav__progress"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      {/* Sleek Compact Mobile Dropdown */}
      <nav
        id="mobile-nav-dropdown"
        className={`site-nav__dropdown ${menuOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
      >
        <div className="site-nav__dropdown-label">Navigate</div>

        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.href}
              href={item.href}
              style={{ '--item-idx': idx }}
              className={`site-nav__dropdown-link ${isActive ? 'is-active' : ''}`}
              onClick={closeMenu}
            >
              <span className="site-nav__dropdown-text">
                <span className="site-nav__dropdown-dot" aria-hidden="true" />
                {item.label}
              </span>
              <ArrowUpRight size={14} />
            </a>
          );
        })}

        <div className="site-nav__dropdown-divider" aria-hidden="true" />

        <a
          href="#contact"
          className="site-nav__dropdown-cta"
          onClick={closeMenu}
        >
          <span>Book a Campaign</span>
          <ArrowUpRight size={14} />
        </a>
      </nav>
    </div>
  );
}