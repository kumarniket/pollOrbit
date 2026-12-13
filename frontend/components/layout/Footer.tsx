import Link from 'next/link';
import { BrandLogo } from '@/components/layout/BrandLogo';

const footerLinks = [
  { label: 'Explore polls', href: '/explore' },
  { label: 'Create a poll', href: '/create' },
  { label: 'Dashboard', href: '/dashboard' },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="page-container flex flex-col gap-5 py-1 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center" aria-label="PollOrbit home">
          <BrandLogo className="h-auto w-[130px] shrink-0 overflow-hidden" />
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
