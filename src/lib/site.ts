/**
 * Single source of truth for the studio's public contact details.
 * Use these everywhere (footer, about page, etc.) instead of hardcoding.
 */
export const SITE_CONTACT = {
  email: 'hello@royalbirdstudios.com', // the only public inbox (decided 15 Dec 2026)
  phoneDisplay: '+234 703 821 3288',
  phoneHref: 'tel:+2347038213288',
  city: 'Abuja, Nigeria',
  addressLines: ['21 Joseph Waku Street', '3rd Avenue, Gwarinpa', 'Abuja, Nigeria'],
} as const;

/**
 * The studio's public social profiles, as text links only (§6.7, §7.14).
 * Moved here from the old footer (src/components/ink/app-footer.tsx).
 */
export const SITE_SOCIALS = [
  { name: 'Instagram', url: 'https://www.instagram.com/royalbird_studios' },
  { name: 'YouTube', url: 'https://youtube.com/@royalbirdstudios' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@royalbirdcomics' },
  { name: 'X', url: 'https://x.com/royalbirdcomics?s=21' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/royal-bird-studios/' },
] as const;
