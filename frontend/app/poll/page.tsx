'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import PollDashboard from '@/components/PollDashboard';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AnimatedBackground } from '@/components/ui/AnimatedBackground';
import { cn, formatRelativeTime } from '@/lib/utils';
import { logger } from '@/lib/logger';
import { apiFetch } from '@/lib/api';
import { ArrowLeftIcon, ShareIcon, BookmarkIcon, FlagIcon, ChartBarIcon, ClockIcon, MapPinIcon, UserCircleIcon, CheckIcon, DocumentDuplicateIcon } from '@heroicons/react/24/outline';
import { QRCodeSVG } from 'qrcode.react';

interface PollOption {
  id: number;
  optionText: string;
  voteCount?: number;
  percentage?: number;
}

interface PollDetail {
  id: number;
  pollId: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: 'LIVE' | 'UPCOMING' | 'ENDED' | 'DRAFT' | 'CLOSED';
  options: PollOption[];
  totalVotes?: number;
  state?: { name: string } | string;
  category?: string;
  creator?: { name: string; email?: string; avatar?: string; id?: string };
  createdAt?: string;
  allowMultipleVotes?: boolean;
}

const statusConfig = {
  LIVE: { variant: 'success' as const, label: 'Live', bg: 'bg-green-500/10 text-green-700 dark:text-green-400 dark:bg-green-500/10' },
  UPCOMING: { variant: 'primary' as const, label: 'Upcoming', bg: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 dark:bg-blue-500/10' },
  ENDED: { variant: 'default' as const, label: 'Ended', bg: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 dark:bg-slate-500/10' },
  DRAFT: { variant: 'outline' as const, label: 'Draft', bg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 dark:bg-amber-500/10' },
  CLOSED: { variant: 'default' as const, label: 'Closed', bg: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 dark:bg-slate-500/10' },
};

export default function PollDetailPage() {
  const { getAccessTokenSilently, isAuthenticated, loginWithRedirect } = useAuth0();
  const [pollId, setPollId] = useState('');
  const [poll, setPoll] = useState<PollDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [voting, setVoting] = useState(false);
  const [votedOption, setVotedOption] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteError, setVoteError] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<SVGSVGElement | null>(null);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    if (!qrRef.current) return;
    const qrInner = qrRef.current.innerHTML;

    const width = 1080;
    const height = 1080;
    const brandColor = '#2563eb'; // Poll Orbit primary brand

    // QRCodeSVG renders modules in a 0..numCells viewBox; read it back so we can
    // scale the module-accurate QR paths up to fill the 520x520 white area.
    const viewBox = qrRef.current.getAttribute('viewBox') || '0 0 25 25';
    const numCells = Number(viewBox.split(' ')[2]) || 25;
    // 4-module quiet zone on each side of the QR code (scannability requirement)
    const quietModules = 4;
    const qrScale = 520 / (numCells + quietModules * 2);
    const qrOffset = quietModules * qrScale;
    const qrX = (width - 520) / 2; // 280
    const qrY = 190; // QR bottom = 710, leaves clean gap above badge

    // --- Dynamic Poll ID badge sizing ---
    const pollIdText = pollId || '—';
    const labelText = 'Poll ID';
    const labelFontSize = 14;
    const valueFontSize = 16;
    // Estimate text widths: monospace ~0.65em per char, label ~0.55em per char
    const labelWidth = labelText.length * labelFontSize * 0.55;
    const valueWidth = pollIdText.length * valueFontSize * 0.65;
    const badgePadding = 30;
    const badgeMinWidth = 240;
    const badgeWidth = Math.max(badgeMinWidth, Math.max(labelWidth, valueWidth) + badgePadding);
    const badgeX = width / 2 - badgeWidth / 2;
    const badgeY = 720; // badge bottom = 794
    const badgeHeight = 74; // compact pill, not a big static circle
    const badgeRx = 26;

    const brandedSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="orbit-border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2563eb"/>
            <stop offset="38%" stop-color="#7c3aed"/>
            <stop offset="68%" stop-color="#ec4899"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
          <linearGradient id="orbit-accent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#2563eb"/>
            <stop offset="50%" stop-color="#7c3aed"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
          <filter id="orbit-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#1e293b" flood-opacity="0.12"/>
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="#ffffff"/>
        <!-- Soft decorative glows -->
        <circle cx="80" cy="80" r="170" fill="#2563eb" opacity="0.035"/>
        <circle cx="1000" cy="960" r="210" fill="#ec4899" opacity="0.035"/>
        <!-- Mixed-color brand border -->
        <rect x="28" y="28" width="${width - 56}" height="${height - 56}" fill="none" stroke="url(#orbit-border)" stroke-width="12" rx="56"/>
        <rect x="54" y="54" width="${width - 108}" height="${height - 108}" fill="none" stroke="#eef2ff" stroke-width="2" rx="42"/>
        <!-- Heading -->
        <text x="${width / 2}" y="160" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="40" font-weight="800" fill="#111827" letter-spacing="-0.02em">Scan to Vote</text>
        <rect x="468" y="178" width="144" height="8" rx="4" fill="url(#orbit-accent)"/>
        <!-- QR area with generous quiet zone -->
        <g transform="translate(${qrX}, ${qrY})" filter="url(#orbit-shadow)">
          <rect x="-10" y="-10" width="540" height="540" rx="34" fill="#ffffff" stroke="#e9d5ff" stroke-width="3"/>
          <rect x="0" y="0" width="520" height="520" fill="#ffffff"/>
          <g transform="translate(${qrOffset}, ${qrOffset}) scale(${qrScale})" fill="#000000">${qrInner}</g>
        </g>
        <!-- Poll ID badge background (round box that stretches to fit label + value) -->
        <rect x="${badgeX}" y="${badgeY}" width="${badgeWidth}" height="${badgeHeight}" rx="${badgeRx}" fill="#f8fafc" stroke="#e2e8f0"/>
        <!-- Poll ID label (centered column, above value) -->
        <text x="${width / 2}" y="${badgeY + 28}" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${labelFontSize}" font-weight="700" fill="${brandColor}" letter-spacing="0.1em" style="text-transform: uppercase">Poll ID</text>
        <!-- Poll ID value (monospace, centered column, below label) -->
        <text x="${width / 2}" y="${badgeY + 58}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, monospace" font-size="${valueFontSize}" font-weight="800" fill="#111827" letter-spacing="0.03em">${pollIdText}</text>
        <!-- Brand name -->
        <text x="${width / 2}" y="845" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="48" font-weight="800" fill="#111827" letter-spacing="-0.02em">Poll Orbit</text>
        <!-- Tagline -->
        <text x="${width / 2}" y="900" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" fill="#6b7280" letter-spacing="0.16em" style="text-transform: uppercase">Vote Instantly</text>
      </svg>
    `;

    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(brandedSvg);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = `poll-orbit-${pollId}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const signInToVote = () => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    loginWithRedirect({
      appState: { returnTo: `${basePath}/poll/?id=${encodeURIComponent(pollId)}` },
    });
  };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    // Accept both numeric IDs and new random format (e.g., "1234567890-3-12-2026")
    if (!id) {
      setLoadError('A valid poll ID was not provided.');
      setLoading(false);
      return;
    }
    // Accept any non-empty ID - both numeric and random format
    setPollId(id);
  }, []);

  useEffect(() => {
    if (!pollId) return;

    let active = true;
    setLoading(true);
    setPoll(null);
    setLoadError('');
    setVotedOption(null);
    setHasVoted(false);

    const fetchPoll = async () => {
      try {
        const response = await apiFetch(`/api/polls?pollId=${encodeURIComponent(pollId)}`);
        if (!response.ok) {
          throw new Error(response.status === 404
            ? 'The poll you are looking for does not exist.'
            : `Failed to load poll (HTTP ${response.status})`);
        }

        const pollData: PollDetail = await response.json();
        if (pollData.pollId && pollData.pollId !== pollId) {
          throw new Error('The API returned a different poll than the one requested.');
        }

        let detailedPoll = pollData;
        try {
          const analyticsResponse = await apiFetch(`/api/analytics/poll/${encodeURIComponent(pollId)}`);
          if (analyticsResponse.ok) {
            const analytics = await analyticsResponse.json();
            detailedPoll = {
              ...pollData,
              totalVotes: analytics.totalVotes,
              options: pollData.options.map(option => ({
                ...option,
                voteCount: analytics.optionVoteCounts?.[option.optionText] || 0,
                percentage: analytics.optionPercentages?.[option.optionText] || 0,
              })),
            };
          }
        } catch (error) {
          logger.error('Failed to load poll analytics', error, { pollId });
        }

        if (active) setPoll(detailedPoll);
      } catch (error) {
        logger.error('Failed to load poll details', error, { pollId });
        if (active) setLoadError(error instanceof Error ? error.message : 'Failed to load poll details.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchPoll();
    return () => { active = false; };
  }, [pollId]);

  const handleVote = async (optionId: number) => {
    if (!isAuthenticated) {
      signInToVote();
      return;
    }
    setVoting(true);
    setVoteError('');
    try {
      if (!poll) throw new Error('Poll details are not loaded');
      const token = await getAccessTokenSilently();
      const response = await apiFetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pollId: poll.pollId || pollId, optionId }),
      });
      if (!response.ok) {
        throw new Error(`Failed to submit vote (HTTP ${response.status})`);
      }

      setVotedOption(optionId);
      setHasVoted(true);
      const analyticsResponse = await apiFetch(`/api/analytics/poll/${encodeURIComponent(poll.pollId || pollId)}`);
      if (analyticsResponse.ok) {
        const analytics = await analyticsResponse.json();
        setPoll(current => current ? {
          ...current,
          totalVotes: analytics.totalVotes,
          options: current.options.map(option => ({
            ...option,
            voteCount: analytics.optionVoteCounts?.[option.optionText] || 0,
            percentage: analytics.optionPercentages?.[option.optionText] || 0,
          })),
        } : current);
      }
    } catch (error) {
      logger.error('Failed to submit vote', error, { pollId, optionId });
      setVoteError(error instanceof Error ? error.message : 'Failed to submit vote.');
    } finally {
      setVoting(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: poll?.title,
          text: poll?.description,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      // Could show toast here
    }
    setShowShare(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <AnimatedBackground variant="mesh" intensity="subtle" />
        <Navbar />
        <main className="pt-16 lg:pt-18 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-body-lg text-slate-600 dark:text-slate-400">Loading poll...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <AnimatedBackground variant="mesh" intensity="subtle" />
        <Navbar />
        <main className="pt-16 lg:pt-18 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="font-display font-semibold text-heading-lg text-slate-900 dark:text-white mb-3">
              {loadError.includes('does not exist') ? 'Poll not found' : 'Unable to load poll'}
            </h2>
            <p className="text-body-lg text-slate-600 dark:text-slate-400 mb-8">
              {loadError || 'The poll you are looking for could not be loaded.'}
            </p>
            <Button leftIcon={<ArrowLeftIcon className="w-5 h-5" />} onClick={() => window.history.back()}>
              Back to Explore
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const status = statusConfig[poll.status] || statusConfig.ENDED;
  const isLive = poll.status === 'LIVE';
  const isEnded = poll.status === 'ENDED';
  const canVote = isLive && isAuthenticated && !hasVoted;
  const location = typeof poll.state === 'object' && poll.state !== null ? poll.state.name : (poll.state || 'All India');
  const timeRemaining = poll.endTime ? getTimeRemaining(poll.endTime) : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AnimatedBackground variant="mesh" intensity="subtle" />
      <Navbar />

      <main id="main-content" className="pt-16 lg:pt-18 pb-16 lg:pb-24">
        <div className="page-container px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            {/* Back button */}
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeftIcon className="w-5 h-5" />} className="mb-6" onClick={() => window.history.back()}>
              Back to Explore
            </Button>

            {/* Poll Card */}
            <Card variant="glass-lg" padding="xl" className="mb-8">
              <CardHeader className="mb-8">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <Badge variant={status.variant} dot={isLive} dotColor={isLive ? '#22c55e' : undefined} size="lg">
                    {status.label}
                  </Badge>
                  {poll.category && (
                    <Badge variant="outline" size="md">
                      {poll.category}
                    </Badge>
                  )}
                </div>
                <h1 className="font-display font-black text-display-sm text-slate-900 dark:text-white mb-4">
                  {poll.title}
                </h1>
                {poll.description && (
                  <p className="text-body-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                    {poll.description}
                  </p>
                )}
              </CardHeader>

              {/* Meta Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <ChartBarIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-caption text-slate-500 dark:text-slate-400">Total Votes</p>
                    <p className="font-display font-bold text-heading-sm text-slate-900 dark:text-white tabular-nums">{poll.totalVotes || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center">
                    <ClockIcon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-caption text-slate-500 dark:text-slate-400">{isLive ? 'Time Left' : 'Ended'}</p>
                    <p className="font-display font-medium text-body-md text-slate-900 dark:text-white">
                      {timeRemaining || (isEnded ? formatRelativeTime(poll.endTime) : 'Not started')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <MapPinIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-caption text-slate-500 dark:text-slate-400">Location</p>
                    <p className="font-display font-medium text-body-md text-slate-900 dark:text-white truncate">{location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center">
                    <UserCircleIcon className="w-5 h-5 text-pink-600 dark:text-pink-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-caption text-slate-500 dark:text-slate-400">Created by</p>
                    <p className="font-display font-medium text-body-md text-slate-900 dark:text-white truncate">
                      {poll.creator?.email ? (
                        <a
                          href={`mailto:${poll.creator.email}`}
                          title={`Email ${poll.creator.email}`}
                          aria-label={`${poll.creator.name}, contact email ${poll.creator.email}`}
                          className="underline decoration-dotted underline-offset-2 hover:text-primary-600 dark:hover:text-primary-400"
                        >
                          {poll.creator.name}
                        </a>
                      ) : (
                        poll.creator?.name || 'Anonymous'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Voting Section */}
              {isLive && !hasVoted && (
                <div className="border-t border-slate-200 dark:border-slate-700 pt-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-display font-semibold text-heading-md text-slate-900 dark:text-white">
                      {hasVoted ? 'Your Vote' : 'Cast Your Vote'}
                    </h3>
                    {!hasVoted && !isAuthenticated && (
                      <Button variant="outline" size="sm" onClick={signInToVote}>
                        Sign in to vote
                      </Button>
                    )}
                  </div>

                  <div className="space-y-3" role="group" aria-label="Poll options">
                    {poll.options.map((option, index) => {
                      const percentage = option.percentage || 0;
                      const isSelected = votedOption === option.id;
                      const voteCount = option.voteCount || 0;
                      const canVoteNow = canVote && !voting;

                      return (
                        <button
                          key={option.id}
                          onClick={() => canVoteNow && handleVote(option.id)}
                          disabled={!canVoteNow || voting}
                          className={cn(
                            'relative w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                            isSelected
                              ? 'border-slate-500 bg-slate-100 dark:border-slate-900 dark:bg-slate-950'
                              : 'border-slate-300 dark:border-slate-600 hover:border-primary-400 dark:hover:border-primary-600 bg-slate-50 dark:bg-slate-900/50',
                            !canVoteNow && 'opacity-60 cursor-not-allowed'
                          )}
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div className="flex items-center gap-4">
                            {/* Radio/Checkbox */}
                            <div className={cn(
                              'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
                              isSelected
                                ? 'border-slate-900 bg-slate-50'
                                : 'border-slate-600 dark:border-slate-500'
                            )}>
                              {isSelected && (
                                <svg className="w-3.5 h-3.5 text-slate-900 dark:text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>

                            {/* Option Text */}
                            <div className="flex-1 min-w-0">
                              <p className={cn(
                                'font-medium text-slate-900 dark:text-white truncate',
                                isSelected && 'text-slate-900 dark:text-white'
                              )}>
                                {option.optionText}
                              </p>
                              {(hasVoted || isEnded) && (
                                <div className="flex items-center gap-3 mt-2">
                                  <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-slate-500 rounded-full transition-all duration-500 ease-out"
                                      style={{ width: `${percentage}%` }}
                                      role="progressbar"
                                      aria-valuenow={Math.round(percentage)}
                                      aria-valuemin={0}
                                      aria-valuemax={100}
                                      aria-label={`${option.optionText}: ${percentage.toFixed(1)}%`}
                                    />
                                  </div>
                                  <span className="text-body-sm font-mono font-medium text-slate-500 dark:text-slate-400 w-16 text-right tabular-nums">
                                    {percentage.toFixed(1)}%
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Vote Count */}
                            {(hasVoted || isEnded) && (
                              <span className="text-body-sm font-medium text-slate-500 dark:text-slate-400 flex-shrink-0">
                                {voteCount} vote{voteCount !== 1 ? 's' : ''}
                              </span>
                            )}

                            {/* Voting indicator */}
                            {voting && isSelected && (
                              <svg className="animate-spin w-5 h-5 text-slate-900 dark:text-white" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                    {voteError && (
                      <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{voteError}</p>
                    )}

                  {hasVoted && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
                      <svg className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-300">Thanks for voting!</p>
                        <p className="text-body-sm text-green-700 dark:text-green-400">Your vote has been recorded. Results update in real-time.</p>
                      </div>
                    </div>
                  )}

                  {!isAuthenticated && !hasVoted && (
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-center">
                      <p className="text-blue-800 dark:text-blue-300 mb-3">Please sign in to cast your vote</p>
                      <Button onClick={signInToVote}>Sign In to Vote</Button>
                    </div>
                  )}

                  {isEnded && (
                    <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-center">
                      <p className="text-slate-600 dark:text-slate-400">This poll has ended. Final results are shown above.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                <Button variant="ghost" size="sm" leftIcon={<ShareIcon className="w-5 h-5" />} onClick={() => setShowShare(true)}>
                  Share
                </Button>
                <Button variant="ghost" size="sm" leftIcon={<BookmarkIcon className="w-5 h-5" />}>
                  Save
                </Button>
                <Button variant="ghost" size="sm" leftIcon={<FlagIcon className="w-5 h-5" />} className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                  Report
                </Button>
              </div>
            </Card>

            {/* Share Modal */}
            {showShare && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-fade-in" onClick={() => setShowShare(false)} role="dialog" aria-modal="true" aria-labelledby="share-title">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 id="share-title" className="font-display font-bold text-heading-md text-slate-900 dark:text-white">Share Poll</h3>
                    <button onClick={() => setShowShare(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                      <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* QR Code Section */}
                    <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-accent-50 to-primary-50 dark:from-slate-900 dark:to-slate-800 rounded-3xl border border-accent-200 dark:border-slate-700 shadow-lg">
                      <div className="relative inline-block">
                        <div className="absolute inset-0 bg-primary-500/10 rounded-2xl blur opacity-0 dark:opacity-100 animate-pulse" />
                        <div className="bg-white dark:bg-slate-900 border border-primary-200 dark:border-slate-700 rounded-2xl p-8 relative z-10 shadow-xl">
                          <h4 className="text-center font-display font-bold text-slate-900 dark:text-white text-xl mb-6 tracking-tight">
                            Scan to Vote
                          </h4>
                          <QRCodeSVG
                            ref={qrRef}
                            value={window.location.href}
                            size={240}
                            level="H"
                            includeMargin={false}
                            className="w-full h-auto"
                          />
                          <div
                            data-testid="share-poll-id"
                            className="mt-6 mx-auto w-full max-w-[240px] flex flex-col items-center justify-center text-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-2"
                          >
                            <span className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                              Poll ID
                            </span>
                            <span className="mt-1 w-full break-all text-center font-mono text-[11px] sm:text-xs font-bold leading-4 text-slate-900 dark:text-slate-100">
                              {pollId}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="mt-6 text-center font-display font-bold text-slate-900 dark:text-white text-2xl tracking-tight">
                        Poll Orbit
                      </p>
                      <p className="mt-2 text-center text-slate-500 dark:text-slate-400 text-sm uppercase tracking-widest">
                        Vote Instantly
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadQR}
                        leftIcon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        }
                        className="mt-6 border-primary-300 dark:border-slate-700 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                      >
                        Download QR
                      </Button>
                    </div>

                    {/* Link Section */}
                    <div className="space-y-2">
                      <label className="text-caption font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Poll Link</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            readOnly
                            value={window.location.href}
                            className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none"
                          />
                        </div>
                        <Button
                          variant="primary"
                          size="md"
                          className={cn("min-w-[100px]", copied && "bg-green-600 hover:bg-green-700 shadow-green-500/25")}
                          onClick={handleCopyLink}
                          leftIcon={copied ? <CheckIcon className="w-5 h-5" /> : <DocumentDuplicateIcon className="w-5 h-5" />}
                        >
                          {copied ? 'Copied' : 'Copy'}
                        </Button>
                      </div>
                    </div>

                    {/* Social Section */}
                    <div className="space-y-3">
                      <label className="text-caption font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Share to</label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          {
                            label: 'WhatsApp',
                            color: 'hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/20',
                            icon: <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.888 4.44-9.89 9.892-.001 1.879.444 3.742 1.307 5.339l-.865 3.161 3.181-.834z"/></svg>,
                            action: () => window.open(`https://wa.me/?text=${encodeURIComponent(`${poll.title}\n${window.location.href}`)}`, '_blank')
                          },
                          {
                            label: 'Twitter',
                            color: 'hover:bg-blue-50 hover:text-blue-400 dark:hover:bg-blue-900/20',
                            icon: <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" /></svg>,
                            action: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(poll.title)}&url=${encodeURIComponent(window.location.href)}`, '_blank')
                          },
                          {
                            label: 'LinkedIn',
                            color: 'hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20',
                            icon: <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>,
                            action: () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')
                          },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={(e) => { e.stopPropagation(); item.action(); }}
                            className={cn(
                              "flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 transition-all duration-200 group",
                              item.color
                            )}
                          >
                            <span className="text-slate-500 group-hover:scale-110 transition-transform">{item.icon}</span>
                            <span className="text-[10px] font-bold uppercase tracking-tight">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function getTimeRemaining(endTime: string): string {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return 'Ended';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}
