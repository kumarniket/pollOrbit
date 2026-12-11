'use client';

import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '@/components/ui/Button';

export default function AuthButtons() {
  const { isAuthenticated, loginWithRedirect, logout, user } = useAuth0();

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 px-3 py-2 glass-strong rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center text-white font-medium text-sm">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
          <span className="text-body-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block">
            {user?.name || user?.email}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
            logout({ logoutParams: { returnTo: `${window.location.origin}${basePath}${basePath ? '/' : ''}` } });
          }}
        >
          Sign Out
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="sm" onClick={() => loginWithRedirect()}>
        Sign In
      </Button>
      <Button size="sm" leftIcon={
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      } onClick={() => {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
        loginWithRedirect({ appState: { returnTo: `${basePath}/create${basePath ? '/' : ''}` } });
      }}>
        Get Started
      </Button>
    </div>
  );
}