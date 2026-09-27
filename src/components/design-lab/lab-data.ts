export type LabDirection = 'a' | 'b' | 'c';

export interface LabDirectionMeta {
  id: LabDirection;
  name: string;
  tagline: string;
  description: string;
  fonts: string[];
  palette: { name: string; hex: string }[];
  principles: string[];
  risk: string;
}

export const DIRECTIONS: Record<LabDirection, LabDirectionMeta> = {
  a: {
    id: 'a',
    name: 'Ink & Panel',
    tagline: 'The site is a printed comic',
    description:
      'Newsprint paper, a panel grid with real gutters and registration marks used as structure. The brand runs on two inks — deep violet and crimson — with a violet→crimson gradient reserved for the registration rule and the logo underline. Cover art is never tinted or overprinted.',
    fonts: ['Anton (display)', 'Newsreader (reading)', 'Public Sans (UI)'],
    palette: [
      { name: 'Paper', hex: '#F3EFE6' },
      { name: 'Ink', hex: '#15130F' },
      { name: 'Ink violet', hex: '#5D27A5' },
      { name: 'Crimson', hex: '#BE123C' },
      { name: 'Indigo', hex: '#2C15B7' },
    ],
    principles: [
      'Panel grid with gutters as the core layout system',
      'Two inks — violet and crimson — carry all colour and type',
      'Violet→crimson gradient only in rules, logo underline and frames',
      'Artwork renders true: no tint, duotone, blend or opacity effects',
    ],
    risk: 'The gradient is decorative only — text always sits on paper or solid ink, never on the gradient.',
  },
  b: {
    id: 'b',
    name: 'Neo-Accra',
    tagline: 'Afrofuturist night city',
    description:
      'Draws from the comics’ own worlds — futuristic African cities and mythology. Night-city depth, duotone art, bold geometric pattern and kinetic type.',
    fonts: ['Space Grotesk (display)', 'Epilogue (body)', 'JetBrains Mono (meta)'],
    palette: [
      { name: 'Midnight', hex: '#0B0E14' },
      { name: 'Bone', hex: '#F5F1E6' },
      { name: 'Gold', hex: '#F2B705' },
      { name: 'Jade', hex: '#12B886' },
      { name: 'Clay', hex: '#D2542C' },
      { name: 'Indigo', hex: '#3B4CCA' },
    ],
    principles: [
      'Cinematic and cultural, but never more than two accents per view',
      'Duotone imagery and oversized numerals',
      'A single kinetic band, not scattered motion',
    ],
    risk: 'Closest to the current neon-gradient energy — needs discipline to feel intentional.',
  },
  c: {
    id: 'c',
    name: 'Newsstand',
    tagline: 'Editorial brutalism',
    description:
      'High-contrast, flat, heavy-type newsstand energy. No gradients, no glass. Typography and grid carry everything; the comic art provides the colour.',
    fonts: ['Archivo Black (display)', 'Public Sans (body)', 'JetBrains Mono (meta)'],
    palette: [
      { name: 'Paper', hex: '#FFFFFF' },
      { name: 'Black', hex: '#111111' },
      { name: 'Vermillion', hex: '#E4572E' },
      { name: 'Steel', hex: '#5B6470' },
      { name: 'Bone', hex: '#F2F0EB' },
    ],
    principles: [
      'Strict editorial grid with hairline rules',
      'Big left-aligned headlines, generous whitespace',
      'Minimal motion — state changes and one load reveal',
    ],
    risk: 'Can read austere for a creative publisher; needs strong art direction in imagery.',
  },
};

export const DIRECTION_LIST: LabDirection[] = ['a', 'b', 'c'];

export const isLabDirection = (value: string): value is LabDirection =>
  value === 'a' || value === 'b' || value === 'c';
