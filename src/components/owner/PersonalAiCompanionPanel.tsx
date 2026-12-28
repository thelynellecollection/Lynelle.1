import React, { useRef, useState, type FormEvent } from 'react';
import {
  Heart,
  Mic,
  MicOff,
  Save,
  Send,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SiteContent } from '../../types';

interface PersonalAiCompanionPanelProps {
  siteContent: SiteContent;
  isAdmin: boolean;
  onSaveSiteContent: (next: SiteContent) => Promise<void>;
}

interface CompanionConfig {
  assistantName: string;
  ownerName: string;
  voiceModel: 'Kore' | 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr';
  voiceStyle: string;
  personality: string;
  currentFeeling: string;
  empathyLevel: number;
  memoryNotes: string;
  speakAloud: boolean;
}

const STORAGE_KEY = 'ssw_personal_ai_companion_v1';

const FEELING_PRESETS = [
  'Warm, Grateful & Devoted',
  'Calm, Grounded & Reassuring',
  'Joyful, Proud & Celebratory',
  'Reflective, Tender & Prayerful',
  'Bold, Focused & Determined',
  'Compassionate & Patient',
];

const VOICE_OPTIONS: Array<{ id: CompanionConfig['voiceModel']; label: string }> = [
  { id: 'Charon', label: 'Charon · Deep Warm Founder Baritone' },
  { id: 'Fenrir', label: 'Fenrir · Rich Assured Executive Voice' },
  { id: 'Kore', label: 'Kore · Warm Graceful Gentle Voice' },
  { id: 'Puck', label: 'Puck · Bright Encouraging Companion' },
  { id: 'Zephyr', label: 'Zephyr · Smooth Steady & Serene' },
];

export const PersonalAiCompanionPanel: React.FC<PersonalAiCompanionPanelProps> = ({
  siteContent,
  isAdmin,
  onSaveSiteContent,
}) => {
  const [config, setConfig] = useState<CompanionConfig>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CompanionConfig;
    } catch {
      // Ignore storage error
    }
    return {
      assistantName: siteContent.assistantName || 'S.S. Whitmins Personal Companion',
      ownerName: 'Founder & Owner',
      voiceModel: (siteContent.voiceModelName as CompanionConfig['voiceModel']) || 'Charon',
      voiceStyle:
        siteContent.voiceStylePrompt ||
        'Warm, heartfelt, confident Missouri luxury boutique founder cadence',
      personality:
        siteContent.ownerPersonalityBio ||
        'Faith-rooted, deeply devoted, hospitable, calm under pressure, family-focused, and proud of every parcel we craft.',
      currentFeeling: 'Warm, Grateful & Devoted',
      empathyLevel: 92,
      memoryNotes:
        'Founded The Lynelle Collection by S.S. Whitmins Company in loving dedication to my wife Sherese Lynelle Sarrafian. Value integrity, second chances, Missouri community youth, and caring hospitality.',
      speakAloud: true,
    };
  });

  const [savedNotice, setSavedNotice] = useState('');
  const [calibrating, setCalibrating] = useState(false);
  const [recordingSample, setRecordingSample] = useState(false);
  const [calibrationError, setCalibrationError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [messages, setMessages] = useState<
    Array<{ role: 'owner' | 'assistant'; text: string; feeling?: string; audioBase64?: string }>
  >([
    {
      role: 'assistant',
      feeling: config.currentFeeling,
      text: `Hello ${config.ownerName}, it is me—${config.assistantName}. I am carrying your values, your voice cadence, and a heart tuned to "${config.currentFeeling}". Talk with me about business plans, opening the new store, manager kits, or whatever is on your heart today.`,
    },
  ]);
  const [promptInput, setPromptInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');

  const persistLocal = (next: CompanionConfig) => {
    setConfig(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleSaveProfile = async (syncToStore: boolean) => {
    persistLocal(config);
    setSavedNotice('');
    if (syncToStore && isAdmin) {
      await onSaveSiteContent({
        ...siteContent,
        assistantName: config.assistantName.trim() || siteContent.assistantName,
        voiceModelName: config.voiceModel,
        voiceStylePrompt: config.voiceStyle.trim() || siteContent.voiceStylePrompt,
        ownerPersonalityBio: config.personality.trim() || siteContent.ownerPersonalityBio,
      });
      setSavedNotice('Personal AI voice, name, personality & feelings synced locally and live to your store.');
    } else {
      setSavedNotice('Saved your Personal AI Assistant profile cleanly on this device.');
    }
  };

  const playBase64Wav = (b64: string) => {
    if (!b64) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(`data:audio/wav;base64,${b64}`);
    audioRef.current = audio;
    void audio.play().catch(() => {});
  };

  const handleStartVoiceSample = async () => {
    setCalibrationError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setCalibrationError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const rec = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setCalibrating(true);
        try {
          const reader = new FileReader();
          const b64 = await new Promise<string>((resolve) => {
            reader.onloadend = () => {
              const out = typeof reader.result === 'string' ? reader.result.split(',')[1] || '' : '';
              resolve(out);
            };
            reader.readAsDataURL(blob);
          });
          const resp = await fetch('/api/assistant/analyze-voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: b64, mimeType }),
          });
          const data = (await resp.json()) as {
            recommendedVoice?: CompanionConfig['voiceModel'];
            voiceStylePrompt?: string;
            ownerPersonalityBio?: string;
            error?: string;
          };
          if (!resp.ok) {
            setCalibrationError(data.error || 'Could not calibrate voice sample.');
            return;
          }
          const updated: CompanionConfig = {
            ...config,
            voiceModel: data.recommendedVoice || config.voiceModel,
            voiceStyle: data.voiceStylePrompt || config.voiceStyle,
            personality: data.ownerPersonalityBio || config.personality,
          };
          persistLocal(updated);
          setSavedNotice('Voice calibrated from your microphone recording! Try chatting below.');
        } catch (err) {
          setCalibrationError(err instanceof Error ? err.message : 'Voice calibration failed.');
        } finally {
          setCalibrating(false);
        }
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setRecordingSample(true);
    } catch {
      setCalibrationError('Microphone access denied. Check browser permissions.');
    }
  };

  const handleStopVoiceSample = () => {
    mediaRecorderRef.current?.stop();
    setRecordingSample(false);
  };

  const handleSendChat = async (e: FormEvent) => {
    e.preventDefault();
    const text = promptInput.trim();
    if (!text || sending) return;
    setChatError('');
    setPromptInput('');
    const nextHistory = [...messages, { role: 'owner' as const, text }];
    setMessages(nextHistory);
    setSending(true);
    try {
      const resp = await fetch('/api/ai/personal-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          assistantName: config.assistantName,
          ownerName: config.ownerName,
          voiceModel: config.voiceModel,
          voiceStyle: config.voiceStyle,
          personality: config.personality,
          currentFeeling: config.currentFeeling,
          empathyLevel: config.empathyLevel,
          memoryNotes: config.memoryNotes,
          speakAloud: config.speakAloud,
          history: nextHistory.slice(-10).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await resp.json()) as {
        reply?: string;
        expressedFeeling?: string;
        audioBase64?: string;
        error?: string;
      };
      if (!resp.ok || !data.reply) {
        setChatError(data.error || 'Personal AI companion could not reply.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply!,
          feeling: data.expressedFeeling || config.currentFeeling,
          audioBase64: data.audioBase64,
        },
      ]);
      if (config.speakAloud && data.audioBase64) {
        playBase64Wav(data.audioBase64);
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach personal AI companion.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC28B] inline-flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
            Owner AI Twin · Custom Voice, Name, Personality &amp; Feelings
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium">
            {config.assistantName} — Built With Your Heart &amp; Voice
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD3DF] max-w-2xl">
            Shape an AI personal assistant that carries your own name, spoken voice style, core personality, emotional feelings, and life story devotion so you always have a trusted sounding board in your corner.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {recordingSample ? (
            <button
              type="button"
              onClick={handleStopVoiceSample}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#9B2C2C] text-white text-xs font-semibold cursor-pointer"
            >
              <MicOff className="w-4 h-4" />
              Stop &amp; Calibrate My Voice
            </button>
          ) : (
            <button
              type="button"
              disabled={calibrating}
              onClick={() => void handleStartVoiceSample()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A96E] text-[#080E17] text-xs font-bold hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              {calibrating ? 'Matching Your Voice...' : 'Record 10s Voice Sample'}
            </button>
          )}
        </div>
      </div>

      {calibrationError && (
        <p role="alert" className="text-xs text-[#9B2C2C]">
          {calibrationError}
        </p>
      )}
      {savedNotice && (
        <p role="status" className="text-xs text-[#1D5C4B] bg-[#EEF5F1] border border-[#1D5C4B]/30 px-4 py-2.5 rounded-sm">
          {savedNotice}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Identity, Voice, Personality & Feelings Builder */}
        <div className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#ECEEF2] pb-3">
            <h3 className="font-display text-xl text-[#0D1829] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#846427]" />
              Identity, Voice &amp; Feelings
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-[#23324D] mb-1">
                Assistant Name
              </label>
              <input
                type="text"
                value={config.assistantName}
                onChange={(e) => persistLocal({ ...config, assistantName: e.target.value })}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#23324D] mb-1">
                How It Addresses You
              </label>
              <input
                type="text"
                value={config.ownerName}
                onChange={(e) => persistLocal({ ...config, ownerName: e.target.value })}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-[#23324D] mb-1">
              Voice Signature (Spoken Out Loud)
            </label>
            <select
              value={config.voiceModel}
              onChange={(e) =>
                persistLocal({
                  ...config,
                  voiceModel: e.target.value as CompanionConfig['voiceModel'],
                })
              }
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-[#23324D] mb-1">
              Custom Voice Cadence &amp; Delivery Notes
            </label>
            <input
              type="text"
              value={config.voiceStyle}
              onChange={(e) => persistLocal({ ...config, voiceStyle: e.target.value })}
              placeholder="Warm, calm, southern hospitality, reassuring pace..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
          </div>

          <div className="text-xs space-y-2">
            <label className="block font-semibold text-[#23324D]">
              Active Feeling &amp; Emotional Heartbeat
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FEELING_PRESETS.map((feeling) => (
                <button
                  key={feeling}
                  type="button"
                  onClick={() => persistLocal({ ...config, currentFeeling: feeling })}
                  className={`px-2.5 py-1 rounded-sm border text-[11px] font-medium cursor-pointer ${
                    config.currentFeeling === feeling
                      ? 'bg-[#10233F] text-white border-[#10233F]'
                      : 'bg-[#F7F7F9] text-[#23324D] border-[#D4D8E2]'
                  }`}
                >
                  {feeling}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={config.currentFeeling}
              onChange={(e) => persistLocal({ ...config, currentFeeling: e.target.value })}
              placeholder="Or describe exact current feeling..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs"
            />
          </div>

          <div className="text-xs">
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-[#23324D]">
                Emotional Warmth &amp; Empathy Depth
              </label>
              <span className="font-mono text-[#846427] font-semibold">
                {config.empathyLevel}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={config.empathyLevel}
              onChange={(e) =>
                persistLocal({ ...config, empathyLevel: Number(e.target.value) || 90 })
              }
              className="w-full accent-[#10233F]"
            />
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-[#23324D] mb-1">
              Personality &amp; Character
            </label>
            <textarea
              rows={2}
              value={config.personality}
              onChange={(e) => persistLocal({ ...config, personality: e.target.value })}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-[#23324D] mb-1">
              Life Memories, Faith &amp; Core Story Anchors
            </label>
            <textarea
              rows={2}
              value={config.memoryNotes}
              onChange={(e) => persistLocal({ ...config, memoryNotes: e.target.value })}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => void handleSaveProfile(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#10233F] text-white rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#DFC28B]" />
              {isAdmin ? 'Save & Sync Live Voice' : 'Save Assistant Profile'}
            </button>
            <button
              type="button"
              onClick={() => persistLocal({ ...config, speakAloud: !config.speakAloud })}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D4D8E2] rounded-sm bg-[#F7F7F9] text-[#0D1829] cursor-pointer"
            >
              {config.speakAloud ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#846427]" />
                  Spoken Voice Reply: ON
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#4A576B]" />
                  Spoken Voice Reply: Muted
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Emotional & Voice Companion Conversation */}
        <div className="lg:col-span-7 bg-white border border-[#C9A96E]/60 rounded-sm flex flex-col min-h-[540px] overflow-hidden">
          <div className="bg-[#FAF7F2] border-b border-[#E2DCD0] px-5 py-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#0D1829] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#846427]" />
                Conversation with {config.assistantName}
              </p>
              <p className="text-[11px] text-[#4A576B]">
                Mood: {config.currentFeeling} · Voice: {config.voiceModel}
              </p>
            </div>
          </div>

          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px] bg-[#FDFBF8]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-sm border text-xs sm:text-sm leading-relaxed ${
                  m.role === 'owner'
                    ? 'bg-[#10233F] text-white border-[#10233F] ml-8'
                    : 'bg-white text-[#0D1829] border-[#D4D8E2] mr-8 space-y-2'
                }`}
              >
                {m.role === 'assistant' && m.feeling && (
                  <div className="flex items-center justify-between gap-2 border-b border-[#ECEEF2] pb-1.5">
                    <span className="text-[11px] font-semibold text-[#846427] inline-flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {config.assistantName} · Feeling: {m.feeling}
                    </span>
                    {m.audioBase64 && (
                      <button
                        type="button"
                        onClick={() => playBase64Wav(m.audioBase64!)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10233F] hover:text-[#846427] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Replay Voice
                      </button>
                    )}
                  </div>
                )}
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            ))}
          </div>

          {chatError && (
            <p role="alert" className="px-5 py-2 text-xs text-[#9B2C2C] bg-[#FFF5F5]">
              {chatError}
            </p>
          )}

          <div className="p-4 border-t border-[#E2DCD0] bg-white space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Remind me why we started this company and give me encouragement for opening.',
                'Help me think through hiring our first Store Manager carefully.',
                'Give me a calm morning pep talk in my own voice.',
              ].map((quickPrompt) => (
                <button
                  key={quickPrompt}
                  type="button"
                  onClick={() => setPromptInput(quickPrompt)}
                  className="px-2.5 py-1 text-[11px] bg-[#FAF7F2] border border-[#D4D8E2] rounded-sm text-[#23324D] hover:border-[#10233F] cursor-pointer"
                >
                  {quickPrompt}
                </button>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder={`Speak with ${config.assistantName} — share a thought, question, or feeling...`}
                className="flex-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3.5 py-2.5 text-sm text-[#0D1829]"
              />
              <button
                type="submit"
                disabled={sending || !promptInput.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#10233F] text-white text-xs font-semibold rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#DFC28B]" />
                {sending ? 'Speaking...' : 'Talk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
