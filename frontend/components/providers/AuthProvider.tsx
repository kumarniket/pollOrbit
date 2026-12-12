'use client';

import { useEffect, useRef } from 'react';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';
import { logger } from '@/lib/logger';
import { syncAuthenticatedUser } from '@/lib/userSync';

function CurrentUserSync() {
  const { getAccessTokenSilently, isAuthenticated, user } = useAuth0();
  const syncedSubject = useRef<string | null>(null);
  const auth0Id = user?.sub;
  const email = user?.email;
  const name = user?.name;
  const nickname = user?.nickname;

  useEffect(() => {
    if (!isAuthenticated || !auth0Id || syncedSubject.current === auth0Id) return;
    if (!email) {
      logger.error('Cannot sync authenticated user without an Auth0 email claim');
      return;
    }

    let active = true;
    const syncProfile = async () => {
      const accessToken = await getAccessTokenSilently();
      if (!accessToken) throw new Error('Auth0 did not return an access token');
      await syncAuthenticatedUser(accessToken, { sub: auth0Id, email, name, nickname });
      if (active) syncedSubject.current = auth0Id;
    };

    syncProfile().catch(error => logger.error('Failed to sync authenticated user', error));
    return () => {
      active = false;
    };
  }, [auth0Id, email, getAccessTokenSilently, isAuthenticated, name, nickname]);

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

  return (
    <Auth0Provider
      domain={process.env.NEXT_PUBLIC_AUTH0_DOMAIN || 'your-tenant.auth0.com'}
      clientId={process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || 'your-client-id'}
      authorizationParams={{
        redirect_uri: typeof window !== 'undefined'
          ? `${window.location.origin}${basePath}${basePath ? '/' : ''}`
          : '',
        audience: process.env.NEXT_PUBLIC_AUTH0_AUDIENCE,
        scope: 'openid profile email',
      }}
    >
      <CurrentUserSync />
      {children}
    </Auth0Provider>
  );
}
