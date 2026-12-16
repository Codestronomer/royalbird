'use client';

import Link from 'next/link';
import { useCallback, type ComponentProps, type MouseEvent } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ENABLE_COVER_TRANSITION } from '~/content/flags';
import { awaitRouteCommit } from '~/components/rb/motion/transition-settled';

/**
 * Cover → issue-page shared-element transition (plans/006, spike).
 *
 * Wraps `next/link` with the same props. A click is intercepted only when all
 * of these hold: `ENABLE_COVER_TRANSITION`, `document.startViewTransition`
 * exists, `prefers-reduced-motion` is not `reduce`, it is a plain primary-button
 * click (no modifier keys, not middle, not an explicit target), the link is
 * same-origin, and the path starts with `/comics/` and does not end with `/read`.
 * Anything else falls through to the normal Link behaviour, which also keeps
 * back/forward, keyboard activation and browser navigation untouched.
 *
 * On an intercepted click the link's `.rb-cover` element is named `rb-cover` and
 * the destination page's large cover (`.rb-issue-cover`, named while
 * `data-rb-vt='cover'` is on `<html>`) is its landing spot, so the cover
 * travels. Diagnostics land on `window.__rbCoverTransitions` for verification.
 */

type CoverTransitionDiag = {
  href: string;
  from: string;
  /** 'settled' = resolved by TransitionSettled; 'timeout' = the 1500ms net. */
  resolvedBy: 'settled' | 'timeout' | 'error';
  /** ms from click to `t.ready` (the captured old and new states). */
  readyMs: number;
  /** ms from click to the destination route's pathname commit. */
  settledMs: number | null;
  error?: string;
};

const diagnostics: CoverTransitionDiag[] = [];

function record(entry: CoverTransitionDiag) {
  diagnostics.push(entry);
  if (diagnostics.length > 25) diagnostics.shift();
  (window as unknown as { __rbCoverTransitions?: CoverTransitionDiag[] }).__rbCoverTransitions =
    diagnostics;
}

/** The current transition run; a newer one supersedes an older one. */
let activeRun = 0;
/** The previous run's named elements; the next run clears them before naming its own. */
let previous: { cover: HTMLElement; issueCover: HTMLElement | null } | null = null;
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
  const deadline = started + 1500;
  const root = document.documentElement;
  const mine = (el: HTMLElement) => owned.get(el) === run;

  // A newer navigation supersedes the older transition (click spam): clear its
  // names first, or the old capture below sees two elements named `rb-cover`
  // (the superseded one is still in the document, its cleanup blocked on the
  // 1500ms deadline) and the new transition is skipped with a duplicate-name
  // error.
  if (previous) {
    previous.cover.style.removeProperty('view-transition-name');
    previous.issueCover?.style.removeProperty('view-transition-name');
    root.removeAttribute('data-rb-vt');
  }
  previous = { cover, issueCover };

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
    resolvedBy: 'timeout',
    readyMs: -1,
    settledMs: null,
  };
  record(diag);

  let settled = false;
  const committed = awaitRouteCommit(hrefPath).then(() => {
    settled = true;
    diag.settledMs = Math.round(performance.now() - started);
  });

  let transition: ViewTransition;
  try {
    transition = document.startViewTransition(() => {
      router.push(hrefPath);
      return (async () => {
        // Resolved by TransitionSettled once React has committed the target
        // route. No frame waits here: rendering is suppressed while this
        // callback's promise is pending.
        await Promise.race([committed, waitUntil(deadline)]);
        diag.resolvedBy = settled ? 'settled' : 'timeout';
        if (!mine(cover)) return; // superseded by a newer navigation

        // The destination cover is usually a different file (different
        // `sizes`), so wait for it to decode — errors ignored — or the cover
        // would land as an empty frame.
        const img = document.querySelector<HTMLImageElement>('.rb-issue-cover img');
        if (img) await Promise.race([img.decode().catch(() => undefined), waitUntil(deadline)]);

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
    root.removeAttribute('data-rb-vt');
    clearNames();
    router.push(hrefPath);
    return;
  }

  await transition.ready.catch((error: unknown) => {
    // A superseded transition (a newer click) is skipped: its ready rejects with
    // AbortError and it never animates. That is not a failure to resolve.
    diag.error = (error as { name?: string })?.name === 'AbortError' ? 'skipped (superseded)' : String(error).slice(0, 120);
    return undefined;
  });
  if (diag.error === undefined) diag.readyMs = Math.round(performance.now() - started);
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
