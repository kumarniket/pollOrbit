'use client';
import { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import { logger } from '@/lib/logger';

interface UserPollSummary {
  id: number;
  pollId?: string;
  title: string;
  status: string;
  startTime: string;
  endTime: string;
  totalVotes: number;
}

export default function UserDashboard() {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0();
  const [createdPolls, setCreatedPolls] = useState<UserPollSummary[]>([]);
  const [votedPolls, setVotedPolls] = useState<UserPollSummary[]>([]);
  const [loadingCreated, setLoadingCreated] = useState(true);
  const [loadingVoted, setLoadingVoted] = useState(false);
  const [activeTab, setActiveTab] = useState<'created' | 'voted'>('created');

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyPolls();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && activeTab === 'voted') {
      fetchVotedPolls();
    }
  }, [isAuthenticated, activeTab]);

  const fetchMyPolls = async () => {
    try {
      const token = await getAccessTokenSilently();
      const res = await apiFetch('/api/polls/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCreatedPolls(data);
      }
    } catch (error) {
      logger.error('Failed to fetch user polls', error);
    } finally {
      setLoadingCreated(false);
    }
  };

  const fetchVotedPolls = async () => {
    try {
      setLoadingVoted(true);
      const token = await getAccessTokenSilently();
      const res = await apiFetch('/api/polls/voted', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setVotedPolls(data);
      }
    } catch (error) {
      logger.error('Failed to fetch voted polls', error);
    } finally {
      setLoadingVoted(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main className="flex flex-1 justify-center px-8 pb-12 pt-24">
          <section className="h-fit w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">Please Log In</h2>
            <p className="text-gray-600 dark:text-gray-400">Sign in to view your polls and voting history.</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const statusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'UPCOMING': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'ENDED': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 p-8 pt-28 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">My Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Welcome back, {user?.name || user?.nickname || 'User'}</p>
          </div>
          <img src={user?.picture || ''} alt="Profile" className="w-12 h-12 rounded-full" />
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('created')}
            className={`px-6 py-3 font-medium border-b-2 transition ${
              activeTab === 'created' ? 'border-primary text-primary' : 'border-transparent dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            My Created Polls
          </button>
          <button
            onClick={() => setActiveTab('voted')}
            className={`px-6 py-3 font-medium border-b-2 transition ${
              activeTab === 'voted' ? 'border-primary text-primary' : 'border-transparent dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            My Voting History
          </button>
        </div>

        {activeTab === 'created' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
            {loadingCreated ? (
              <div className="p-12 text-center">Loading...</div>
            ) : createdPolls.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-400 mb-4">You haven't created any polls yet.</p>
                <Link href="/create" className="text-accent font-medium hover:underline">Create your first poll</Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {createdPolls.map(poll => (
                  <Link key={poll.id} href={`/poll/?id=${encodeURIComponent(poll.pollId || String(poll.id))}`} className="block p-6 hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{poll.title}</h3>
                        <p className="text-sm text-gray-400 dark:text-gray-300 mt-1">
                          {new Date(poll.startTime).toLocaleDateString()} - {new Date(poll.endTime).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded ${statusColor(poll.status)}`}>
                          {poll.status}
                        </span>
                        <span className="text-sm text-gray-400 dark:text-gray-300">{poll.totalVotes} votes</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'voted' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-600 overflow-hidden">
            {loadingVoted ? (
              <div className="p-12 text-center">Loading...</div>
            ) : votedPolls.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-400 mb-4">You haven't voted on any polls yet.</p>
                <Link href="/explore" className="text-accent font-medium hover:underline">Explore polls to vote on</Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {votedPolls.map(poll => (
                  <Link key={poll.id} href={`/poll/?id=${encodeURIComponent(poll.pollId || String(poll.id))}`} className="block p-6 hover:bg-gray-50 dark:hover:bg-slate-700 transition">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{poll.title}</h3>
                        <p className="text-sm text-gray-400 dark:text-gray-300 mt-1">
                          {new Date(poll.startTime).toLocaleDateString()} - {new Date(poll.endTime).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded ${statusColor(poll.status)}`}>
                          {poll.status}
                        </span>
                        <span className="text-sm text-gray-400 dark:text-gray-300">{poll.totalVotes} votes</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
