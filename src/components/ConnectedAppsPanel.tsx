import { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Link2, Unlink } from 'lucide-react';
import type { LinkedAppRecord, SocialAppProvider } from '../types';

interface ConnectedAppsPanelProps {
  linkedApps: LinkedAppRecord[];
  onSaveLinkedApp: (input: {
    provider: SocialAppProvider;
    handleOrUrl: string;
    membershipNote: string;
    oauthVerified: boolean;
  }) => Promise<void>;
  onRemoveLinkedApp: (provider: SocialAppProvider) => Promise<void>;
}

interface OAuthStatusResponse {
  configured: { facebook: boolean; youtube: boolean };
  connected: {
    facebook?: { connected: boolean; displayName?: string; handle?: string };
    youtube?: { connected: boolean; displayName?: string; handle?: string };
  };
}

const PROVIDERS: Array<{
  id: SocialAppProvider;
  name: string;
  subtitle: string;
  placeholder: string;
  membershipPlaceholder: string;
  supportsOAuth: boolean;
}> = [
  {
    id: 'facebook',
    name: 'Facebook',
    subtitle: 'Link your Facebook profile to share favorites, RSVP alerts, and VIP community perks.',
    placeholder: 'https://facebook.com/yourname or @handle',
    membershipPlaceholder: 'Facebook community group / page note',
    supportsOAuth: true,
  },
  {
    id: 'youtube',
    name: 'YouTube & YouTube Premium',
    subtitle: 'Connect your YouTube channel or YouTube Premium member handle for video premieres and salon replays.',
    placeholder: 'https://youtube.com/@yourchannel or @handle',
    membershipPlaceholder: 'YouTube Premium Member',
    supportsOAuth: true,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Link your Instagram handle for giveaway tagging and kiln drop showcases.',
    placeholder: '@yourinstagram',
    membershipPlaceholder: 'Public creator or member profile',
    supportsOAuth: false,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    subtitle: 'Connect your TikTok handle for unboxing features and studio behind-the-scenes clips.',
    placeholder: '@yourtiktok',
    membershipPlaceholder: 'Member unboxing & community',
    supportsOAuth: false,
  },
];

export function ConnectedAppsPanel({
  linkedApps,
  onSaveLinkedApp,
  onRemoveLinkedApp,
}: ConnectedAppsPanelProps) {
  const [oauthStatus, setOauthStatus] = useState<OAuthStatusResponse | null>(null);
  const [handles, setHandles] = useState<Record<SocialAppProvider, string>>({
    facebook: '',
    youtube: '',
    instagram: '',
    tiktok: '',
  });
  const [notes, setNotes] = useState<Record<SocialAppProvider, string>>({
    facebook: '',
    youtube: 'YouTube Premium Member',
    instagram: '',
    tiktok: '',
  });
  const [connectingProvider, setConnectingProvider] = useState<'facebook' | 'youtube' | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const refreshOAuthStatus = async () => {
    try {
      const resp = await fetch('/api/oauth/status', { credentials: 'include' });
      if (!resp.ok) return;
      const data = (await resp.json()) as OAuthStatusResponse;
      setOauthStatus(data);

      for (const provider of ['facebook', 'youtube'] as const) {
        const info = data.connected[provider];
        if (info?.connected) {
          const existing = linkedApps.find((a) => a.provider === provider);
          if (!existing || !existing.oauthVerified) {
            await onSaveLinkedApp({
              provider,
              handleOrUrl: info.handle || info.displayName || `${provider} verified account`,
              membershipNote:
                provider === 'youtube' ? 'YouTube / YouTube Premium OAuth Verified' : 'Facebook OAuth Verified',
              oauthVerified: true,
            });
          }
        }
      }
    } catch {
      // Non-fatal when preview backend is restarting
    }
  };

  useEffect(() => {
    void refreshOAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const nextHandles: Record<SocialAppProvider, string> = {
      facebook: '',
      youtube: '',
      instagram: '',
      tiktok: '',
    };
    const nextNotes: Record<SocialAppProvider, string> = {
      facebook: '',
      youtube: 'YouTube Premium Member',
      instagram: '',
      tiktok: '',
    };
    for (const app of linkedApps) {
      nextHandles[app.provider] = app.handleOrUrl;
      nextNotes[app.provider] = app.membershipNote;
    }
    setHandles(nextHandles);
    setNotes(nextNotes);
  }, [linkedApps]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        setErrorMessage('');
        setStatusMessage('External account linked via OAuth.');
        void refreshOAuthStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        setErrorMessage(event.data.error || 'OAuth linking did not complete.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOAuthConnect = async (provider: 'facebook' | 'youtube') => {
    setErrorMessage('');
    setStatusMessage('');
    setConnectingProvider(provider);
    try {
      const resp = await fetch(`/api/oauth/${provider}/url`, { credentials: 'include' });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        setConnectingProvider(null);
        setErrorMessage(
          data.error ||
            `Direct ${provider} OAuth requires app credentials in Settings > Secrets. You can still save your profile handle below right now.`
        );
        return;
      }

      const popup = window.open(data.url, 'lynelle_oauth_popup', 'width=600,height=700');
      if (!popup) {
        setConnectingProvider(null);
        setErrorMessage('Please allow popups for this site to connect your account.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(() => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        void refreshOAuthStatus();
      }, 500);
    } catch {
      setConnectingProvider(null);
      setErrorMessage('Could not start OAuth linking right now.');
    }
  };

  const handleSaveManual = async (provider: SocialAppProvider) => {
    setErrorMessage('');
    setStatusMessage('');
    const val = handles[provider].trim();
    if (!val) {
      setErrorMessage(`Enter your ${provider} handle or profile link first.`);
      return;
    }
    if (/^(javascript|data|vbscript):/i.test(val)) {
      setErrorMessage('Please enter a standard handle (@username) or https:// profile link.');
      return;
    }
    const existing = linkedApps.find((a) => a.provider === provider);
    await onSaveLinkedApp({
      provider,
      handleOrUrl: val.slice(0, 200),
      membershipNote: (notes[provider] || '').trim().slice(0, 120),
      oauthVerified: Boolean(existing?.oauthVerified),
    });
    setStatusMessage(`Saved your ${provider} link to your account.`);
  };

  const handleUnlink = async (provider: SocialAppProvider) => {
    setErrorMessage('');
    setStatusMessage('');
    if (provider === 'facebook' || provider === 'youtube') {
      try {
        await fetch(`/api/oauth/${provider}/disconnect`, {
          method: 'POST',
          credentials: 'include',
        });
      } catch {
        // Proceed with Firestore unlink
      }
    }
    await onRemoveLinkedApp(provider);
    setStatusMessage(`Unlinked ${provider} from your account.`);
    void refreshOAuthStatus();
  };

  return (
    <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-5">
      <div className="border-b border-[#ECEEF2] pb-4">
        <p className="text-xs font-medium text-[#846427]">Connected Apps & Social Perks</p>
        <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
          Link Facebook, YouTube Premium & More
        </h2>
        <p className="text-sm text-[#4A576B] mt-1">
          Connect your external accounts to sync member benefits, join live salon streams, and keep your social profile attached to your S.S. Whitmins Rewards Card.
        </p>
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs text-[#9B2C2C]">
          {errorMessage}
        </p>
      )}
      {statusMessage && (
        <p role="status" className="text-xs text-[#1D5C4B]">
          {statusMessage}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PROVIDERS.map((p) => {
          const linked = linkedApps.find((a) => a.provider === p.id);
          const oauthConfigured =
            p.id === 'facebook'
              ? Boolean(oauthStatus?.configured.facebook)
              : p.id === 'youtube'
              ? Boolean(oauthStatus?.configured.youtube)
              : false;

          return (
            <div
              key={p.id}
              className={`p-5 rounded-sm border space-y-3 ${
                linked ? 'bg-[#F7F7F9] border-[#C9A96E]/60' : 'bg-white border-[#D4D8E2]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-medium text-[#0D1829]">{p.name}</h3>
                  <p className="text-xs text-[#4A576B] mt-0.5 leading-relaxed">{p.subtitle}</p>
                </div>
                {linked && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D5C4B] shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    {linked.oauthVerified ? 'OAuth Linked' : 'Linked'}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  aria-label={`${p.name} handle or link`}
                  placeholder={p.placeholder}
                  value={handles[p.id]}
                  onChange={(e) =>
                    setHandles((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  maxLength={200}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs text-[#0D1829]"
                />
                <input
                  type="text"
                  aria-label={`${p.name} membership note`}
                  placeholder={p.membershipPlaceholder}
                  value={notes[p.id]}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  maxLength={120}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#4A576B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSaveManual(p.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  {linked ? 'Update Link' : 'Save Link'}
                </button>

                {p.supportsOAuth && (
                  <button
                    type="button"
                    disabled={connectingProvider === p.id}
                    onClick={() => void handleOAuthConnect(p.id as 'facebook' | 'youtube')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] hover:bg-[#ECEEF2] rounded-sm cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                    {connectingProvider === p.id
                      ? 'Connecting...'
                      : oauthConfigured
                      ? `Connect via ${p.id === 'youtube' ? 'Google/YouTube' : 'Facebook'}`
                      : `OAuth Sign-In (${p.id === 'youtube' ? 'YouTube' : 'Facebook'})`}
                  </button>
                )}

                {linked && (
                  <button
                    type="button"
                    onClick={() => void handleUnlink(p.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#4A576B] hover:text-[#9B2C2C] cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" aria-hidden="true" />
                    Unlink
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
