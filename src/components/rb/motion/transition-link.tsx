'use client';

import Link from 'next/link';
import { useCallback, type ComponentProps, type MouseEvent } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ENABLE_COVER_TRANSITION } from '~/content/flags';
import { awaitRouteCommit, cancelRouteCommit } from '~/components/rb/motion/transition-settled';

/**
 * Cover → issue-page shared-element transition (plans/006, spike).
 *
 * Wraps `next/link` with the same props. A click is intercepted only when all
 * of these hold: `ENABLE_COVER_TRANSITION`, `document.startViewTransition`
 * exists, `prefers-reduced-motion` is not `reduce`, it is a plain primary-button
 * *pointer* click (no modifier keys, not middle, not keyboard or assistive-tech
 * activation — those dispatch `detail: 0` — and not an explicit target), the
 * link is same-origin, and the path starts with `/comics/` and does not end
 * with `/read`. Anything else falls through to the normal Link behaviour, which
 * also keeps back/forward and browser navigation untouched.
 *
 * On an intercepted click the link's `.rb-cover` element is named `rb-cover` and
 * the destination page's large cover (`.rb-issue-cover .rb-cover`, named while
 * `data-rb-vt='cover'` is on `<html>`) is its landing spot, so the cover
 * travels. If the destination route has not committed by 2500ms after the
 * click, the transition is skipped instead of capturing the old page as the
 * "new" one; the navigation then lands plainly. In development, diagnostics
 * land on `window.__rbCoverTransitions` for verification.
 */

type CoverTransitionDiag = {
  href: string;
  from: string;
  /**
   * 'pending' until the update callback learns the outcome: 'settled' = the
   * route committed (resolved by TransitionSettled); 'skipped (deadline)' =
   * the 2500ms cap won and the transition was skipped; 'skipped (superseded)' =
   * a newer click replaced this one; 'error' = startViewTransition failed.
   */
  resolvedBy: 'pending' | 'settled' | 'skipped (deadline)' | 'skipped (superseded)' | 'skipped' | 'error';
  /** ms from click to `t.ready`; unset (-1) when the transition never animated. */
  readyMs: number;
  /** ms from click to the destination route's pathname commit. */
  settledMs: number | null;
  error?: string;
};

const inDev = process.env.NODE_ENV !== 'production';
const diagnostics: CoverTransitionDiag[] = [];

function record(entry: CoverTransitionDiag) {
  if (!inDev) return; // nothing on `window` in a production bundle
  diagnostics.push(entry);
  if (diagnostics.length > 25) diagnostics.shift();
  (window as unknown as { __rbCoverTransitions?: CoverTransitionDiag[] }).__rbCoverTransitions =
    diagnostics;
}

/** The current transition run; a newer one supersedes an older one. */
let activeRun = 0;
/**
 * The run a newer click has superseded, for honest diagnostics, plus that
 * run's named elements: the next run clears them before naming its own.
 */
let supersededRun = 0;
let previous: { cover: HTMLElement; issueCover: HTMLElement | null; run: number } | null = null;
const owned = new WeakMap<HTMLElement, number>();

function waitUntil(deadline: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, deadline - performance.now()));
  });
}

async function runCoverTransition(
  cover: HTMLElement,
  issueCover: HTMLElement | null,
  hrefPath: string,
  router: ReturnType<typeof useRouter>,
) {
  const run = ++activeRun;
  const started = performance.now();
  // Amended cap (plans/006): 2500ms from the click, covering the commit wait
  // and the decode wait. The old page must never be captured as the "new" one.
  const deadline = started + 2500;
  const root = document.documentElement;
  const mine = (el: HTMLElement) => owned.get(el) === run;

  // A newer navigation supersedes the older transition (click spam): clear its
  // names first, or the old capture below sees two elements named `rb-cover`
  // (the superseded one is still in the document, its cleanup blocked on the
  // deadline) and the new transition is skipped with a duplicate-name error.
  // Its pending route registration is dropped too, so a later commit cannot
  // resolve a dead promise.
  if (previous) {
    supersededRun = previous.run;
    previous.cover.style.removeProperty('view-transition-name');
    previous.issueCover?.style.removeProperty('view-transition-name');
    root.removeAttribute('data-rb-vt');
    cancelRouteCommit(previous.run);
  }
  previous = { cover, issueCover, run };

  // An origin page that already has its own large cover (clicking "Also from"
  // on an issue page) must not carry the name too: the inline 'none' beats the
  // CSS rule that names `.rb-issue-cover .rb-cover` while `data-rb-vt` is set,
  // so there is never a duplicate at capture time.
  if (issueCover && issueCover !== cover) {
    owned.set(issueCover, run);
    issueCover.style.setProperty('view-transition-name', 'none');
  }
  owned.set(cover, run);
  cover.style.setProperty('view-transition-name', 'rb-cover');
  root.setAttribute('data-rb-vt', 'cover');

  const clearNames = () => {
    if (mine(cover)) cover.style.removeProperty('view-transition-name');
    if (issueCover && mine(issueCover)) issueCover.style.removeProperty('view-transition-name');
  };

  const diag: CoverTransitionDiag = {
    href: hrefPath,
    from: window.location.pathname,
    resolvedBy: 'pending',
    readyMs: -1,
    settledMs: null,
  };
  record(diag);

  let settled = false;
  const committed = awaitRouteCommit(hrefPath, run).then(() => {
    settled = true;
    diag.settledMs = Math.round(performance.now() - started);
  });

  let transition: ViewTransition | null = null;
  try {
    transition = document.startViewTransition(() => {
      router.push(hrefPath);
      return (async () => {
        // Resolved by TransitionSettled once React has committed the target
        // route. No frame waits here: rendering is suppressed while this
        // callback's promise is pending.
        await Promise.race([committed, waitUntil(deadline)]);
        // Superseded by a newer run: its registration owns the pending state
        // now. Return without cancelling or skipping — a stale deadline must
        // not clear a newer run's resolver (checked by run, not by element,
        // because a newer click on a *different* cover leaves this cover's
        // ownership intact).
        if (activeRun !== run) return;
        if (!settled) {
          // The deadline won: the route never committed, so resolving now
          // would capture the old page as the "new" one — an old→old dissolve.
          // Skip instead; the navigation carries on and lands plainly.
          if (diag.resolvedBy === 'pending') diag.resolvedBy = 'skipped (deadline)';
          cancelRouteCommit(run);
          transition?.skipTransition();
          return;
        }
        diag.resolvedBy = 'settled';

        // The destination cover is usually a different file (different
        // `sizes`), so wait for it to decode — errors ignored — or the cover
        // would land as an empty frame.
        const img = document.querySelector<HTMLImageElement>('.rb-issue-cover img');
        if (img) {
          let decoded = false;
          await Promise.race([
            img.decode().then(
              () => {
                decoded = true;
              },
              () => {
                decoded = true; // errors ignored: the fallback title card shows
              },
            ),
            waitUntil(deadline),
          ]);
          if (!decoded) diag.error = 'decode deadline';
        }

        // The old state has been captured, so the names are no longer needed on
        // the origin elements. Clearing them here means a node React reuses
        // into the new route can neither block the destination's CSS name with
        // a surviving 'none' nor duplicate it.
        clearNames();
      })();
    });
  } catch (error) {
    // startViewTransition itself failed (e.g. duplicate names): navigate plainly.
    diag.resolvedBy = 'error';
    diag.error = String(error).slice(0, 120);
    cancelRouteCommit(run);
    root.removeAttribute('data-rb-vt');
    clearNames();
    router.push(hrefPath);
    return;
  }

  await transition.ready.then(
    () => {
      diag.readyMs = Math.round(performance.now() - started);
    },
    (error: unknown) => {
      // A skipped transition rejects `ready` with AbortError and never
      // animates. Own skips already wrote their resolvedBy; a superseded run
      // is marked by the run that replaced it.
      if ((error as { name?: string })?.name === 'AbortError') {
        if (diag.resolvedBy === 'pending') {
          diag.resolvedBy = supersededRun === run ? 'skipped (superseded)' : 'skipped';
        }
        return;
      }
      diag.resolvedBy = 'error';
      diag.error = String(error).slice(0, 120);
    },
  );
  await transition.finished.catch(() => undefined);

  if (activeRun === run) root.removeAttribute('data-rb-vt');
  clearNames();
}

type TransitionLinkProps = ComponentProps<typeof Link>;

export default function TransitionLink({ onClick, ...props }: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (!ENABLE_COVER_TRANSITION) return;
      if (typeof document.startViewTransition !== 'function') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      // Keyboard and assistive-tech activation (and `.click()`) dispatch a click
      // with `detail: 0`: never animate those, they use the plain Link path.
      if (event.detail === 0) return;
      if (props.target && props.target !== '_self') return;

      const rawHref = props.href;
      if (typeof rawHref !== 'string') return;
      const url = new URL(rawHref, window.location.href);
      if (url.origin !== window.location.origin) return;
      const path = url.pathname;
      if (!path.startsWith('/comics/') || path.endsWith('/read')) return;
      if (path === pathname) return; // same route: nothing to travel between

      const cover = event.currentTarget.closest<HTMLElement>('.rb-cover');
      if (!cover) return; // fall back to a normal navigation

      event.preventDefault();
      const issueCover = document.querySelector<HTMLElement>('.rb-issue-cover .rb-cover');
      void runCoverTransition(cover, issueCover, path, router);
    },
    [onClick, props.href, props.target, pathname, router],
  );

  return <Link {...props} onClick={handleClick} />;
}
