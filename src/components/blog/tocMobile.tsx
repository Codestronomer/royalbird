'use client'

import { useState } from 'react'
import { List } from 'lucide-react'
import TableOfContents from '~/components/blog/tableOfContents'

export default function TocMobile() {
  const [open, setOpen] = useState(false)

  return (
    <div className="ink-toc-fab-wrap">
      {open && (
        <div className="ink-toc-panel">
          <TableOfContents mobile />
        </div>
      )}
      <button
        type="button"
        className="ink-icon-btn"
        style={{ width: '3rem', height: '3rem' }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Table of contents"
        aria-expanded={open}
      >
        <List size={20} />
      </button>
    </div>
  )
}
