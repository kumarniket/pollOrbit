import Link from 'next/link';

const features = [
  {
    number: '01',
    title: 'Create a poll',
    description: 'Write a question, add multiple answer options, and set its schedule and location.',
    href: '/create',
    action: 'Start creating',
  },
  {
    number: '02',
    title: 'Find a poll',
    description: 'Search current polls and filter by category, status, or location in India.',
    href: '/explore',
    action: 'Browse polls',
  },
  {
    number: '03',
    title: 'See the results',
    description: 'Review participant totals and vote percentages, with live updates for active polls.',
    href: '/explore',
    action: 'View polls',
  },
];

export function Features() {
  return (
    <section id="features" className="bg-white py-16 dark:bg-slate-950 sm:py-20">
      <div className="page-container">
        <div className="mb-9 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">Polling, without the noise</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Everything you need to run a poll
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.number}
              href={feature.href}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-lg hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 dark:hover:bg-slate-900"
            >
              <span className="text-xs font-bold tracking-widest text-blue-700 dark:text-blue-400">{feature.number}</span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600 dark:text-slate-400">{feature.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 group-hover:text-blue-800 dark:text-blue-400 dark:group-hover:text-blue-300">
                {feature.action}
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
