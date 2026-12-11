'use client';

import { Button } from '@/components/ui/Button';
import { AnimatedBackground, FloatingOrbs, RadialGradient } from '@/components/ui/AnimatedBackground';
import { cn } from '@/lib/utils';
import { ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline';

interface CTAProps {
  className?: string;
}

export function CTA({ className }: CTAProps) {
  const features = [
    'Unlimited polls & responses',
    'Real-time analytics dashboard',
    'AI-powered insights',
    'Team collaboration',
    'Export data (CSV, PDF)',
    'Custom branding',
  ];

  return (
    <section
      id="cta"
      className={cn('relative overflow-hidden py-24 sm:py-32 lg:py-40', className)}
      aria-labelledby="cta-title"
    >
      {/* Animated Background */}
      <AnimatedBackground variant="orb" intensity="medium" interactive={true} />
      <FloatingOrbs count={4} />
      <RadialGradient
        colors={['rgba(37, 99, 235, 0.15)', 'rgba(6, 182, 212, 0.1)', 'transparent']}
        position="center"
      />

      <div className="relative page-container px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-strong border border-slate-200 dark:border-slate-700 mb-8 animate-slide-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
            </span>
            <span className="text-body-sm font-medium text-slate-700 dark:text-slate-300">
              Start free — no credit card required
            </span>
          </div>

          {/* Headline */}
          <h2
            id="cta-title"
            className="font-display font-black text-display-lg text-slate-900 dark:text-white mb-6 animate-slide-up"
            style={{ animationDelay: '0.1s' }}
          >
            Ready to create your first
            <br />
            <span className="gradient-text">poll in seconds?</span>
          </h2>

          {/* Subheadline */}
          <p className="text-body-lg text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Join 10,000+ teams making better decisions with PollOrbit. Free forever for individuals.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Button
              size="lg"
              leftIcon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              }
              rightIcon={<ArrowRightIcon className="w-5 h-5" />}
            >
              Create Free Account
            </Button>
            <Button variant="outline" size="lg">
              Schedule a Demo
            </Button>
          </div>

          {/* Features list */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            {features.map((feature, index) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-left p-4 glass rounded-xl border border-slate-200/50 dark:border-slate-700/50 hover:border-primary-200/50 dark:hover:border-primary-800/50 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                  <CheckIcon className="w-4 h-4 text-green-600 dark:text-green-400" aria-hidden="true" />
                </div>
                <span className="text-body-sm text-slate-700 dark:text-slate-300">{feature}</span>
              </div>
            ))}
          </div>

          {/* Trust line */}
          <p className="mt-10 text-body-sm text-slate-500 dark:text-slate-400 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            No credit card required · 14-day free trial · Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
}