import { storage } from '@/utils/storage';

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

const ACCESS_TOKEN_KEY = 'rasad.auth.access-token';
const REFRESH_TOKEN_KEY = 'rasad.auth.refresh-token';
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const API_BASE_URL = configuredApiUrl?.replace(/\/+$/, '');

let refreshInFlight: Promise<void> | null = null;

function getApiBaseUrl(): string {
  if (!API_BASE_URL || API_BASE_URL.includes('.invalid')) {
    throw new Error(
      'API URL is not configured. Set EXPO_PUBLIC_API_URL in the mobile app environment.',
    );
  }
  return API_BASE_URL;
}

async function readEnvelope<T>(response: Response): Promise<T> {
  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new Error(
      response.ok
        ? 'The server returned an invalid response.'
        : `Request failed with status ${response.status}.`,
    );
  }

  if (!response.ok || envelope.success !== true) {
    throw new Error(envelope.error?.message ?? `Request failed with status ${response.status}.`);
  }
  return envelope.data as T;
}

async function token(key: string): Promise<string | null> {
  return storage.getString(key);
}

async function saveTokens(tokens: TokenPair): Promise<void> {
  await Promise.all([
    storage.setString(ACCESS_TOKEN_KEY, tokens.accessToken),
    storage.setString(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([storage.remove(ACCESS_TOKEN_KEY), storage.remove(REFRESH_TOKEN_KEY)]);
}

export async function hasSessionTokens(): Promise<boolean> {
  return Boolean(
    (await token(ACCESS_TOKEN_KEY)) || (await token(REFRESH_TOKEN_KEY)),
  );
}

async function refreshTokens(): Promise<void> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const refreshToken = await token(REFRESH_TOKEN_KEY);
    if (!refreshToken) throw new Error('Your session has expired. Please sign in again.');

    try {
      const response = await fetch(`${getApiBaseUrl()}/app/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const nextTokens = await readEnvelope<TokenPair>(response);
      await saveTokens(nextTokens);
    } catch (error) {
      await clearTokens();
      throw new Error('Your session has expired. Please sign in again.', { cause: error });
    }
  })().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function send(path: string, options: RequestInit, retry = true): Promise<Response> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const accessToken = await token(ACCESS_TOKEN_KEY);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });
  if (
    response.status === 401 &&
    retry &&
    !path.startsWith('/app/auth/') &&
    (await token(REFRESH_TOKEN_KEY))
  ) {
    await refreshTokens();
    return send(path, options, false);
  }
  return response;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return readEnvelope<T>(await send(path, options));
}

export async function establishSession(tokens: TokenPair): Promise<void> {
  await saveTokens(tokens);
}

export async function logoutSession(): Promise<void> {
  const refreshToken = await token(REFRESH_TOKEN_KEY);
  try {
    if (refreshToken) {
      await apiRequest('/app/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    await clearTokens();
  }
}
