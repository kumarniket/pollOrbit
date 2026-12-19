'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('Unhandled application rendering error', error, { digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white">
      <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Something went wrong</h2>
      <p className="text-slate-600 dark:text-slate-400">The error has been logged. Please try again.</p>
      <button
        onClick={() => reset()}
        className="rounded-lg bg-primary px-4 py-2 font-semibold text-white"
      >
        Try again
      </button>
    </main>
  );
}
