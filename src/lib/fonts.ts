import { Anton, Newsreader, Public_Sans } from 'next/font/google';

/**
 * Edition typefaces (docs/design/direction.md §6.1).
 *   Newsreader  — display and text. Loaded with its optical-size axis (opsz 6–72)
 *                 so large sizes get the finer, higher-contrast cut, and with real
 *                 italics (the browser would otherwise synthesise them).
 *   Public Sans — interface: buttons, navigation, labels, forms.
 *   Anton       — headline display in this variant: one heavy condensed
 *                 weight for the identity statement and section displays.
 * Exposed as CSS variables consumed by `styles/rb/tokens.css`.
 */
export const newsreader = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

export const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

export const rbFontVariables = [newsreader.variable, publicSans.variable, anton.variable].join(' ');
