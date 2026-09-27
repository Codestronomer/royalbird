// app/comics/[slug]/page.tsx
// 'use client'
import { notFound } from 'next/navigation';
import ComicReaderWrapper from '~/components/comic/comicReaderWrapper';
import { api } from '~/lib/api';
import { transformComic } from '~/lib/utils';
import type { Comic } from '~/types/comics';


export default async function ComicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let comic: Comic | null = null;
  try {
    const response = await api.getComic(slug);
    comic = response.success ? transformComic(response.data) : null;
  } catch {
    comic = null;
  }

  if (!comic?.pdfUrl) {
    notFound();
  }

  return (
    <ComicReaderWrapper
      pdfUrl={comic.pdfUrl}
      comic={{
        title: comic.title,
        publisher: comic.publisher,
        issueNumber: String(comic.issueNumber)
      }}
    />
  );
}