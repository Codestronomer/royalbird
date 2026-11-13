'use client'

import { useEffect, useState } from 'react'
import Image, { type ImageProps } from 'next/image'
import styles from './coverImage.module.css'

type CoverImageProps = Omit<ImageProps, 'src' | 'onError'> & {
  src?: ImageProps['src']
  alt: string
  fallbackTitle: string
  tone?: 'paper' | 'dark'
}

/**
 * next/image wrapper that never renders a broken image: on load error or an
 * empty src it shows a centred title card that fills the same reserved box.
 */
export default function CoverImage({
  src,
  alt,
  fallbackTitle,
  tone = 'paper',
  fill = false,
  ...imgProps
}: CoverImageProps) {
  const [failed, setFailed] = useState(false)

  // A new src may load fine even after a previous one failed.
  useEffect(() => {
    setFailed(false)
  }, [src])

  const empty = !src || (typeof src === 'string' && src.trim() === '')

  if (empty || failed) {
    return (
      <div
        className={[styles.fallback, fill ? styles.fill : '', tone === 'dark' ? styles.dark : styles.paper].join(' ')}
        // Meaningful images keep their name; decorative ones (alt="") stay hidden.
        {...(alt.trim() ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      >
        <span>{fallbackTitle}</span>
      </div>
    )
  }

  return <Image {...imgProps} fill={fill} src={src} alt={alt} onError={() => setFailed(true)} />
}
