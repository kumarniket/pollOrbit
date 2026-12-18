'use client';

import { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import PollCard from '@/components/PollCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AnimatedBackground } from '@/components/ui/AnimatedBackground';
import { MagnifyingGlassIcon, FunnelIcon, ChevronDownIcon, ArrowsUpDownIcon } from '@heroicons/react/24/outline';
import { apiFetch } from '@/lib/api';
import { logger } from '@/lib/logger';
import { POLL_CATEGORIES } from '@/lib/pollCategories';

interface Poll {
  id: number | string;
  pollId?: string;
  title: string;
  description?: string;
  status: 'LIVE' | 'UPCOMING' | 'ENDED' | 'DRAFT';
  endTime: string;
  totalVotes?: number;
  state?: { name: string } | string;
  category?: string;
  creator?: { name: string; avatar?: string };
  createdAt?: string;
}

const categories = ['All', ...POLL_CATEGORIES.map(({ label }) => label)];
const states = ['All India', 'West Bengal', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat', 'Kerala'];
const statuses = ['All', 'LIVE', 'UPCOMING', 'ENDED'];

export default function ExplorePolls() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedState, setSelectedState] = useState('All India');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'ending'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [filteredPolls, setFilteredPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchPolls = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await apiFetch('/api/polls/public?page=0&size=100&sort=createdAt,desc');
      if (!response.ok) {
        throw new Error(`Failed to load polls (HTTP ${response.status})`);
      }

      const data = await response.json();
      if (!Array.isArray(data.content)) {
        throw new Error('Poll list response did not contain a content array');
      }
      setPolls(data.content);
    } catch (error) {
      logger.error('Failed to load public polls', error);
      setPolls([]);
      setLoadError('Unable to load polls right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPolls();
  }, [fetchPolls]);

  // Filter polls
  useEffect(() => {
    let result = [...polls];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(poll =>
        poll.title.toLowerCase().includes(query) ||
        poll.description?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(poll => poll.category === selectedCategory);
    }

    if (selectedState !== 'All India') {
      result = result.filter(poll => {
        const state = typeof poll.state === 'object' ? poll.state?.name : poll.state;
        return state === selectedState;
      });
    }

    if (selectedStatus !== 'All') {
      result = result.filter(poll => poll.status === selectedStatus);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.totalVotes || 0) - (a.totalVotes || 0);
        case 'ending':
          return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
        case 'newest':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

    setFilteredPolls(result);
  }, [polls, searchQuery, selectedCategory, selectedState, selectedStatus, sortBy]);

  const hasActiveFilters = selectedCategory !== 'All' || selectedState !== 'All India' || selectedStatus !== 'All';

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedState('All India');
    setSelectedStatus('All');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AnimatedBackground variant="mesh" intensity="subtle" />
      <Navbar />

      <main id="main-content" className="pt-16 lg:pt-18">
        {/* Page Header */}
        <section className="py-16 lg:py-24 bg-white/50 dark:bg-slate-900/50 border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="page-container px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
                <div>
                  <Badge variant="primary" className="mb-4" size="lg">
                    <span className="relative flex h-2 w-2 mr-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                    </span>
                    Explore Polls
                  </Badge>
                  <h1 className="font-display font-black text-display-lg text-slate-900 dark:text-white mb-4">
                    Discover <span className="gradient-text">polls</span>
                  </h1>
                  <p className="text-body-lg text-slate-600 dark:text-slate-300 max-w-2xl">
                    Search active, upcoming, and ended polls. Filter by category, location, or status to find what matters to you.
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Button variant="outline" leftIcon={<FunnelIcon className="w-5 h-5" />} onClick={() => setShowFilters(!showFilters)}>
                    Filters {hasActiveFilters && <Badge variant="primary" size="sm" className="ml-1">{[selectedCategory !== 'All', selectedState !== 'All India', selectedStatus !== 'All'].filter(Boolean).length}</Badge>}
                  </Button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="glass-strong rounded-2xl p-4 border border-slate-200/50 dark:border-slate-700/50 mb-8">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Search polls by keyword, title, or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-transparent text-body-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                    aria-label="Search polls"
                  />
                </div>
              </div>

              {/* Filters Panel */}
              {showFilters && (
                <div className="glass-strong rounded-2xl p-6 border border-slate-200/50 dark:border-slate-700/50 mb-8 animate-slide-down">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <h2 className="font-display font-semibold text-heading-sm text-slate-900 dark:text-white">Filters</h2>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear all
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="label" htmlFor="filter-category">Category</label>
                      <select
                        id="filter-category"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-4 py-3 text-body-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                          backgroundPosition: 'right 12px center',
                        }}
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="filter-location">Location</label>
                      <select
                        id="filter-location"
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="w-full px-4 py-3 text-body-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                          backgroundPosition: 'right 12px center',
                        }}
                      >
                        {states.map((state) => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="filter-status">Status</label>
                      <select
                        id="filter-status"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full px-4 py-3 text-body-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                          backgroundPosition: 'right 12px center',
                        }}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="filter-sort">Sort By</label>
                      <select
                        id="filter-sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular' | 'ending')}
                        className="w-full px-4 py-3 text-body-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                          backgroundPosition: 'right 12px center',
                        }}
                      >
                        <option value="newest">Newest First</option>
                        <option value="popular">Most Popular</option>
                        <option value="ending">Ending Soon</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Results Info */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <p className="text-body-md text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-white">{filteredPolls.length}</span> poll{filteredPolls.length !== 1 ? 's' : ''} found
                </p>
                <div className="relative flex items-center gap-2">
                  <ArrowsUpDownIcon className="w-5 h-5 text-slate-400" aria-hidden="true" />
                  <select
                    aria-label="Sort public polls"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular' | 'ending')}
                    className="appearance-none cursor-pointer bg-transparent pr-5 text-body-sm text-slate-500 dark:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    <option value="newest">Sorted by newest</option>
                    <option value="popular">Sorted by popularity</option>
                    <option value="ending">Sorted by ending soon</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-0 w-4 h-4 text-slate-400" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Polls Grid */}
        <section className="py-16 lg:py-24">
          <div className="page-container px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <p className="py-16 text-center text-body-lg text-slate-600 dark:text-slate-400">Loading polls...</p>
              ) : loadError ? (
                <div className="py-16 text-center">
                  <p className="text-body-lg text-slate-600 dark:text-slate-400 mb-4">{loadError}</p>
                  <Button variant="outline" onClick={() => void fetchPolls()}>Retry</Button>
                </div>
              ) : filteredPolls.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPolls.map((poll, index) => (
                      <PollCard
                        key={poll.id}
                        poll={poll}
                        variant={index === 0 && filteredPolls.length > 1 ? 'featured' : 'default'}
                      />
                    ))}
                  </div>

                </>
              ) : (
                <div className="text-center py-24">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <MagnifyingGlassIcon className="w-12 h-12 text-slate-400" aria-hidden="true" />
                  </div>
                  <h2 className="font-display font-semibold text-heading-lg text-slate-900 dark:text-white mb-3">
                    No polls found
                  </h2>
                  <p className="text-body-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
                    Try adjusting your search or filters to discover more polls.
                  </p>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}