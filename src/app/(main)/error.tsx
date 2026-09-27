'use client';

import { useEffect } from 'react';

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error:', error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-black text-slate-900 mb-4">Something went wrong</h1>
      <p className="text-slate-600 mb-8">
        We hit an unexpected error loading this page. Please try again.
      </p>
      <button
        onClick={reset}
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold"
      >
        Try again
      </button>
    </main>
  );
}
