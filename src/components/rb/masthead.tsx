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
  const [open, setOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const onHome = pathname === '/';
  const isArticle = /^\/blog\/[^/]+$/.test(pathname);

  // Close the sheet on route change (no focus restore — the new page takes over).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const closeSheet = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) menuBtnRef.current?.focus();
  };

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
          onClick={() => (open ? closeSheet(true) : setOpen(true))}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open && <MenuSheet latestRelease={latestRelease} onClose={closeSheet} />}

      {isArticle && <ReadingRule />}
    </header>
  );
}
