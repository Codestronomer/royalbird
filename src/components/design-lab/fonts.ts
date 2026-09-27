import {
  Anton,
  Archivo_Black,
  Epilogue,
  JetBrains_Mono,
  Newsreader,
  Public_Sans,
  Space_Grotesk,
} from 'next/font/google';

/**
 * Open-source typefaces used across the three design directions.
 * Each exposes a CSS variable so `lab.css` can swap families per direction.
 */

export const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

export const archivoBlack = Archivo_Black({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-archivo',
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

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const epilogue = Epilogue({
  subsets: ['latin'],
  variable: '--font-epilogue',
  display: 'swap',
});

export const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

/** All font variables, applied to the lab wrapper so every direction has access. */
export const allFontVariables = [
  anton.variable,
  archivoBlack.variable,
  newsreader.variable,
  publicSans.variable,
  spaceGrotesk.variable,
  epilogue.variable,
  jetbrains.variable,
].join(' ');
