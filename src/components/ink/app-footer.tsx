'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, Mail, MapPin, Phone, X } from 'lucide-react';
import { SiInstagram, SiTiktok, SiYoutube } from '@icons-pack/react-simple-icons';
import SiLinkedin from '~/components/icons/linkedin';
import BrandLogo from '~/components/brand/logo';
import { useTheme } from '~/hooks/useTheme';
import { api } from '~/lib/api';
import { SITE_CONTACT } from '~/lib/site';

const SOCIALS = [
  { name: 'X', url: 'https://x.com/royalbirdcomics?s=21', icon: <X size={18} /> },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/royalbird_studios',
    icon: <SiInstagram size={18} />,
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com/@royalbirdstudios',
    icon: <SiYoutube size={18} />,
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@royalbirdcomics',
    icon: <SiTiktok size={18} />,
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/royal-bird-studios/',
    icon: <SiLinkedin size={18} />,
  },
];

const EXPLORE = [
  { href: '/comics', label: 'Comics' },
  { href: '/blog', label: 'Journal' },
  { href: '/about', label: 'About' },
  { href: '/about#contact', label: 'Contact' },
];

const LEGAL = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy#cookies', label: 'Cookies' },
];

export default function AppFooter() {
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [subState, setSubState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('sending');
    try {
      await api.subscribe(email.trim(), name.trim() || undefined);
      setSubState('done');
      setSubMessage('Check your inbox to confirm your subscription.');
      setEmail('');
      setName('');
    } catch {
      setSubState('error');
      setSubMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <footer className="v2-footer">
      <div className="lab-shell">
        {/* Newsletter */}
        <div className="v2-footer-news">
          <div>
            <h2 className="lab-display v2-footer-h">Stay updated with new releases</h2>
            <p className="v2-footer-blurb">
              New issues, journal posts and behind-the-scenes notes. No spam.
            </p>
          </div>
          <form className="v2-footer-form" onSubmit={handleSubscribe}>
            <label className="v2-footer-label" htmlFor="footer-name">
              Your name <span className="v2-footer-optional">(optional)</span>
            </label>
            <input
              id="footer-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="v2-input"
              placeholder="Your name"
            />
            <label className="v2-footer-label" htmlFor="footer-email">
              Email address
            </label>
            <div className="v2-footer-form-row">
              <input
                id="footer-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="v2-input"
                placeholder="you@example.com"
              />
              <button
                type="submit"
                className="lab-btn lab-btn-accent"
                disabled={subState === 'sending'}
              >
                {subState === 'sending' ? 'Subscribing…' : 'Subscribe'}
              </button>
            </div>
            {subState !== 'idle' && subMessage && (
              <p
                className={`v2-form-msg ${subState === 'error' ? 'is-error' : 'is-ok'}`}
                role="status"
                aria-live="polite"
              >
                {subMessage}
              </p>
            )}
            <p className="v2-footer-legal-note">
              By subscribing you agree to our <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </form>
        </div>

        {/* Directory */}
        <div className="v2-footer-grid">
          <div className="v2-footer-brand">
            <BrandLogo dark={theme === 'dark'} width={120} />
            <p className="v2-footer-note">
              Bringing a rich tapestry of stories, myths, and heroes to life through
              comics and authentic storytelling.
            </p>
            <ul className="v2-footer-social">
              {SOCIALS.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    aria-label={social.name}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="v2-footer-col" aria-label="Explore">
            <h3 className="v2-footer-h3">Explore</h3>
            <ul>
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="v2-footer-col" aria-label="Legal">
            <h3 className="v2-footer-h3">Legal</h3>
            <ul>
              {LEGAL.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="v2-footer-col">
            <h3 className="v2-footer-h3">Contact</h3>
            <ul className="v2-footer-contact">
              <li>
                <Mail className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>
              </li>
              <li>
                <Phone className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <a href={SITE_CONTACT.phoneHref}>{SITE_CONTACT.phoneDisplay}</a>
              </li>
              <li>
                <MapPin className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{SITE_CONTACT.city}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="v2-footer-bottom">
          <span>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Royal Bird
            Studios. All rights reserved.
          </span>
          <span className="v2-footer-made">
            Made with
            <Heart className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            for storytelling enthusiasts
          </span>
          <span className="v2-footer-lab">
            Original comics from Abuja, Nigeria
          </span>
        </div>
      </div>
    </footer>
  );
}
