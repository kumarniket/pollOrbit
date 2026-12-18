'use client';

import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { apiFetch, apiUrl } from '@/lib/api';
import { logger } from '@/lib/logger';

interface AnalyticsData {
  pollId: string;
  totalVotes: number;
  optionVoteCounts: Record<string, number>;
  optionPercentages: Record<string, number>;
}

export default function PollDashboard({ pollId }: { pollId: string }) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const res = await apiFetch(`/api/analytics/poll/${pollId}`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (error) {
      logger.error('Failed to fetch poll analytics', error, { pollId });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    const socket = new SockJS(apiUrl('/ws'));
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        client.subscribe(`/topic/poll/${pollId}`, () => {
          fetchAnalytics();
        });
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [pollId]);

  if (loading) return <div className="glass-strong rounded-xl p-8 text-center text-slate-500 dark:text-slate-400">Loading results...</div>;
  if (!analytics) return <div className="glass-strong rounded-xl p-8 text-center text-slate-400 dark:text-slate-300">Failed to load data</div>;

  return (
    <div className="glass-strong rounded-2xl p-8">
      <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Live Results</h2>
      <div className="space-y-6">
        {Object.entries(analytics.optionVoteCounts).map(([option, count]) => {
          const percentage = analytics.optionPercentages[option] || 0;
          return (
            <div key={option} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">{option}</span>
                <span className="text-slate-400 dark:text-slate-300">{count} votes ({percentage.toFixed(1)}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700/80 rounded-full h-3">
                <div
                  className="bg-slate-800 dark:bg-slate-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 text-center">
        Total Participants: {analytics.totalVotes}
      </p>
    </div>
  );
}
