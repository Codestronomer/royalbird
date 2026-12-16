'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Cover from '~/components/rb/cover';
import ThemeToggle from '~/components/rb/theme-toggle';
import { PRIMARY_NAV, type LatestRelease } from '~/components/rb/masthead';
import { SITE_SOCIALS } from '~/lib/site';

interface MenuSheetProps {
  latestRelease: LatestRelease | null;
  /** True while the exit transition plays: the scroll lock is released and the
   * page is interactive again. Masthead unmounts the sheet on transitionend. */
  closing?: boolean;
  /** Called when the sheet should close. `restoreFocus` returns focus to the Menu button. */
  onClose: (restoreFocus: boolean) => void;
  /** Called once the exit transition has finished (or may be omitted). */
  onExited?: () => void;
}

/**
 * The mobile menu sheet (direction.md §7.1): a full-height panel under the bar,
 * on `--rb-bg`. Esc closes it, focus is trapped inside, page scroll is locked,
 * and it transitions in from −8px. Open and close are transitions on the same
 * properties, so reopening mid-exit retargets from the current state. The
 * links arrive with the sheet — one entrance per container — and leave with
 * the 180ms exit.
 */
export default function MenuSheet({ latestRelease, closing, onClose, onExited }: MenuSheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Kept in a ref so the mount-only focus/trap effect below never re-runs
  // (a re-run would pull focus back into the sheet while it is closing).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Lock page scroll while open; release it at the start of closing so the
  // page is interactive during the exit; always restore on unmount.
  useEffect(() => {
    if (closing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [closing]);

  // Focus the panel when it is open — on mount and again whenever `closing`
  // flips back to `false` (a reopen during the exit never unmounted it, so
  // Escape and the focus trap must work again — review 005, block item 3).
  // Trap Tab; close on Esc.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const focusables = (): HTMLElement[] =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
        ),
      );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current(true);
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
  }, []);

  // Refocus on mount and on every reopen (see the effect above for why).
  useEffect(() => {
    if (!closing) panelRef.current?.focus();
  }, [closing]);

  const close = () => onCloseRef.current(false);

  // The exit is a transition now; opacity (or transform) finishing on the
  // sheet itself is the unmount handoff. Child transitions are ignored.
  const handleTransitionEnd = (event: React.TransitionEvent) => {
    if (event.target !== event.currentTarget) return;
    if (!closing) return;
    if (event.propertyName !== 'opacity' && event.propertyName !== 'transform') return;
    onExited?.();
  };

  return (
    <div
      ref={panelRef}
      id="rb-menu-sheet"
      className="rb-menu-sheet"
      data-state={closing ? 'closing' : 'open'}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      inert={closing}
      onTransitionEnd={handleTransitionEnd}
    >
      <div className="rb-wrap rb-menu-sheet__inner">
        <nav aria-label="Pages" className="rb-menu-sheet__pages">
          <ul>
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="rb-display-m" onClick={close}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {latestRelease && (
          <div className="rb-menu-sheet__release">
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
                {latestRelease.label} · Read now
              </Link>
            </div>
          </div>
        )}

        <ul className="rb-menu-sheet__more">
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

        <div className="rb-menu-sheet__appearance">
          <span className="rb-label">Appearance</span>
          <ThemeToggle />
        </div>

        <ul className="rb-menu-sheet__social">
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
