import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-6xl font-black text-slate-900 mb-4">404</h1>
      <p className="text-lg text-slate-600 mb-8">
        We couldn&apos;t find the page or story you were looking for.
      </p>
      <Link
        href="/"
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold"
      >
        Back to Home
      </Link>
    </main>
  );
}
