import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  Save,
  Sparkles,
  Square,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  AutopilotLog,
  AutopilotPlan,
  Product,
  SiteContent,
  StoreEmail,
  VoiceModelName,
} from '../../types';

interface OwnerAutopilotDeskProps {
  siteContent: SiteContent;
  allProducts: Product[];
  storeEmails: StoreEmail[];
  autopilotLogs: AutopilotLog[];
  isAdmin: boolean;
  onSaveSiteContent: (next: SiteContent) => Promise<void>;
  onApplyAutopilotPlan: (
    directive: string,
    plan: AutopilotPlan,
    applied: boolean
  ) => Promise<void>;
}

const VOICE_OPTIONS: Array<{ id: VoiceModelName; label: string; tone: string }> = [
  { id: 'Kore', label: 'Kore', tone: 'Warm, graceful, welcoming soprano' },
  { id: 'Charon', label: 'Charon', tone: 'Deep, calm, resonant baritone' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Rich, assured, confident founder voice' },
  { id: 'Puck', label: 'Puck', tone: 'Bright, upbeat, conversational host' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Smooth, serene, modern luxury tone' },
];

const QUICK_DIRECTIVES: Array<{ label: string; directive: string }> = [
  {
    label: 'Seasonal Luxury Refresh',
    directive:
      'Refresh our hero headline, featured subtitle, greeting message, and footer dispatch for an inviting luxury boutique, gift shop, and home apparel & decor season.',
  },
  {
    label: 'Launch Apparel & Decor Drop',
    directive:
      'Add two cohesive new luxury boutique listings (one Luxury Apparel piece and one Home Decor or Gift Set) with healthy retail margins, plus a short matching Journal story.',
  },
  {
    label: 'Draft Care Emails & Tip',
    directive:
      'Review our pending customer store emails, draft thoughtful replies in my founder voice, and add one helpful Learning Library care tip.',
  },
  {
    label: 'Full Autonomous Sweep',
    directive:
      'Perform a complete self-managing storefront update: refine hero copy for online-only luxury convenience, add one heirloom gift set, publish a Journal note, and draft a VIP appreciation email.',
  },
];

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export function OwnerAutopilotDesk({
  siteContent,
  allProducts,
  storeEmails,
  autopilotLogs,
  isAdmin,
  onSaveSiteContent,
  onApplyAutopilotPlan,
}: OwnerAutopilotDeskProps) {
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [savingVoice, setSavingVoice] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const [voiceError, setVoiceError] = useState('');

  // Voice recording calibration state
  const [recording, setRecording] = useState(false);
  const [calibrating, setCalibrating] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [testingVoice, setTestingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const sampleAudioRef = useRef<HTMLAudioElement | null>(null);

  // Autonomous store autopilot state
  const [directive, setDirective] = useState('');
  const [runningAutopilot, setRunningAutopilot] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<{ directive: string; plan: AutopilotPlan } | null>(
    null
  );
  const [autopilotStatus, setAutopilotStatus] = useState('');
  const [autopilotError, setAutopilotError] = useState('');

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  useEffect(() => {
    return () => {
      if (sampleAudioRef.current) {
        sampleAudioRef.current.pause();
        sampleAudioRef.current = null;
      }
      mediaRecorderRef.current?.stop();
    };
  }, []);

  const updateDraft = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveVoiceSettings = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setVoiceError('');
    setVoiceMessage('');
    setSavingVoice(true);
    try {
      await onSaveSiteContent({
        ...draft,
        assistantName: draft.assistantName.trim() || 'Lynelle Concierge',
        voiceStylePrompt: draft.voiceStylePrompt.trim(),
        ownerPersonalityBio: draft.ownerPersonalityBio.trim(),
        signaturePhrases: draft.signaturePhrases.trim(),
        shippingPolicySummary: draft.shippingPolicySummary.trim(),
        returnsPolicySummary: draft.returnsPolicySummary.trim(),
      });
      setVoiceMessage(
        isAdmin
          ? 'Founder voice, personality, and autopilot settings published live.'
          : 'Settings updated in preview. Sign in as Owner to publish live.'
      );
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'Could not save voice settings.');
    } finally {
      setSavingVoice(false);
    }
  };

  const handleToggleRecordSample = async () => {
    setVoiceError('');
    setVoiceMessage('');

    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';
      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          setVoiceError('Recording was too short. Please speak for 4 to 12 seconds.');
          return;
        }
        setCalibrating(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const resp = await fetch('/api/assistant/analyze-voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType }),
          });
          const data = (await resp.json()) as {
            transcript?: string;
            recommendedVoice?: VoiceModelName;
            voiceStylePrompt?: string;
            ownerPersonalityBio?: string;
            signaturePhrases?: string;
            error?: string;
          };
          if (!resp.ok || !data.recommendedVoice) {
            setVoiceError(data.error || 'Could not calibrate your voice sample.');
            return;
          }
          setLastTranscript(data.transcript || '');
          setDraft((prev) => ({
            ...prev,
            voiceModelName: data.recommendedVoice || prev.voiceModelName,
            voiceStylePrompt: data.voiceStylePrompt || prev.voiceStylePrompt,
            ownerPersonalityBio: data.ownerPersonalityBio || prev.ownerPersonalityBio,
            signaturePhrases: data.signaturePhrases || prev.signaturePhrases,
          }));
          setVoiceMessage(
            `Voice calibrated to "${data.recommendedVoice}" from your recording. Click Save Voice & Personality Live to publish.`
          );
        } catch {
          setVoiceError('Unable to reach voice calibration service.');
        } finally {
          setCalibrating(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setVoiceError('Microphone access was declined. You can still select a voice and type your personality below.');
    }
  };

  const handleHearVoiceTest = async () => {
    setVoiceError('');
    if (sampleAudioRef.current) {
      sampleAudioRef.current.pause();
      sampleAudioRef.current = null;
    }
    setTestingVoice(true);
    try {
      const greetingText = `Welcome to The Lynelle Collection by S.S. Whitmins Company. I'm ${
        draft.assistantName || 'your personal concierge'
      }. Every piece of luxury home apparel, decor, and gifting is curated with devotion and delivered right to your door.`;
      const resp = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: greetingText,
          voiceName: draft.voiceModelName,
          voiceStyle: draft.voiceStylePrompt || 'Warm, gracious luxury boutique host',
        }),
      });
      const data = (await resp.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!resp.ok || !data.audioBase64) {
        setVoiceError(data.error || 'Could not generate voice preview.');
        return;
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      sampleAudioRef.current = audio;
      await audio.play();
    } catch {
      setVoiceError('Could not play voice preview right now.');
    } finally {
      setTestingVoice(false);
    }
  };

  const runAutopilot = async (customDirective?: string) => {
    const activeDirective = (customDirective ?? directive).trim();
    if (activeDirective.length < 5) {
      setAutopilotError('Tell your AI store manager what to update or click a preset below.');
      return;
    }
    setAutopilotError('');
    setAutopilotStatus('');
    setRunningAutopilot(true);
    setPendingPlan(null);

    try {
      const pendingInbox = storeEmails
        .filter((m) => m.folder === 'inbox' && !m.read)
        .slice(0, 4)
        .map((m) => `${m.fromName} (${m.fromEmail}): "${m.subject}"`)
        .join('; ');

      const resp = await fetch('/api/autopilot/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          directive: activeDirective,
          currentSiteContent: {
            heroHeadline: draft.heroHeadline,
            heroSubtitle: draft.heroSubtitle,
            featuredHeading: draft.featuredHeading,
            featuredSubtitle: draft.featuredSubtitle,
            greetingMessage: draft.greetingMessage,
            footerSubtitle: draft.footerSubtitle,
            ownerPersonalityBio: draft.ownerPersonalityBio,
          },
          catalogTitles: allProducts.map((p) => p.title),
          pendingEmailsSummary: pendingInbox,
        }),
      });

      const data = (await resp.json()) as AutopilotPlan & { error?: string };
      if (!resp.ok || !data.summary) {
        setAutopilotError(data.error || 'Store Autopilot could not prepare updates right now.');
        return;
      }

      if (draft.autopilotAutoApply) {
        await onApplyAutopilotPlan(activeDirective, data, true);
        setAutopilotStatus(`Autopilot applied live: ${data.summary}`);
        setDirective('');
      } else {
        setPendingPlan({ directive: activeDirective, plan: data });
        setAutopilotStatus('Autopilot prepared your updates. Review and click Publish All Changes below.');
      }
    } catch {
      setAutopilotError('Unable to reach Store Autopilot service.');
    } finally {
      setRunningAutopilot(false);
    }
  };

  const handleApprovePendingPlan = async () => {
    if (!pendingPlan) return;
    await onApplyAutopilotPlan(pendingPlan.directive, pendingPlan.plan, true);
    setAutopilotStatus(`Published live: ${pendingPlan.plan.summary}`);
    setPendingPlan(null);
    setDirective('');
  };

  return (
    <div className="space-y-8">
      {/* Card 1: Founder Voice & Personality Studio */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECEEF2] pb-5">
          <div>
            <p className="text-xs font-medium text-[#846427]">Spoken AI & Brand Personality</p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
              Your Voice & Personality Studio
            </h2>
            <p className="text-sm text-[#4A576B] mt-1 max-w-2xl">
              Record a brief greeting in your own voice so your 24-hour AI assistant learns your cadence, warmth, and signature phrases—and speaks aloud to customers on every reply.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleToggleRecordSample()}
              disabled={calibrating}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                recording
                  ? 'bg-[#9B2C2C] text-white'
                  : 'bg-[#080E17] text-[#DFC28B] border border-[#C9A96E]/60 hover:bg-[#10233F]'
              }`}
            >
              {recording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Stop & Calibrate Voice
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  {calibrating ? 'Analyzing your voice...' : 'Record 10s Voice Sample'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleHearVoiceTest()}
              disabled={testingVoice}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              {testingVoice ? 'Speaking...' : 'Hear Voice Sample'}
            </button>
          </div>
        </div>

        {lastTranscript && (
          <div className="p-3.5 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-xs text-[#324054]">
            <strong className="text-[#0D1829]">Transcribed from your voice sample:</strong> “{lastTranscript}”
          </div>
        )}
        {voiceError && (
          <p role="alert" className="text-xs text-[#9B2C2C]">
            {voiceError}
          </p>
        )}
        {voiceMessage && (
          <p role="status" className="text-xs text-[#1D5C4B]">
            {voiceMessage}
          </p>
        )}

        <form onSubmit={handleSaveVoiceSettings} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                AI Assistant Name
              </label>
              <input
                type="text"
                value={draft.assistantName}
                onChange={(e) => updateDraft('assistantName', e.target.value)}
                maxLength={60}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Spoken Voice Timbre
              </label>
              <select
                aria-label="Spoken voice timbre"
                value={draft.voiceModelName}
                onChange={(e) => updateDraft('voiceModelName', e.target.value as VoiceModelName)}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} — {v.tone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A576B] mb-1">
              Voice Delivery Style & Cadence
            </label>
            <input
              type="text"
              value={draft.voiceStylePrompt}
              onChange={(e) => updateDraft('voiceStylePrompt', e.target.value)}
              maxLength={300}
              placeholder="e.g., Warm, gracious, unhurried luxury boutique host with sincere hospitality"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Your Personality & Values (How Your AI Speaks)
              </label>
              <textarea
                rows={4}
                value={draft.ownerPersonalityBio}
                onChange={(e) => updateDraft('ownerPersonalityBio', e.target.value)}
                maxLength={1000}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Your Signature Phrases & Warm Expressions
              </label>
              <textarea
                rows={4}
                value={draft.signaturePhrases}
                onChange={(e) => updateDraft('signaturePhrases', e.target.value)}
                maxLength={400}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#ECEEF2]">
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Online Shipping & Gift Wrapping Promise
              </label>
              <textarea
                rows={2}
                value={draft.shippingPolicySummary}
                onChange={(e) => updateDraft('shippingPolicySummary', e.target.value)}
                maxLength={500}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs text-[#0D1829]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                30-Day White-Glove Returns & Exchange Promise
              </label>
              <textarea
                rows={2}
                value={draft.returnsPolicySummary}
                onChange={(e) => updateDraft('returnsPolicySummary', e.target.value)}
                maxLength={500}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs text-[#0D1829]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingVoice}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            {savingVoice ? 'Saving...' : 'Save Voice, Personality & Policies Live'}
          </button>
        </form>
      </div>

      {/* Card 2: Self-Updating / Self-Managing AI Store Autopilot */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#1D2B40] pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#DFC28B]">
              Autonomous Website Self-Management
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7] mt-1">
              AI Store Autopilot
            </h2>
            <p className="text-sm text-[#B7C2D1] mt-1 max-w-2xl">
              Let your website update its own text boxes, launch new luxury boutique, gift, apparel & home decor items, publish Journal articles, add Learning Library notes, and draft store emails automatically.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-xs shrink-0">
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.autopilotEnabled}
                onChange={(e) => {
                  const next = { ...draft, autopilotEnabled: e.target.checked };
                  setDraft(next);
                  void onSaveSiteContent(next);
                }}
                className="accent-[#C9A96E] w-4 h-4"
              />
              <span className="text-[#F7F2E7]">Autopilot active</span>
            </label>
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.autopilotAutoApply}
                onChange={(e) => {
                  const next = { ...draft, autopilotAutoApply: e.target.checked };
                  setDraft(next);
                  void onSaveSiteContent(next);
                }}
                className="accent-[#C9A96E] w-4 h-4"
              />
              <span className="text-[#CBD3DF]">Auto-apply changes immediately</span>
            </label>
          </div>
        </div>

        <div className="p-4 bg-[#10233F] border border-[#C9A96E]/55 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#DFC28B]">1-Click Daily Store Operator</p>
            <p className="text-xs text-[#CBD3DF]">
              Automatically refreshes seasonal storefront copy, launches a high-margin product drop, publishes a Journal care post, adds a concierge tip, and drafts pending client emails.
            </p>
          </div>
          <button
            type="button"
            disabled={runningAutopilot || !draft.autopilotEnabled}
            onClick={() => {
              const dailyDirective =
                'Run today’s full store operations: refine hero subtitle and featured copy, launch one fresh luxury heirloom product with healthy 2.8x margin, publish a Journal story, add a care note for Lynelle AI, and draft warm replies to pending emails.';
              setDirective(dailyDirective);
              void runAutopilot(dailyDirective);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-50 shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            {runningAutopilot ? 'Running Today’s Store...' : 'Run Whole Store Today'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_DIRECTIVES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={runningAutopilot || !draft.autopilotEnabled}
              onClick={() => {
                setDirective(preset.directive);
                void runAutopilot(preset.directive);
              }}
              className="text-left p-3.5 bg-[#0F1B2E] border border-[#243652] hover:border-[#C9A96E] rounded-sm transition-colors disabled:opacity-50 cursor-pointer space-y-1"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFC28B]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {preset.label}
              </span>
              <span className="block text-[11px] text-[#B7C2D1] line-clamp-2">
                {preset.directive}
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAutopilot();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            aria-label="Store autopilot directive"
            value={directive}
            onChange={(e) => setDirective(e.target.value)}
            placeholder="Describe any update you want your website to perform by itself (e.g., Add a silk robe & refresh hero copy for holiday gifting)..."
            className="flex-1 bg-[#101C2E] border border-[#2A3B54] rounded-sm px-4 py-3 text-sm text-[#F7F2E7] placeholder:text-[#8E9BB0]"
          />
          <button
            type="submit"
            disabled={runningAutopilot || !draft.autopilotEnabled}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wand2 className="w-4 h-4" aria-hidden="true" />
            {runningAutopilot ? 'Updating your store...' : 'Run Autonomous Update'}
          </button>
        </form>

        {autopilotError && (
          <p role="alert" className="text-xs text-[#F2A6A6]">
            {autopilotError}
          </p>
        )}
        {autopilotStatus && (
          <p role="status" className="text-xs text-[#DFC28B]">
            {autopilotStatus}
          </p>
        )}

        {pendingPlan && (
          <div className="p-5 bg-[#0F1B2E] border border-[#C9A96E]/60 rounded-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#DFC28B]">Prepared Store Update Plan</p>
                <p className="text-sm text-[#F7F2E7] mt-0.5">{pendingPlan.plan.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleApprovePendingPlan()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                Approve & Publish All Changes
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-[#CBD3DF]">
              {pendingPlan.plan.actionsTaken.map((act, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#DFC28B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent Autopilot Activity Log */}
        <div className="pt-4 border-t border-[#1D2B40] space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.08em] text-[#DFC28B]">
            Recent Autonomous Updates ({autopilotLogs.length})
          </h3>
          <div className="divide-y divide-[#1D2B40]">
            {autopilotLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-[#F7F2E7]">{log.summary}</p>
                  <p className="text-[11px] text-[#94A2B8] mt-0.5">
                    Directive: {log.directive}
                  </p>
                </div>
                <div className="text-[11px] text-[#DFC28B] shrink-0 tabular-nums">
                  {log.actionsCount} updates · {log.applied ? 'Published' : 'Prepared'} ·{' '}
                  {log.createdAtLabel || 'Saved'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
