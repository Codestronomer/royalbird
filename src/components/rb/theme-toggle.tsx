'use client';

import { useTheme } from '~/hooks/useTheme';

/**
 * Appearance control — two text buttons, Light / Dark, with `aria-pressed`
 * (direction.md §7.1, §7.14). Shared by the menu sheet and the colophon.
 * No animation on the switch (§6.8).
 */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="rb-appearance" role="group" aria-label="Appearance">
      <button
        type="button"
        className="rb-appearance__btn"
        aria-pressed={theme === 'light'}
        onClick={() => setTheme('light')}
      >
        Light
      </button>
      <button
        type="button"
        className="rb-appearance__btn"
        aria-pressed={theme === 'dark'}
        onClick={() => setTheme('dark')}
      >
        Dark
      </button>
    </div>
  );
}
