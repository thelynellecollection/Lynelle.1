import crypto from 'node:crypto';

export type OAuthProvider = 'facebook' | 'youtube';

const STATE_TTL_MS = 10 * 60 * 1000;
const MAX_PENDING_STATES = 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_SESSIONS = 5000;

interface PendingStateEntry {
  provider: OAuthProvider;
  nonceHash: string;
  expiresAt: number;
}

export interface ConnectedProviderInfo {
  connected: boolean;
  displayName?: string;
  handle?: string;
  connectedAt: string;
}

interface SessionEntry {
  providers: Partial<Record<OAuthProvider, { accessToken: string; displayName?: string; handle?: string; connectedAt: string }>>;
  expiresAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __lynelleOAuthStates?: Map<string, PendingStateEntry>;
  __lynelleOAuthSessions?: Map<string, SessionEntry>;
};

const pendingStates = (globalStore.__lynelleOAuthStates ??= new Map());
const sessions = (globalStore.__lynelleOAuthSessions ??= new Map());

export const STATE_COOKIE_NAME = 'oauth_state_nonce';
export const SESSION_COOKIE_NAME = 'oauth_session';

export function getAppUrl(): string {
  const raw = process.env['APP_URL'] || 'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

export function getExpectedOrigin(): string {
  return new URL(getAppUrl()).origin;
}

export function isAllowedRequestOrigin(
  originHeader: string | undefined,
  requestHost?: string | undefined
): boolean {
  if (!originHeader) return false;
  if (originHeader === getExpectedOrigin()) return true;

  const sharedUrl = process.env['SHARED_APP_URL'];
  if (sharedUrl) {
    try {
      if (originHeader === new URL(sharedUrl).origin) return true;
    } catch {
      // Ignore malformed SHARED_APP_URL
    }
  }

  if (
    process.env['NODE_ENV'] !== 'production' &&
    (originHeader === 'http://localhost:3000' || originHeader === 'http://127.0.0.1:3000')
  ) {
    return true;
  }

  // Allow exact same-origin browser requests on the active Cloud Run / custom domain host
  if (requestHost) {
    try {
      const parsed = new URL(originHeader);
      const validProtocol =
        process.env['NODE_ENV'] === 'production'
          ? parsed.protocol === 'https:'
          : parsed.protocol === 'http:' || parsed.protocol === 'https:';
      if (validProtocol && parsed.host.toLowerCase() === requestHost.toLowerCase()) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

export function getRedirectUri(provider: OAuthProvider): string {
  return `${getAppUrl()}/auth/callback/${provider}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createOAuthState(provider: OAuthProvider): { state: string; nonce: string } {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  pendingStates.set(state, {
    provider,
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS,
  });
  return { state, nonce };
}

export function consumeOAuthState(
  provider: OAuthProvider,
  incomingState: string | undefined,
  cookieNonce: string | undefined
): boolean {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;
  pendingStates.delete(incomingState);
  if (entry.expiresAt <= Date.now() || entry.provider !== provider) return false;

  const expectedBuf = Buffer.from(entry.nonceHash, 'utf8');
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  return (
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf)
  );
}

export function saveProviderSession(
  existingSessionId: string | undefined,
  provider: OAuthProvider,
  tokenInfo: { accessToken: string; displayName?: string; handle?: string }
): string {
  const now = Date.now();
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    sessions.delete(oldestKey);
  }
  const sid =
    existingSessionId && sessions.has(existingSessionId)
      ? existingSessionId
      : crypto.randomBytes(32).toString('hex');
  const prev = sessions.get(sid);
  sessions.set(sid, {
    providers: {
      ...(prev?.providers ?? {}),
      [provider]: {
        ...tokenInfo,
        connectedAt: new Date().toISOString(),
      },
    },
    expiresAt: now + SESSION_TTL_MS,
  });
  return sid;
}

export function getSessionProviders(
  sessionId: string | undefined
): Partial<Record<OAuthProvider, ConnectedProviderInfo>> {
  if (!sessionId) return {};
  const entry = sessions.get(sessionId);
  if (!entry) return {};
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return {};
  }
  const result: Partial<Record<OAuthProvider, ConnectedProviderInfo>> = {};
  for (const key of ['facebook', 'youtube'] as const) {
    const p = entry.providers[key];
    if (p) {
      result[key] = {
        connected: true,
        displayName: p.displayName,
        handle: p.handle,
        connectedAt: p.connectedAt,
      };
    }
  }
  return result;
}

export function disconnectProviderSession(
  sessionId: string | undefined,
  provider: OAuthProvider
): void {
  if (!sessionId) return;
  const entry = sessions.get(sessionId);
  if (!entry) return;
  delete entry.providers[provider];
}

export function renderOAuthCallbackHtml(
  provider: OAuthProvider,
  success: boolean,
  errorMessage?: string
): string {
  const payload = success
    ? { type: 'OAUTH_AUTH_SUCCESS', provider }
    : { type: 'OAUTH_AUTH_ERROR', provider, error: errorMessage || 'Authentication failed' };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusText = success
    ? 'Account linked successfully. This window will close automatically.'
    : 'Could not complete linking. You can close this window and try again.';

  return `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>OAuth Callback</title></head>
  <body>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
