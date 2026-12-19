'use client';
import { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { apiFetch } from '@/lib/api';
import { logger } from '@/lib/logger';

interface AdminStats {
  totalUsers: number;
  totalPolls: number;
  livePolls: number;
  endedPolls: number;
  totalVotes: number;
}

interface User {
  id: number;
  email: string;
  username: string;
  role: string;
  createdAt: string;
}

interface Poll {
  id: number;
  title: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'polls'>('stats');

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
      fetchUsers();
      fetchPolls();
    }
  }, [isAuthenticated]);

  const fetchStats = async () => {
    try {
      const token = await getAccessTokenSilently();
      const res = await apiFetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setStats(await res.json());
    } catch (error) { logger.error('Failed to fetch admin stats', error); }
  };

  const fetchUsers = async () => {
    try {
      const token = await getAccessTokenSilently();
      const res = await apiFetch('/api/admin/users?size=50', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.content || []);
      }
    } catch (error) { logger.error('Failed to fetch admin users', error); }
  };

  const fetchPolls = async () => {
    try {
      const token = await getAccessTokenSilently();
      const res = await apiFetch('/api/admin/polls?size=50', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPolls(data.content || []);
      }
    } catch (error) { logger.error('Failed to fetch admin polls', error); }
  };

  const handleDeletePoll = async (pollId: number) => {
    if (!confirm('Are you sure you want to delete this poll?')) return;
    try {
      const token = await getAccessTokenSilently();
      const res = await apiFetch(`/api/admin/polls/${pollId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchPolls();
        fetchStats();
      }
    } catch (error) { logger.error('Failed to delete poll', error, { pollId }); }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main className="min-h-screen flex flex-col items-center justify-center pt-28 text-center text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900">Please log in as admin.</main>
        <Footer />
      </div>
    );
  }
  // In a real app, you'd check user roles from token or API
  // For now, we assume if they reach here, they have access

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <main className="min-h-screen flex flex-col items-center justify-center pt-28 text-center text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900">Loading admin dashboard...</main>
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="max-w-7xl mx-auto p-8 pt-28 bg-slate-50 dark:bg-slate-900 min-h-screen flex flex-col">
        <h1 className="text-3xl font-bold mb-8 text-primary dark:text-white">Admin Dashboard</h1>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 dark:border-slate-700 mb-8">
        {['stats', 'users', 'polls'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 font-medium border-b-2 transition ${
              activeTab === tab ? 'border-primary text-primary dark:text-white' : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div className="grid md:grid-cols-5 gap-6">
          {[
            { label: 'Total Users', value: stats.totalUsers, color: 'bg-blue-500' },
            { label: 'Total Polls', value: stats.totalPolls, color: 'bg-primary' },
            { label: 'Live Polls', value: stats.livePolls, color: 'bg-green-500' },
            { label: 'Ended Polls', value: stats.endedPolls, color: 'bg-gray-500' },
            { label: 'Total Votes', value: stats.totalVotes, color: 'bg-accent' },
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700">
              <p className="text-sm text-gray-500 dark:text-slate-400 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Username</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4">{u.id}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">{u.username}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Polls Tab */}
      {activeTab === 'polls' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {polls.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4">{p.id}</td>
                    <td className="px-6 py-4 max-w-xs truncate">{p.title}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${statusColor(p.status)}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDeletePoll(p.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </main>
      <Footer />
    </div>
  );
}