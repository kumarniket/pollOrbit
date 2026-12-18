'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn, formatRelativeTime } from '@/lib/utils';
import { ChartBarIcon, MapPinIcon, ClockIcon } from '@heroicons/react/24/outline';

interface PollCardProps {
  poll: {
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
  };
  variant?: 'default' | 'compact' | 'featured';
  onClick?: () => void;
}

const statusConfig = {
  LIVE: { variant: 'success' as const, label: 'Live', icon: '🔴' },
  UPCOMING: { variant: 'primary' as const, label: 'Upcoming', icon: '⏳' },
  ENDED: { variant: 'default' as const, label: 'Ended', icon: '✅' },
  DRAFT: { variant: 'outline' as const, label: 'Draft', icon: '📝' },
};

export default function PollCard({ poll, variant = 'default', onClick }: PollCardProps) {
  const status = statusConfig[poll.status] || statusConfig.LIVE;
  const timeRemaining = poll.endTime ? getTimeRemaining(poll.endTime) : null;
  const location = typeof poll.state === 'object' && poll.state !== null ? poll.state.name : (poll.state || 'All India');

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const content = (
    <Card
      variant={variant === 'featured' ? 'interactive' : 'hover'}
      padding={variant === 'compact' ? 'md' : 'lg'}
      className={cn(
        'flex flex-col h-full',
        variant === 'featured' && 'lg:col-span-2',
        variant === 'compact' && 'max-w-xs'
      )}
    >
      <CardContent className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Badge variant={status.variant} dot={poll.status === 'LIVE'} dotColor={poll.status === 'LIVE' ? '#22c55e' : undefined} className="flex-shrink-0">
              {status.label}
            </Badge>
            {poll.category && (
              <Badge variant="outline" size="sm" className="flex-shrink-0">
                {poll.category}
              </Badge>
            )}
          </div>
          {timeRemaining && (
            <div className="flex items-center gap-1.5 text-body-sm text-slate-500 dark:text-slate-400 flex-shrink-0">
              <ClockIcon className="w-4 h-4" aria-hidden="true" />
              <span className="font-medium tabular-nums">{timeRemaining}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className={cn(
          'font-display font-semibold text-slate-900 dark:text-white mb-3 line-clamp-2',
          variant === 'featured' ? 'text-heading-md' : 'text-heading-sm'
        )}>
          {poll.title}
        </h3>

        {/* Description */}
        {poll.description && (
          <p className={cn(
            'text-slate-600 dark:text-slate-400 mb-4 line-clamp-2',
            variant === 'featured' ? 'text-body-md' : 'text-body-sm'
          )}>
            {poll.description}
          </p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 mt-auto pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-1.5 text-body-sm text-slate-500 dark:text-slate-400">
            <MapPinIcon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[150px]">{location}</span>
          </div>
          <div className="flex items-center gap-1.5 text-body-sm font-medium text-primary-600 dark:text-primary-400">
            <ChartBarIcon className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">{poll.totalVotes || 0} votes</span>
          </div>
          {poll.creator && (
            <div className="flex items-center gap-1.5 text-body-sm text-slate-500 dark:text-slate-400 ml-auto">
              {poll.creator.avatar ? (
                <img src={poll.creator.avatar} alt="" className="w-5 h-5 rounded-full" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center text-white text-xs font-medium">
                  {poll.creator.name.charAt(0)}
                </div>
              )}
              <span className="truncate max-w-[100px]">{poll.creator.name}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const article = variant === 'featured' ? (
    <motion.article whileHover={{ y: -4 }} className="group">{content}</motion.article>
  ) : (
    <motion.article whileHover={{ scale: 1.01 }} className={variant === 'compact' ? 'w-full' : ''}>
      {content}
    </motion.article>
  );

  return (
    <Link
      href={`/poll/?id=${encodeURIComponent(poll.pollId || String(poll.id))}`}
      onClick={handleClick}
      className={cn('block h-full', variant === 'featured' && 'lg:col-span-2', variant === 'compact' && 'w-full')}
    >
      {article}
    </Link>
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