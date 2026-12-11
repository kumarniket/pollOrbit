import Link from 'next/link';

const footerLinks = [
  { label: 'Explore polls', href: '/explore' },
  { label: 'Create a poll', href: '/create' },
  { label: 'Dashboard', href: '/dashboard' },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="page-container flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-600 text-xs font-bold text-white">P</span>
          PollOrbit
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-slate-500 transition hover:text-blue-700 dark:text-slate-400 dark:hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-slate-500 dark:text-slate-400">© {new Date().getFullYear()} PollOrbit</p>
      </div>
    </footer>
  );
}
