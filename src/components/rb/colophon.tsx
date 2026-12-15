'use client';

import Link from 'next/link';
import BrandLogo from '~/components/brand/logo';
import ThemeToggle from '~/components/rb/theme-toggle';
import { useTheme } from '~/hooks/useTheme';
import { SITE_CONTACT, SITE_SOCIALS } from '~/lib/site';

/**
 * The colophon (direction.md §7.14): a Night-ground footer with the dark bird
 * mark, three link columns, social text links and a bottom line with the
 * copyright, contact email and the Appearance control. Text links only.
 */
export default function Colophon() {
  const year = new Date().getFullYear();

  return (
    <footer className="rb-colophon rb-ground-night">
      <div className="rb-wrap">
        <div className="rb-cols rb-colophon__grid">
          <div className="rb-colophon__brand">
            <BrandLogo dark width={120} />
            <p className="rb-small">Comics and animation from Abuja, Nigeria.</p>
          </div>

          <nav className="rb-colophon__col" aria-label="Read">
            <h2 className="rb-label">Read</h2>
            <ul>
              <li>
                <Link href="/comics">Comics</Link>
              </li>
              <li>
                <Link href="/blog">Journal</Link>
              </li>
              <li>
                <Link href="/#dispatch">The Dispatch</Link>
              </li>
            </ul>
          </nav>

          <nav className="rb-colophon__col" aria-label="Studio">
            <h2 className="rb-label">Studio</h2>
            <ul>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/about#contact">Contact</Link>
              </li>
              <li>
                <Link href="/about#work-with-us">Press and licensing</Link>
              </li>
            </ul>
          </nav>

          <nav className="rb-colophon__col" aria-label="Legal">
            <h2 className="rb-label">Legal</h2>
            <ul>
              <li>
                <Link href="/privacy">Privacy</Link>
              </li>
              <li>
                <Link href="/terms">Terms</Link>
              </li>
              <li>
                <Link href="/privacy#cookies">Cookies</Link>
              </li>
            </ul>
          </nav>
        </div>

        <ul className="rb-colophon__social" aria-label="Social links">
          {SITE_SOCIALS.map((social) => (
            <li key={social.name}>
              <a href={social.url} target="_blank" rel="noreferrer">
                {social.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="rb-colophon__base">
          <p className="rb-small">© {year} Royal Bird Studios</p>
          <a className="rb-colophon__mail" href={`mailto:${SITE_CONTACT.email}`}>
            {SITE_CONTACT.email}
          </a>
          <div className="rb-colophon__appearance">
            <span className="rb-label">Appearance</span>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
