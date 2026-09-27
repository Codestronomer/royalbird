'use client';

import { useTheme } from '~/hooks/useTheme';
import AppNav from './app-nav';
import AppFooter from './app-footer';

/**
 * App shell for the public site: applies the Ink & Panel design root
 * (white base, light/dark via `data-scheme`) and mounts the shared nav/footer.
 */
export default function InkShell({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <div className="lab lab-a v2 ink-app" data-bg="white" data-scheme={theme}>
      <a href="#main-content" className="v2-skip">
        Skip to content
      </a>
      <AppNav />
      <div id="main-content">{children}</div>
      <AppFooter />
    </div>
  );
}
