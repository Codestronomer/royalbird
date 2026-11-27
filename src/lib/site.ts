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
