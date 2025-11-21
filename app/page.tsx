'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';

// We dynamically import the Map with ssr: false
// This works now because the parent (this file) is a Client Component
const BusMap = dynamic(() => import('../components/Map'), { 
  ssr: false,
  loading: () => <div className="flex h-screen items-center justify-center">Loading Map...</div>
});

export default function Home() {
  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <div className="absolute top-5 left-5 z-[1000] bg-white p-4 rounded-lg shadow-xl">
        <h1 className="text-xl font-bold text-black">College Bus Tracker</h1>
        <Link href="/driver">
          <button className="mt-3 bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 transition">
            Go to Driver Mode
          </button>
        </Link>
      </div>
      <BusMap />
    </main>
  );
}