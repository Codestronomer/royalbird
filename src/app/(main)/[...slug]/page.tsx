import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Page not found',
};

// Catch-all: any URL not matched by another route is a 404,
// rendered through (main)/not-found.tsx so it stays on-brand.
export default function CatchAllPage() {
  notFound();
}
