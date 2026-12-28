import React, { useRef, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Mic,
  Phone,
  PhoneCall,
  Send,
  ShieldCheck,
  Square,
  Voicemail,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ViewRoute, VoicemailExtension, VoicemailRecord } from '../types';
import { ShareWebsiteWidget } from './ShareWebsiteWidget';

interface StorePhoneKioskProps {
  businessPhone: string;
  storeEmailAddress: string;
  ivrGreeting: string;
  myVoicemails: VoicemailRecord[];
  user: User | null;
  brandName: string;
  onSubmitVoicemail: (
    vm: Omit<VoicemailRecord, 'id' | 'createdAtLabel'>
  ) => Promise<{ savedToCloud: boolean }>;
  onSignInGoogle: () => void;
  onNavigate: (view: ViewRoute) => void;
}

const PHONE_EXTENSIONS: Array<{
  digit: string;
  ext: VoicemailExtension;
  label: string;
  desc: string;
}> = [
  {
    digit: '1',
    ext: 'customer_support',
    label: 'Customer Support & Returns',
    desc: 'Sizing help, return labels, & product care guidance',
  },
  {
    digit: '2',
    ext: 'orders_shipping',
    label: 'Orders & Shipping Status',
    desc: 'Parcel tracking updates, rush delivery & address fixes',
  },
  {
    digit: '3',
    ext: 'gifting_layaway',
    label: 'Gift Concierge & Layaway',
    desc: 'Custom bulk hampers, monogram notes, & installment payments',
  },
  {
    digit: '4',
    ext: 'hiring_careers',
    label: 'Store Careers & Interviews',
    desc: 'Help-wanted openings, AI interview follow-up & scheduling',
  },
  {
    digit: '5',
    ext: 'wholesale_vendor',
    label: 'Wholesale & Maker Vendors',
    desc: 'Supplier accounts, freight delivery windows, & MO2643 resale cert',
  },
  {
    digit: '0',
    ext: 'general_owner',
    label: 'Owner Direct Voicemail Box',
    desc: 'Press 0 to speak directly with S.S. Whitmins leadership',
  },
];

export const StorePhoneKiosk: React.FC<StorePhoneKioskProps> = ({
  businessPhone,
  storeEmailAddress,
  ivrGreeting,
  myVoicemails,
  user,
  brandName,
  onSubmitVoicemail,
  onSignInGoogle,
  onNavigate,
}) => {
  const [selectedExt, setSelectedExt] = useState<VoicemailExtension>('customer_support');
  const [callerName, setCallerName] = useState(user?.displayName || '');
  const [callerPhone, setCallerPhone] = useState('');
  const [callerEmail, setCallerEmail] = useState(user?.email || '');
  const [urgency, setUrgency] = useState<'normal' | 'high'>('normal');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');

  // Audio recorder state
  const [recording, setRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState('');
  const [durationSec, setDurationSec] = useState(0);
  const [processingAudio, setProcessingAudio] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [playingGreeting, setPlayingGreeting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const playDtmfTone = (digit: string) => {
    try {
      const freqMap: Record<string, [number, number]> = {
        '1': [697, 1209],
        '2': [697, 1336],
        '3': [697, 1477],
        '4': [770, 1209],
        '5': [770, 1336],
        '0': [941, 1336],
      };
      const pair = freqMap[digit] || [697, 1209];
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.connect(ctx.destination);
      pair.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.connect(g);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
      });
    } catch {
      // Quietly skip if WebAudio blocked
    }
  };

  const handlePlayAutomatedGreeting = async () => {
    setPlayingGreeting(true);
    try {
      const resp = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: ivrGreeting,
          voiceName: 'Kore',
          voiceStyle: 'Polished, welcoming automated store telephone operator',
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          await audio.play();
          return;
        }
      }
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(ivrGreeting);
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Silent fallback
    } finally {
      setPlayingGreeting(false);
    }
  };

  const handleStartRecording = async () => {
    setError('');
    setStatusMessage('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is unavailable in this browser. Type your voicemail below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setDurationSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        stream.getTracks().forEach((t) => t.stop());
        const elapsed = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        setDurationSec(elapsed);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });

        setProcessingAudio(true);
        try {
          // Save audio file
          const upResp = await fetch('/api/media/voicemail-audio', {
            method: 'POST',
            headers: { 'Content-Type': blob.type || 'audio/webm' },
            body: blob,
          });
          if (upResp.ok) {
            const upData = await upResp.json();
            if (upData.url) setRecordedAudioUrl(upData.url);
          }

          // Transcribe & smart triage via Gemini
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const s = typeof reader.result === 'string' ? reader.result : '';
              resolve(s.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Failed to read audio.'));
            reader.readAsDataURL(blob);
          });

          if (base64) {
            const aiResp = await fetch('/api/ai/voicemail-transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: blob.type.includes('mp4')
                  ? 'audio/mp4'
                  : blob.type.includes('wav')
                    ? 'audio/wav'
                    : blob.type.includes('ogg')
                      ? 'audio/ogg'
                      : 'audio/webm',
                callerName: callerName.trim(),
                extension: selectedExt,
              }),
            });
            if (aiResp.ok) {
              const aiData = await aiResp.json();
              if (aiData.transcript) setMessageText(aiData.transcript);
              if (aiData.subject) setSubject(aiData.subject);
              if (aiData.urgency === 'high' || aiData.urgency === 'normal') {
                setUrgency(aiData.urgency);
              }
            }
          }
        } catch {
          setError('Audio saved, but automatic transcription was unavailable—feel free to edit the text below.');
        } finally {
          setProcessingAudio(false);
        }
      };

      recorder.start();
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setDurationSec(Math.round((Date.now() - startedAtRef.current) / 1000));
      }, 500);
    } catch {
      setError('Microphone permission was denied. You can still type your voicemail message below.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleSendVoicemail = async () => {
    setError('');
    setStatusMessage('');
    if (!callerName.trim() || !callerPhone.trim()) {
      setError('Please enter your name and callback phone number.');
      return;
    }
    if (messageText.trim().length < 5) {
      setError('Please record a voice message or write your voicemail message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitVoicemail({
        callerUid: user?.uid || `guest_caller_${Date.now()}`,
        callerName: callerName.trim(),
        callerPhone: callerPhone.trim(),
        callerEmail: callerEmail.trim(),
        extension: selectedExt,
        urgency,
        subject:
          subject.trim() ||
          `Voicemail · ${PHONE_EXTENSIONS.find((p) => p.ext === selectedExt)?.label || 'Store Desk'}`,
        transcript: messageText.trim(),
        audioUrl: recordedAudioUrl,
        durationSec,
        status: 'new',
        ownerNotes: '',
      });
      setStatusMessage(
        result.savedToCloud
          ? 'Voicemail delivered straight to the Store Telephone Operating Inbox & Owner Alert Feed!'
          : 'Voicemail preview recorded! Sign in with Google to sync directly to the Store Owner Voicemail Inbox.'
      );
      setSubject('');
      setMessageText('');
      setRecordedAudioUrl('');
      setDurationSec(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to deliver voicemail.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 space-y-10">
      {/* Telephone System Banner */}
      <div className="bg-[#0F1E3D] text-white rounded-sm p-7 sm:p-10 border border-[#C6A253]/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8B665] font-semibold flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              Store Telephone & Voicemail Operating System
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl">
              Direct Boutique Line: {businessPhone}
            </h1>
            <p className="text-sm text-[#E2E8F0] leading-relaxed">
              Call our boutique directly, choose a telephone extension below, play our automated phone greeting, or leave a voice or text voicemail with instant AI routing to the right team member.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${businessPhone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#D8B665] transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              Call Store Now
            </a>
            <button
              type="button"
              onClick={() => void handlePlayAutomatedGreeting()}
              disabled={playingGreeting}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-sm border border-[#D8B665]/60 text-[#F7F2E7] text-xs font-semibold hover:bg-[#1E335E] transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 text-[#D8B665]" />
              {playingGreeting ? 'Playing Phone Greeting...' : 'Listen to Phone Greeting'}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive IVR + Voicemail Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 5 cols: Automated Phone Tree Keypad */}
        <div className="lg:col-span-5 bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold">
              Automated Phone Tree · Press An Extension
            </p>
            <h2 className="font-serif text-2xl text-[#0A1328] mt-1">
              Store Extensions Directory
            </h2>
          </div>

          <div className="bg-[#FAF7F2] border border-[#E2DCD0] rounded-sm p-3.5 text-xs text-[#31415C] leading-relaxed italic">
            “{ivrGreeting}”
          </div>

          <div className="space-y-2.5">
            {PHONE_EXTENSIONS.map((item) => {
              const active = selectedExt === item.ext;
              return (
                <button
                  key={item.ext}
                  type="button"
                  onClick={() => {
                    playDtmfTone(item.digit);
                    setSelectedExt(item.ext);
                  }}
                  className={`w-full text-left p-3.5 rounded-sm border transition-all flex items-start gap-3 ${
                    active
                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                      : 'bg-white text-[#0A1328] border-[#E2DCD0] hover:border-[#C6A253]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-sm flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                      active ? 'bg-[#C6A253] text-[#0A1328]' : 'bg-[#FAF7F2] text-[#0F1E3D] border border-[#D8D0C0]'
                    }`}
                  >
                    {item.digit}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className={`text-xs ${active ? 'text-[#DCE4F0]' : 'text-[#4D5A73]'}`}>
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#EFE8DA] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#FAF7F2] border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#8A6D29]" />
              Open Hiring & AI Interview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('policies')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#FAF7F2] border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#8A6D29]" />
              Safety & Return Policies
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#FAF7F2] border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
            >
              Open Full Contact & Email Form
            </button>
          </div>
        </div>

        {/* Right 7 cols: Leave a Voice or Text Voicemail */}
        <div className="lg:col-span-7 bg-[#FAF7F2] border border-[#C6A253]/50 rounded-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
                <Voicemail className="w-3.5 h-3.5" />
                Voicemail Box ·{' '}
                {PHONE_EXTENSIONS.find((p) => p.ext === selectedExt)?.label}
              </p>
              <h2 className="font-serif text-2xl text-[#0A1328] mt-1">
                Leave a Recorded or Typed Voicemail
              </h2>
            </div>
            <span className="text-xs text-[#4D5A73]">
              Store Email: <strong>{storeEmailAddress}</strong>
            </span>
          </div>

          {!user && (
            <div className="bg-white border border-[#C6A253]/60 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#31415C]">
                Sign in with Google to route your voicemail live into the Owner Phone Desk inbox and receive status tracking.
              </p>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="px-3.5 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Sign In with Google
              </button>
            </div>
          )}

          {/* Voice Recording Studio Bar */}
          <div className="bg-white border border-[#E2DCD0] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#0A1328]">
                {recording
                  ? `Recording Voicemail... ${durationSec}s`
                  : processingAudio
                    ? 'Transcribing & routing your voicemail...'
                    : recordedAudioUrl
                      ? `Audio Voicemail Attached (${durationSec}s)`
                      : 'Record Live Voice Message (Auto-Transcribed by AI)'}
              </p>
              <p className="text-[11px] text-[#4D5A73]">
                Speak naturally or type your callback request below.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!recording ? (
                <button
                  type="button"
                  onClick={() => void handleStartRecording()}
                  disabled={processingAudio}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E] disabled:opacity-60"
                >
                  <Mic className="w-3.5 h-3.5 text-[#D8B665]" />
                  Record Voice
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop ({durationSec}s)
                </button>
              )}
            </div>
          </div>

          {recordedAudioUrl && (
            <audio controls src={recordedAudioUrl} className="w-full" />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Your Name *
              </label>
              <input
                type="text"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Callback Phone Number *
              </label>
              <input
                type="tel"
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                placeholder="(816) 555-0148"
                className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={callerEmail}
                onChange={(e) => setCallerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Urgency Priority
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as 'normal' | 'high')}
                className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              >
                <option value="normal">Standard Callback (Same Business Day)</option>
                <option value="high">Urgent / Same-Day Shipping or Event</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Call Reason / Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Order delivery check, Custom gift basket, or Store Manager follow-up"
              className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Voicemail Transcript / Message *
            </label>
            <textarea
              rows={4}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Your spoken voicemail transcript appears here automatically, or write your message..."
              className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-sm p-3">
              {error}
            </p>
          )}
          {statusMessage && (
            <div role="status" className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-sm p-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSendVoicemail()}
            disabled={submitting || processingAudio}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#1E335E] disabled:opacity-60 transition-colors"
          >
            <Send className="w-4 h-4 text-[#D8B665]" />
            {submitting ? 'Sending to Store Voicemail Desk...' : 'Deliver Voicemail to Store Team'}
          </button>

          {myVoicemails.length > 0 && (
            <div className="pt-4 border-t border-[#E2DCD0] space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4D5A73]">
                Your Recent Voicemails ({myVoicemails.length})
              </h3>
              {myVoicemails.map((vm) => (
                <div key={vm.id} className="bg-white border border-[#E2DCD0] rounded-sm p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-[#0A1328]">
                    <span>{vm.subject}</span>
                    <span className="uppercase text-[#8A6D29]">{vm.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-[#4D5A73]">{vm.transcript}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ShareWebsiteWidget
        pageTitle={`Call or Message ${brandName}`}
        customShareText={`Need help with an order, custom gifting, or careers at ${brandName}? Access our Store Telephone Line & Voicemail System anytime.`}
        brandName={brandName}
      />
    </div>
  );
};
