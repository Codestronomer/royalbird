'use client';

import { useEffect, useRef, useState } from 'react';

interface ShareButtonProps {
  /** Site-relative path, e.g. "/comics/breach". */
  url: string;
  title: string;
  /** Short text for the native share sheet (a logline). */
  text?: string;
}

/**
 * One Share button (§7.15). Uses the native share sheet where available;
 * otherwise opens a small menu: Copy link · WhatsApp · X · Email.
 */
export default function ShareButton({ url, title, text }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const absolute = () => `${window.location.origin}${url}`;

  const onShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url: absolute() });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(absolute());
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be unavailable in insecure contexts */
    }
  };

  const link = (kind: 'whatsapp' | 'x' | 'email') => {
    const u = typeof window === 'undefined' ? '' : absolute();
    const line = `${title}${text ? ` — ${text}` : ''}`;
    if (kind === 'whatsapp') return `https://wa.me/?text=${encodeURIComponent(`${line} ${u}`)}`;
    if (kind === 'x') return `https://x.com/intent/tweet?text=${encodeURIComponent(line)}&url=${encodeURIComponent(u)}`;
    return `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${line}\n${u}`)}`;
  };

  return (
    <div className="rb-share" ref={rootRef}>
      <button type="button" className="rb-link rb-link--plain rb-share__btn" aria-expanded={open} aria-haspopup="true" onClick={onShare}>
        Share
      </button>
      {open && (
        <div className="rb-share__menu" role="group" aria-label="Share this page">
          <button type="button" onClick={copy}>
            {copied ? 'Copied' : 'Copy link'}
          </button>
          <a href={link('whatsapp')} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={link('x')} target="_blank" rel="noopener noreferrer">
            X
          </a>
          <a href={link('email')}>Email</a>
        </div>
      )}
    </div>
  );
}
