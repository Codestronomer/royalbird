// components/blog/TableOfContents.tsx
'use client'

import { useState, useEffect } from 'react';
import { Hash, Menu, X } from 'lucide-react';

interface Heading {
  level: number
  text: string
  id: string
}

interface TableOfContentsProps {
  mobile?: boolean
}

export default function TableOfContents({ mobile }: TableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(!mobile)
  const [headings, setHeadings] = useState<Heading[]>([])
  const [readingTime, setReadingTime] = useState(0)

  useEffect(() => {
    const extractHeadings = () => {
      const article = document.querySelector('article')
      const readTime = document.getElementById('readtime')
      if (readTime) {
        const timeText = readTime.textContent || '0'
        const timeMatch = /(\d+)\s*min/.exec(timeText)
        if (timeMatch && typeof timeMatch[1] === 'string') {
          setReadingTime(parseInt(timeMatch[1], 10))
        }
      }

      if (!article) return []

      const headingElements = article.querySelectorAll('h1, h2, h3, h4, h5, h6')
      const extracted: Heading[] = []

      headingElements.forEach((heading, index) => {
        const level = parseInt(heading.tagName.charAt(1))
        const text = heading.textContent || ''

        let id = heading.id
        if (!id) {
          id = text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
          heading.id = id
        }

        if (extracted.some(h => h.id === id)) {
          id = `${id}-${index}`
          heading.id = id
        }

        extracted.push({ level, text, id })
      })

      return extracted
    }

    const timeoutId = setTimeout(() => {
      setHeadings(extractHeadings())
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [])

  const handleHeadingClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    if (mobile) setIsOpen(false)

    const element = document.getElementById(id)
    if (element) {
      const headerOffset = 100
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset

      window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
      window.history.pushState(null, '', `#${id}`)
    }
  }

  return (
    <div className={mobile ? 'ink-toc-mobile' : ''}>
      {mobile && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full mb-4"
        >
          <div className="flex items-center gap-2">
            <Menu className="w-5 h-5" />
            <span className="lab-mono">Contents</span>
          </div>
          {isOpen ? <X className="w-5 h-5" /> : <Hash className="w-5 h-5" />}
        </button>
      )}

      {isOpen && headings.length > 0 && (
        <nav className={mobile ? '' : 'ink-toc-nav'}>
          <p className="ink-section-label">Navigation · {headings.length} sections</p>

          <div className="ink-toc-list">
            {headings.map((heading, index) => (
              <a
                key={index}
                href={`#${heading.id}`}
                onClick={(e) => handleHeadingClick(e, heading.id)}
                className={`ink-toc-link${heading.level === 1 ? ' is-top' : ''}`}
                style={{ paddingLeft: `${(heading.level - 1) * 0.9 + 0.6}rem` }}
              >
                {heading.text}
              </a>
            ))}
          </div>

          {!mobile && readingTime > 0 && (
            <div className="ink-toc-foot">
              <p className="lab-mono">{readingTime} min read</p>
            </div>
          )}
        </nav>
      )}

      {isOpen && headings.length === 0 && !mobile && (
        <p className="ink-tag">No headings found</p>
      )}
    </div>
  )
}
