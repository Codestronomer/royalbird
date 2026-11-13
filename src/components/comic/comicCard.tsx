import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import CoverImage from '~/components/comic/coverImage'
import type { ComicTitle } from '~/types/comics'

interface ComicCardProps {
  title: ComicTitle
  priority?: boolean
  onQuickLook?: (slug: string) => void
}

export default function ComicCard({ title, priority = false, onQuickLook }: ComicCardProps) {
  const issues = title.issueCount === 1 ? '1 issue' : `${title.issueCount} issues`

  return (
    <article className="ink-card">
      <div className="ink-card-media">
        <CoverImage
          src={title.coverImage}
          alt={title.seriesTitle}
          fallbackTitle={title.seriesTitle}
          fill
          sizes="(min-width: 1200px) 24vw, (min-width: 900px) 33vw, (min-width: 560px) 50vw, 100vw"
          priority={priority}
        />
      </div>
      <div className="ink-card-body">
        <div className="ink-meta-row">
          <span className="ink-tag">{title.genres[0]?.name ?? 'Comic'}</span>
          <span className="ink-tag">{issues}</span>
        </div>
        <h3 className="ink-card-title">
          <Link href={`/comics/${title.slug}`} className="ink-card-link">
            {title.seriesTitle}
          </Link>
        </h3>
        <div className="ink-card-foot">
          <span className="ink-tag">
            {title.latestIssueNumber ? `Latest · Issue ${title.latestIssueNumber}` : 'Ongoing'}
          </span>
          <span className="ink-read" aria-hidden="true">
            Read <ArrowRight size={14} />
          </span>
        </div>
      </div>
      {onQuickLook && (
        <button
          type="button"
          className="ink-card-quick"
          onClick={() => onQuickLook(title.slug)}
          aria-label={`Quick look: ${title.seriesTitle}`}
        >
          Quick look
        </button>
      )}
    </article>
  )
}
