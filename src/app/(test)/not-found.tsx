import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl font-black text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-8">This resource could not be found.</p>
      <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold">
        Back to Home
      </Link>
    </main>
  );
}
