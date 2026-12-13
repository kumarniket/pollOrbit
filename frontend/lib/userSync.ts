import { apiFetch } from '@/lib/api';

export interface AuthenticatedProfile {
  sub?: string;
  email?: string;
  name?: string;
  nickname?: string;
}

const synchronizedSubjects = new Set<string>();
const inFlightSyncs = new Map<string, Promise<void>>();

export async function syncAuthenticatedUser(
  accessToken: string,
  profile?: AuthenticatedProfile
): Promise<void> {
  const auth0Id = profile?.sub;
  const email = profile?.email?.trim();
  if (!auth0Id) {
    throw new Error('The authenticated profile does not include a subject');
  }
  if (!email) throw new Error('The authenticated profile does not include an email address');
  if (synchronizedSubjects.has(auth0Id)) return;

  const pendingSync = inFlightSyncs.get(auth0Id);
  if (pendingSync) return pendingSync;

  const username = profile.name?.trim() || profile.nickname?.trim() || email.split('@')[0];
  const fullName = profile.name?.trim() || username;
  const syncRequest = (async () => {
    const response = await apiFetch('/api/users/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ email, username, fullName }),
    });

    if (!response.ok) {
      throw new Error(`Failed to sync user profile (${response.status} ${response.statusText})`);
    }
  })();
  inFlightSyncs.set(auth0Id, syncRequest);

  try {
    await syncRequest;
    synchronizedSubjects.add(auth0Id);
  } finally {
    inFlightSyncs.delete(auth0Id);
  }
}
