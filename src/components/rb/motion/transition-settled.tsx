'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Resolves the update promise of a cover view transition (plans/006) once React
 * has committed the target route. Mounted once in RbShell, next to RevealRoot.
 *
 * TransitionLink registers a pending navigation here and hands the returned
 * promise to `document.startViewTransition()`. When `usePathname()` reports the
 * target path, this effect resolves it, so the transition captures the *new*
 * page. React commits and runs effects without a frame, which matters: while
 * the update promise is pending the document's rendering is suppressed, so
 * nothing here may wait on requestAnimationFrame.
 */
export default function TransitionSettled() {
  const pathname = usePathname();

  useEffect(() => {
    if (pendingTarget !== null && pendingResolve !== null && pendingTarget === pathname) {
      const resolve = pendingResolve;
      pendingResolve = null;
      pendingTarget = null;
      resolve();
    }
  }, [pathname]);

  return null;
}

/** The pathname whose commit the active transition is waiting for. */
let pendingTarget: string | null = null;
let pendingResolve: (() => void) | null = null;

/**
 * Register a navigation to `pathname` and return a promise that resolves when
 * TransitionSettled sees that pathname. Only the latest registration is kept:
 * a newer navigation supersedes an older one.
 */
export function awaitRouteCommit(pathname: string): Promise<void> {
  pendingTarget = pathname;
  return new Promise<void>((resolve) => {
    pendingResolve = resolve;
  });
}

/**
 * Drop a pending registration. Called when a transition is superseded, fails to
 * start, or is skipped at its deadline: the navigation it waited for will land
 * plainly, and a later commit of the same pathname must not resolve the dead
 * promise.
 */
export function cancelRouteCommit() {
  pendingResolve = null;
  pendingTarget = null;
}
