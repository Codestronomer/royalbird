'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Cover from '~/components/rb/cover';
import ThemeToggle from '~/components/rb/theme-toggle';
import { PRIMARY_NAV, type LatestRelease } from '~/components/rb/masthead';
import { SITE_SOCIALS } from '~/lib/site';

interface MenuSheetProps {
  latestRelease: LatestRelease | null;
  /** Called when the sheet should close. `restoreFocus` returns focus to the Menu button. */
  onClose: (restoreFocus: boolean) => void;
}

/**
 * The mobile menu sheet (direction.md §7.1): a full-height panel under the bar,
 * on `--rb-bg`. Esc closes it, focus is trapped inside, page scroll is locked,
 * and it animates in from −8px with the links staggering 40ms apart.
 */
export default function MenuSheet({ latestRelease, onClose }: MenuSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Lock page scroll while open; always restore on close/unmount.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Focus the panel on open; trap Tab; close on Esc.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    panel.focus();

    const focusables = (): HTMLElement[] =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
        ),
      );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0]!;
      const last = list[list.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener('keydown', onKeyDown);
    return () => panel.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const close = () => onClose(false);

  return (
    <div
      ref={panelRef}
      id="rb-menu-sheet"
      className="rb-menu-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
    >
      <div className="rb-wrap rb-menu-sheet__inner">
        <nav aria-label="Pages" className="rb-menu-sheet__pages">
          <ul>
            {PRIMARY_NAV.map((item, index) => (
              <li key={item.href} style={{ '--i': index } as React.CSSProperties}>
                <Link href={item.href} className="rb-display-m" onClick={close}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {latestRelease && (
          <div className="rb-menu-sheet__release" style={{ '--i': PRIMARY_NAV.length } as React.CSSProperties}>
            <Cover
              src={latestRelease.coverImage}
              alt=""
              fallbackTitle={latestRelease.label}
              size="s"
              sizes="96px"
            />
            <div className="rb-menu-sheet__release-text">
              <p className="rb-label">{latestRelease.seriesTitle}</p>
              <Link href={latestRelease.href} className="rb-link" onClick={close}>
                {latestRelease.label} — Read now
              </Link>
            </div>
          </div>
        )}

        <ul className="rb-menu-sheet__more" style={{ '--i': PRIMARY_NAV.length + 1 } as React.CSSProperties}>
          <li>
            <Link href="/#dispatch" className="rb-menu-sheet__more-link" onClick={close}>
              The Dispatch
            </Link>
          </li>
          <li>
            <Link href="/about#contact" className="rb-menu-sheet__more-link" onClick={close}>
              Contact
            </Link>
          </li>
        </ul>

        <div className="rb-menu-sheet__appearance" style={{ '--i': PRIMARY_NAV.length + 2 } as React.CSSProperties}>
          <span className="rb-label">Appearance</span>
          <ThemeToggle />
        </div>

        <ul className="rb-menu-sheet__social" style={{ '--i': PRIMARY_NAV.length + 3 } as React.CSSProperties}>
          {SITE_SOCIALS.map((social) => (
            <li key={social.name}>
              <a href={social.url} target="_blank" rel="noreferrer" onClick={close}>
                {social.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
