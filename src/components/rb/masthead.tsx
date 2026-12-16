'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BrandLogo from '~/components/brand/logo';
import { useTheme } from '~/hooks/useTheme';
import MenuSheet from '~/components/rb/menu-sheet';
import ReadingRule from '~/components/rb/reading-rule';

/** Small serialisable props about the latest release, passed from the layout. */
export interface LatestRelease {
  href: string;
  /** e.g. "Swapped No. 01" */
  label: string;
  seriesTitle: string;
  coverImage: string;
}

export const PRIMARY_NAV = [
  { href: '/comics', label: 'Comics' },
  { href: '/blog', label: 'Journal' },
  { href: '/about', label: 'Studio' },
] as const;

/**
 * The Masthead (direction.md §7.1). One sticky bar on `--rb-bg` with the
 * masthead rule below it: the logo, the primary navigation, and (≥ 1200px,
 * off the home page) a crimson text link to the current release. Below 900px
 * the bar carries only the logo and a Menu button, which opens the menu sheet.
 * On articles a violet reading-progress rule runs along the bottom edge.
 */
export default function Masthead({ latestRelease }: { latestRelease: LatestRelease | null }) {
  const { theme } = useTheme();
  const pathname = usePathname();
  // closed → open → closing (exit transition plays) → closed. Closing unmounts
  // on the sheet's transitionend, with a safety timeout just over the 180ms exit.
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const open = phase === 'open';
  const closing = phase === 'closing';

  const onHome = pathname === '/';
  const isArticle = /^\/blog\/[^/]+$/.test(pathname);

  // Close the sheet on route change (no focus restore — the new page takes
  // over). A link click inside the sheet has already started the exit.
  useEffect(() => {
    setPhase((current) => (current === 'open' ? 'closing' : current));
  }, [pathname]);

  // The exit is 180ms; the safety timeout only ever fires if transitionend
  // never does (e.g. the tab was backgrounded mid-transition).
  useEffect(() => {
    if (phase !== 'closing') return;
    const timer = setTimeout(() => setPhase('closed'), 260);
    return () => clearTimeout(timer);
  }, [phase]);

  const openSheet = () => {
    setPhase('open');
  };

  /** Start the exit. Scroll lock and focus release happen at the start of
   * closing, so the page is interactive immediately (MenuSheet receives
   * `closing` and drops its own lock). */
  const requestClose = (restoreFocus: boolean) => {
    if (phase !== 'open') return;
    setPhase('closing');
    if (restoreFocus) menuBtnRef.current?.focus();
  };

  const sheetExited = () => setPhase('closed');

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="rb-masthead">
      <div className="rb-wrap rb-masthead__inner">
        <Link href="/" className="rb-masthead__logo" aria-label="Royal Bird Studios — front page">
          <BrandLogo dark={theme === 'dark'} width={120} />
        </Link>

        <nav className="rb-masthead__nav" aria-label="Primary">
          <ul>
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rb-masthead__link"
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {latestRelease && !onHome && (
          <Link
            href={latestRelease.href}
            className="rb-link rb-masthead__release"
          >
            {latestRelease.label}
          </Link>
        )}

        <button
          ref={menuBtnRef}
          type="button"
          className="rb-masthead__menu-btn"
          aria-expanded={open}
          aria-controls="rb-menu-sheet"
          onClick={() => (open ? requestClose(true) : openSheet())}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {phase !== 'closed' && (
        <MenuSheet
          latestRelease={latestRelease}
          closing={closing}
          onClose={requestClose}
          onExited={sheetExited}
        />
      )}

      {isArticle && <ReadingRule />}
    </header>
  );
}
