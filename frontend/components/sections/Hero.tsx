import Link from 'next/link';

export function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900"
      aria-labelledby="hero-title"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl dark:bg-blue-900/20" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-cyan-200/30 blur-3xl dark:bg-cyan-900/10" />

      <div className="page-container relative grid min-h-[34rem] items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="max-w-2xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-sm font-medium text-blue-700 shadow-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-blue-300">
            Polls made simple
          </span>
          <h1 id="hero-title" className="font-display text-4xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Make better decisions, <span className="text-blue-700 dark:text-blue-400">together.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Ask a clear question, collect votes, and follow the results as they come in.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/explore"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Explore polls
            </Link>
            <Link
              href="/create"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              Create a poll
            </Link>
          </div>
        </div>

        <aside className="relative mx-auto w-full max-w-lg" aria-label="How PollOrbit works">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">From question to result</p>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                3 simple steps
              </span>
            </div>
            <ol className="space-y-5">
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">1</span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Create your question</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Add answer options and choose when the poll closes.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-50 text-sm font-bold text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">2</span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Share it with people</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Let your community cast one vote in an active poll.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-sm font-bold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">3</span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Follow the results</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">See vote totals and percentages update live.</p>
                </div>
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </section>
  );
}
