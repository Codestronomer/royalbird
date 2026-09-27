import Link from 'next/link';
import type { Metadata } from 'next';
import { allFontVariables } from '~/components/design-lab/fonts';
import { DIRECTIONS, DIRECTION_LIST } from '~/components/design-lab/lab-data';
import '~/components/design-lab/lab.css';

export const metadata: Metadata = {
  title: 'Design Lab',
  robots: { index: false, follow: false },
};

export default function DesignLabIndex() {
  return (
    <div className={`lab ${allFontVariables}`}>
      <nav className="lab-nav">
        <div className="lab-shell lab-nav-inner">
          <span className="lab-brand">ROYAL BIRD</span>
          <span className="lab-mono lab-tag">Design Lab</span>
        </div>
      </nav>

      <header className="lab-hero">
        <div className="lab-shell">
          <p className="lab-mono lab-eyebrow">Three directions, same content</p>
          <h1 className="lab-display lab-title" style={{ fontSize: 'clamp(44px, 7vw, 88px)' }}>
            Pick a visual world
          </h1>
          <p className="lab-lede">
            Each direction is rendered against the same live content — hero, issue grid,
            issue detail and reader chrome — so you can judge them like for like.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
            <Link href="/design-lab/full" className="lab-btn lab-btn-accent">
              Full landing — v1
            </Link>
            <Link href="/design-lab/full-v2" className="lab-btn lab-btn-ghost">
              Full landing — v2 (revised)
            </Link>
          </div>
        </div>
      </header>

      <section className="lab-section">
        <div className="lab-shell">
          <div
            className="lab-grid"
            style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
          >
            {DIRECTION_LIST.map((id) => {
              const direction = DIRECTIONS[id];
              return (
                <Link
                  key={id}
                  href={`/design-lab/${id}`}
                  className="lab-card"
                  style={{ display: 'block' }}
                >
                  <div
                    className="lab-card-cover"
                    style={{ aspectRatio: '4 / 3', display: 'grid', placeItems: 'center' }}
                  >
                    <span className="lab-display" style={{ fontSize: 40, textAlign: 'center' }}>
                      {direction.name}
                    </span>
                  </div>
                  <div className="lab-card-body">
                    <p className="lab-mono lab-card-tag">{direction.tagline}</p>
                    <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
                      {direction.description}
                    </p>
                    <div className="lab-swatches" style={{ marginTop: 14 }}>
                      {direction.palette.slice(0, 6).map((swatch) => (
                        <div className="lab-swatch" key={swatch.hex}>
                          <span style={{ background: swatch.hex }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
