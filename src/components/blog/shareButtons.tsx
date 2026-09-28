// components/blog/ShareButtons.tsx
'use client'

import { Share2, Twitter, Facebook, Linkedin, Link as LinkIcon, Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ShareButtonsProps {
  url: string
  title: string
  vertical?: boolean
}

export default function ShareButtons({ url, title, vertical = false }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)
  const [isMounted, setIsMounted] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsMounted(true);
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${url}` : ''

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(fullUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`,
    linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(fullUrl)}&title=${encodeURIComponent(title)}`
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be unavailable (insecure context / denied permission).
    }
  }

  return (
    <div className={`flex ${vertical ? 'flex-col items-center' : 'flex-row items-center gap-2'}`}>
      {vertical && (
        <div className="mb-3">
          <Share2 className="w-5 h-5" />
        </div>
      )}

      <div className={`flex ${vertical ? 'flex-col gap-2' : 'flex-row gap-2'}`}>
        <a
          href={isMounted ? shareLinks.twitter : '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-share-btn"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-4 h-4" />
        </a>

        <a
          href={isMounted ? shareLinks.facebook : '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-share-btn"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-4 h-4" />
        </a>

        <a
          href={isMounted ? shareLinks.linkedin : '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-share-btn"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="w-4 h-4" />
        </a>

        <button type="button" onClick={copyToClipboard} className="ink-share-btn" aria-label="Copy link">
          {copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}