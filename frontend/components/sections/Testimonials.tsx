'use client';

import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from '@heroicons/react/24/outline';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  rating: number;
  results?: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: "PollOrbit transformed how we gather team feedback. The real-time results feature means we can make decisions in minutes, not days. The AI insights caught trends we would have completely missed.",
    author: "Sarah Chen",
    role: "VP of Product",
    company: "Vercel",
    avatar: "SC",
    rating: 5,
    results: "40% faster decision making",
  },
  {
    id: 2,
    quote: "We ran a company-wide poll with 5,000+ employees across 12 time zones. Zero lag, beautiful analytics, and the team collaboration features made it effortless to share results with leadership.",
    author: "Marcus Johnson",
    role: "Engineering Director",
    company: "Stripe",
    avatar: "MJ",
    rating: 5,
    results: "94% participation rate",
  },
  {
    id: 3,
    quote: "The AI-powered sentiment analysis on our customer feedback polls is game-changing. It automatically categorizes thousands of open-text responses and highlights emerging issues before they become problems.",
    author: "Emily Rodriguez",
    role: "Head of Customer Experience",
    company: "Notion",
    avatar: "ER",
    rating: 5,
    results: "3x faster issue detection",
  },
  {
    id: 4,
    quote: "As a remote-first company, PollOrbit is our secret weapon for inclusive decision-making. The real-time visualizations make async discussions feel synchronous. Our team engagement scores have never been higher.",
    author: "David Park",
    role: "Founder & CEO",
    company: "Linear",
    avatar: "DP",
    rating: 5,
    results: "67% increase in engagement",
  },
  {
    id: 5,
    quote: "We use PollOrbit for everything from sprint retrospectives to product naming contests. The custom branding makes every poll feel like a native part of our product. Our users love the experience.",
    author: "Lisa Thompson",
    role: "Product Manager",
    company: "Figma",
    avatar: "LT",
    rating: 5,
    results: "2M+ votes collected",
  },
  {
    id: 6,
    quote: "The enterprise security features — SSO, audit logs, data residency — checked every box for our compliance team. Setup took 15 minutes. Now the whole org uses it for weekly pulse checks.",
    author: "James Wilson",
    role: "CTO",
    company: "Discord",
    avatar: "JW",
    rating: 5,
    results: "SOC 2 compliant in days",
  },
];

export function Testimonials({ className }: { className?: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const cardsPerView = typeof window !== 'undefined' ? (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1) : 3;
  const maxIndex = testimonials.length - cardsPerView;

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const newCardsPerView = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
      setCurrentIndex((prev) => Math.min(prev, testimonials.length - newCardsPerView));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-play
  useEffect(() => {
    if (!autoPlay) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(interval);
  }, [autoPlay, maxIndex]);

  const goToPrevious = useCallback(() => {
    setAutoPlay(false);
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    setTimeout(() => setAutoPlay(true), 10000);
  }, [maxIndex]);

  const goToNext = useCallback(() => {
    setAutoPlay(false);
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    setTimeout(() => setAutoPlay(true), 10000);
  }, [maxIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goToNext();
      else goToPrevious();
    }
    setTouchStart(null);
  };

  const visibleTestimonials = testimonials.slice(currentIndex, currentIndex + cardsPerView);

  return (
    <section
      id="testimonials"
      className={cn('py-24 sm:py-32 lg:py-40 bg-slate-50/50 dark:bg-slate-900/50', className)}
      aria-labelledby="testimonials-title"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="page-container px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12">
          <div>
            <Badge variant="primary" className="mb-4" size="lg">
              Trusted by Industry Leaders
            </Badge>
            <h2 id="testimonials-title" className="font-display font-black text-display-md text-slate-900 dark:text-white">
              Loved by <span className="gradient-text">teams everywhere</span>
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={goToPrevious}
              aria-label="Previous testimonial"
              className="w-12 h-12 rounded-xl"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={goToNext}
              aria-label="Next testimonial"
              className="w-12 h-12 rounded-xl"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
            style={{ scrollSnapType: 'x mandatory' }}
            role="list"
            aria-label="Customer testimonials"
          >
            {visibleTestimonials.map((testimonial, index) => (
              <article
                key={testimonial.id}
                className="flex-[0_0_auto] w-full sm:max-w-[calc(50%-1.5rem)] lg:max-w-[calc(33.333%-2rem)]"
                style={{ scrollSnapAlign: 'start' }}
                role="listitem"
              >
                <Card variant="hover" padding="lg" className="h-full border border-slate-200/50 dark:border-slate-700/50">
                  <CardContent className="flex flex-col h-full">
                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-4" aria-label={`${testimonial.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarIcon
                          key={i}
                          className={cn(
                            'w-5 h-5',
                            i < testimonial.rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-slate-300 dark:text-slate-600'
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    {/* Quote */}
                    <blockquote className="flex-1 mb-6">
                      <p className="text-body-lg text-slate-700 dark:text-slate-300 leading-relaxed">
                        &ldquo;{testimonial.quote}&rdquo;
                      </p>
                    </blockquote>

                    {/* Results */}
                    {testimonial.results && (
                      <div className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
                        <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300">
                          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          <span className="text-body-sm font-medium">{testimonial.results}</span>
                        </div>
                      </div>
                    )}

                    {/* Author */}
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div
                        className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center text-white font-semibold text-body-lg flex-shrink-0"
                        aria-hidden="true"
                      >
                        {testimonial.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">{testimonial.author}</p>
                        <p className="text-body-sm text-slate-500 dark:text-slate-400 truncate">
                          {testimonial.role} at {testimonial.company}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </article>
            ))}
          </div>

          {/* Scroll indicators */}
          <div className="flex justify-center gap-2 mt-8" role="tablist" aria-label="Testimonial navigation">
            {Array.from({ length: Math.ceil(testimonials.length / cardsPerView) }).map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === Math.floor(currentIndex / cardsPerView)}
                aria-label={`Go to testimonial group ${i + 1}`}
                onClick={() => {
                  setAutoPlay(false);
                  setCurrentIndex(i * cardsPerView);
                  setTimeout(() => setAutoPlay(true), 10000);
                }}
                className={cn(
                  'w-2.5 h-2.5 rounded-full transition-all duration-300',
                  i === Math.floor(currentIndex / cardsPerView)
                    ? 'bg-primary-600 w-8'
                    : 'bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500'
                )}
              />
            ))}
          </div>
        </div>

        {/* Company logos */}
        <div className="mt-16">
          <div className="flex items-center justify-center gap-12 flex-wrap opacity-60 hover:opacity-100 transition-opacity duration-300" aria-label="Company logos">
            {['Vercel', 'Stripe', 'Notion', 'Linear', 'Figma', 'Discord'].map((company) => (
              <span
                key={company}
                className="font-display font-bold text-body-lg text-slate-400 dark:text-slate-500"
              >
                {company}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}