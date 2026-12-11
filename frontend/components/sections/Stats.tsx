'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { AnimatedBackground } from '@/components/ui/AnimatedBackground';

interface Stat {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
  description?: string;
  icon?: React.ReactNode;
}

const stats: Stat[] = [
  {
    value: 500000,
    label: 'Polls Created',
    description: 'And counting every second',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    value: 12000000,
    label: 'Votes Cast',
    description: 'Real-time participation',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    value: 99.99,
    label: 'Uptime',
    suffix: '%',
    description: 'Enterprise-grade reliability',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    value: 150,
    label: 'Countries',
    description: 'Global reach',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    ),
  },
];

export function Stats({ className }: { className?: string }) {
  const [animatedValues, setAnimatedValues] = useState<number[]>([0, 0, 0, 0]);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          animateCounters();
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const animateCounters = () => {
    stats.forEach((stat, index) => {
      const duration = 2000;
      const startTime = Date.now();
      const startValue = 0;
      const endValue = stat.value;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing function
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (endValue - startValue) * easedProgress;

        setAnimatedValues((prev) => {
          const next = [...prev];
          next[index] = currentValue;
          return next;
        });

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      // Stagger animations
      setTimeout(animate, index * 200);
    });
  };

  const formatValue = (value: number, stat: Stat): string => {
    const formatted = value.toLocaleString('en-US', {
      minimumFractionDigits: stat.suffix === '%' ? 2 : 0,
      maximumFractionDigits: stat.suffix === '%' ? 2 : 0,
    });
    return `${stat.prefix || ''}${formatted}${stat.suffix || ''}`;
  };

  return (
    <section
      ref={sectionRef}
      id="stats"
      className={cn('relative overflow-hidden py-24 sm:py-32 lg:py-40', className)}
      aria-labelledby="stats-title"
    >
      {/* Animated Background */}
      <AnimatedBackground variant="grid" intensity="subtle" />
      <div className="absolute inset-0 bg-gradient-to-b from-primary-50/50 via-transparent to-cyan-50/50 dark:from-primary-900/10 dark:via-transparent dark:to-cyan-900/10" aria-hidden="true" />

      <div className="relative page-container px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 id="stats-title" className="font-display font-black text-display-md text-slate-900 dark:text-white mb-4">
            Trusted by <span className="gradient-text">millions</span> worldwide
          </h2>
          <p className="text-body-lg text-slate-600 dark:text-slate-300">
            Real numbers from our global community of creators and participants
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <article
              key={stat.label}
              className="group relative"
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >
              <div className="glass-strong rounded-3xl p-8 text-center border border-slate-200/50 dark:border-slate-700/50 relative overflow-hidden group-hover:border-primary-200/50 dark:group-hover:border-primary-800/50 transition-all duration-300">
                {/* Icon */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-cyan-500 text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-primary-500/25">
                  {stat.icon}
                </div>

                {/* Animated Number */}
                <div className="mb-2">
                  <span
                    className="font-display font-black text-display-lg text-slate-900 dark:text-white tabular-nums"
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)' }}
                  >
                    {formatValue(animatedValues[index], stat)}
                  </span>
                </div>

                {/* Label */}
                <h3 className="font-display font-semibold text-heading-md text-slate-900 dark:text-white mb-2">
                  {stat.label}
                </h3>

                {/* Description */}
                {stat.description && (
                  <p className="text-body-sm text-slate-500 dark:text-slate-400">
                    {stat.description}
                  </p>
                )}

                {/* Animated border */}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-primary-500 via-cyan-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl blur-lg -z-10"
                  aria-hidden="true"
                />
              </div>
            </article>
          ))}
        </div>

        {/* Live indicator */}
        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-3 px-6 py-3 glass-strong rounded-full border border-slate-200 dark:border-slate-700">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-body-sm font-medium text-slate-700 dark:text-slate-300">
              Live updates — numbers refresh in real-time
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}