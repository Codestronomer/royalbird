import { Anton, Newsreader, Public_Sans } from 'next/font/google';

/**
 * App-wide Ink & Panel typefaces.
 *   Anton        — display / headings
 *   Newsreader   — long-form body
 *   Public Sans  — UI
 * Exposed as CSS variables consumed by `lab.css` (`--font-anton`, etc.).
 */
export const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

export const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
});

export const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
  display: 'swap',
});

export const inkFontVariables = [
  anton.variable,
  newsreader.variable,
  publicSans.variable,
].join(' ');
