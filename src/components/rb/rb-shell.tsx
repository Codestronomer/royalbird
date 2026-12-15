'use client';

import { useTheme } from '~/hooks/useTheme';
import AppNav from '~/components/ink/app-nav';
import AppFooter from '~/components/ink/app-footer';

/**
 * Public site shell. The `.rb` root carries the Edition tokens and the colour
 * scheme (`data-scheme`); every page renders inside it.
 *
 * TEMPORARY BRIDGE: the old nav and footer are still mounted (each inside its
 * own legacy `.lab` wrapper so their styles keep working) until the Masthead
 * and Colophon replace them (direction.md §7.1, §7.14).
 */
export default function RbShell({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <div className="rb" data-scheme={theme}>
      <a href="#main-content" className="rb-skip">
        Skip to content
      </a>
      <div className="lab lab-a v2" data-bg="white" data-scheme={theme} style={{ minHeight: 0 }}>
        <AppNav />
      </div>
      <div id="main-content">{children}</div>
      <div className="lab lab-a v2" data-bg="white" data-scheme={theme} style={{ minHeight: 0 }}>
        <AppFooter />
      </div>
    </div>
  );
}
