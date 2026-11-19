'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import BrandLogo from '~/components/brand/logo';
import { useTheme } from '~/hooks/useTheme';

const NAV_LINKS = [
  { href: '/comics', label: 'Comics' },
  { href: '/blog', label: 'Journal' },
  { href: '/about', label: 'About' },
];

export default function AppNav() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);

  // Shared Light/Dark control — rendered in the bar (desktop) and inside the mobile menu.
  const themeToggle = (
    <div className="lab-toggle" role="group" aria-label="Colour scheme">
      <button
        type="button"
        data-active={theme === 'light'}
        aria-pressed={theme === 'light'}
        onClick={() => setTheme('light')}
      >
        Light
      </button>
      <button
        type="button"
        data-active={theme === 'dark'}
        aria-pressed={theme === 'dark'}
        onClick={() => setTheme('dark')}
      >
        Dark
      </button>
    </div>
  );

  // Close the mobile menu on navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Reading-progress rule (rAF-throttled, passive).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <nav className="v2-nav" aria-label="Primary">
      <div className="lab-shell v2-nav-inner">
        <Link href="/" className="v2-nav-brand" aria-label="Royal Bird Studios — home">
          <BrandLogo dark={theme === 'dark'} width={108} />
        </Link>

        <div className="v2-nav-links">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="v2-nav-right">
          {themeToggle}

          <span className="v2-nav-divider" aria-hidden="true" />

          <Link href="/comics" className="lab-btn lab-btn-accent v2-nav-cta">
            <span>Read comics</span>
            <span className="v2-btn-icon" aria-hidden="true">
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
          </Link>

          <button
            type="button"
            className="v2-nav-burger"
            aria-expanded={menuOpen}
            aria-controls="v2-nav-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <X className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="v2-nav-menu" className="v2-nav-menu">
          <div className="lab-shell">
            <div className="v2-nav-menu-links">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="v2-nav-menu-review">
              <span className="v2-nav-menu-label">Appearance</span>
              {themeToggle}
            </div>
          </div>
        </div>
      )}

      <div className="v2-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>
    </nav>
  );
}
