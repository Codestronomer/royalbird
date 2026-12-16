'use client';

import { useTheme } from '~/hooks/useTheme';
import Masthead, { type LatestRelease } from '~/components/rb/masthead';
import Colophon from '~/components/rb/colophon';
import RevealRoot from '~/components/rb/motion/reveal-root';
import TransitionSettled from '~/components/rb/motion/transition-settled';

/**
 * Public site shell. The `.rb` root carries the Edition tokens and the colour
 * scheme (`data-scheme`); every page renders inside it.
 *
 * The masthead (§7.1) and the colophon (§7.14) are mounted directly — the old
 * Ink nav and footer are no longer imported.
 */
export default function RbShell({
  children,
  latestRelease,
}: {
  children: React.ReactNode;
  latestRelease: LatestRelease | null;
}) {
  const { theme } = useTheme();

  return (
    <div className="rb" data-scheme={theme}>
      <a href="#main-content" className="rb-skip">
        Skip to content
      </a>
      <Masthead latestRelease={latestRelease} />
      <div id="main-content">{children}</div>
      <Colophon />
      <RevealRoot />
      <TransitionSettled />
    </div>
  );
}
