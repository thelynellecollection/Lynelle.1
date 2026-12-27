import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BookOpen, Mic, MicOff, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import type {
  AssistantMessage,
  KnowledgeNote,
  MembershipPlanId,
  SiteContent,
} from '../types';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  siteContent: SiteContent;
  knowledgeNotes: KnowledgeNote[];
  onAddKnowledgeNote: (note: {
    topic: string;
    title: string;
    content: string;
    audience: 'customer' | 'employee' | 'both';
  }) => Promise<void>;
  memberName: string;
  memberTier: string;
  memberPoints: number;
  planId: MembershipPlanId;
}

const QUICK_PROMPTS: Record<'customer' | 'employee', string[]> = {
  customer: [
    'Recommend a luxury housewarming gift set',
    'How does your 25% layaway plan work?',
    'Tell me about shipping, gift wrapping & returns',
  ],
  employee: [
    'How should I introduce the rewards card?',
    'Walk me through a 30-day white-glove exchange',
    'How do we present our online-only luxury experience?',
  ],
};

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function AssistantDrawer({
  open,
  onClose,
  siteContent,
  knowledgeNotes,
  onAddKnowledgeNote,
  memberName,
  memberTier,
  memberPoints,
  planId,
}: AssistantDrawerProps) {
  const assistantLabel = siteContent.assistantName || 'Lynelle Concierge';
  const [mode, setMode] = useState<'customer' | 'employee'>('customer');
  const [panel, setPanel] = useState<'chat' | 'teach'>('chat');
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Welcome to The Lynelle Collection by S.S. Whitmins Company. Ask me about our luxury apparel, home decor, gift sets, e-gift cards, 25% interest-free layaway, or tap Listen to hear my reply spoken aloud.',
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Voice playback & mic dictation state
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingVoiceId, setLoadingVoiceId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Teach / Learn form state
  const [topic, setTopic] = useState('Care & Craft');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<'customer' | 'employee' | 'both'>('both');
  const [teachStatus, setTeachStatus] = useState('');
  const [distilling, setDistilling] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setSpeakingId(null);
    setLoadingVoiceId(null);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) {
      stopAudio();
      recognitionRef.current?.stop();
      setListening(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopAudio();
      recognitionRef.current?.stop();
    };
  }, []);

  if (!open) return null;

  const speakMessage = async (msgId: string, text: string) => {
    if (speakingId === msgId || loadingVoiceId === msgId) {
      stopAudio();
      return;
    }
    stopAudio();
    setError('');
    setLoadingVoiceId(msgId);

    try {
      const response = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 680),
          voiceName: siteContent.voiceModelName || 'Kore',
          voiceStyle:
            siteContent.voiceStylePrompt ||
            'Warm, gracious, unhurried luxury boutique host with natural charm',
        }),
      });
      const data = (await response.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!response.ok || !data.audioBase64) {
        setError(data.error || 'Voice playback is unavailable right now.');
        setLoadingVoiceId(null);
        return;
      }

      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeakingId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingId(null);
        audioRef.current = null;
      };
      setLoadingVoiceId(null);
      setSpeakingId(msgId);
      await audio.play();
    } catch {
      setLoadingVoiceId(null);
      setSpeakingId(null);
      setError('Could not play spoken reply. Please check audio permissions and try again.');
    }
  };

  const toggleMicInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError('Voice dictation is not supported in this browser. Type your question below.');
      return;
    }
    setError('');
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        setInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          messages: nextHistory.slice(-12).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          knowledge: knowledgeNotes
            .filter((n) => n.approved)
            .slice(0, 20)
            .map((n) => ({
              topic: n.topic,
              title: n.title,
              content: n.content,
              audience: n.audience,
            })),
          memberContext: {
            name: memberName,
            tier: memberTier,
            points: memberPoints,
            planName: planId,
          },
          voicePersona: {
            assistantName: siteContent.assistantName,
            voiceStylePrompt: siteContent.voiceStylePrompt,
            ownerPersonalityBio: siteContent.ownerPersonalityBio,
            signaturePhrases: siteContent.signaturePhrases,
            storeEmailAddress: siteContent.storeEmailAddress,
            shippingPolicySummary: siteContent.shippingPolicySummary,
            returnsPolicySummary: siteContent.returnsPolicySummary,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setError(data.error || 'The assistant could not answer right now. Please try again.');
        return;
      }

      const replyId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          content: data.reply!,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      if (autoSpeak) {
        void speakMessage(replyId, data.reply);
      }
    } catch {
      setError('Unable to reach the assistant service. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleDistillFromChat = async () => {
    const snippet = messages
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Guest' : assistantLabel}: ${m.content}`)
      .join('\n');
    if (snippet.length < 15) return;

    setDistilling(true);
    setTeachStatus('');
    try {
      const response = await fetch('/api/assistant/distill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationSnippet: snippet, audience }),
      });
      const data = (await response.json()) as {
        topic?: string;
        title?: string;
        content?: string;
        error?: string;
      };
      if (!response.ok || !data.title || !data.content) {
        setTeachStatus(data.error || 'Could not summarize the chat yet. You can fill in the note manually.');
        return;
      }
      setTopic(data.topic || 'House Note');
      setTitle(data.title);
      setContent(data.content);
      setTeachStatus('Drafted from your recent chat. Review and click Save to Learning Library.');
    } catch {
      setTeachStatus('Could not reach the assistant to draft a note.');
    } finally {
      setDistilling(false);
    }
  };

  const handleTeachSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTeachStatus('');
    if (title.trim().length < 3 || content.trim().length < 10) {
      setTeachStatus('Please provide a clear title and at least a short sentence of guidance.');
      return;
    }

    try {
      await onAddKnowledgeNote({
        topic: topic.trim() || 'House Note',
        title: title.trim(),
        content: content.trim(),
        audience,
      });
      setTitle('');
      setContent('');
      setTeachStatus('Saved to the Learning Library. Your assistant will apply this guidance going forward.');
    } catch {
      setTeachStatus('Unable to save learning note right now.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D1829]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F7F7F9] h-full flex flex-col border-l border-[#D4D8E2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#C9A96E]/35 bg-[#080E17] text-[#F7F2E7] flex items-center justify-between gap-4">
          <div>
            <h2 id="assistant-title" className="font-display text-lg font-medium text-[#F7F2E7]">
              {assistantLabel}
            </h2>
            <p className="text-[11px] text-[#CBD3DF]">
              24-hour voice & house guide · {siteContent.voiceModelName} founder voice
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (autoSpeak) stopAudio();
                setAutoSpeak((v) => !v);
              }}
              aria-pressed={autoSpeak}
              title={autoSpeak ? 'Auto-speak replies is ON' : 'Turn on Auto-speak replies'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoSpeak
                  ? 'bg-[#C9A96E] text-[#080E17] border-[#C9A96E]'
                  : 'bg-[#10233F] text-[#DFC28B] border-[#C9A96E]/40 hover:bg-[#193055]'
              }`}
            >
              {autoSpeak ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{autoSpeak ? 'Voice On' : 'Auto-Speak'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-[#CBD3DF] hover:text-[#F7F2E7] hover:bg-[#13233A] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-[#D4D8E2] bg-[#ECEEF2] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-white border border-[#D4D8E2] rounded-sm">
            <button
              type="button"
              onClick={() => {
                setMode('customer');
                setPanel('chat');
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                panel === 'chat' && mode === 'customer'
                  ? 'bg-[#10233F] text-[#F7F7F9]'
                  : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('employee');
                setPanel('chat');
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                panel === 'chat' && mode === 'employee'
                  ? 'bg-[#10233F] text-[#F7F7F9]'
                  : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              Employee
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPanel((p) => (p === 'chat' ? 'teach' : 'chat'))}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm border cursor-pointer transition-colors ${
              panel === 'teach'
                ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                : 'bg-white text-[#0D1829] border-[#D4D8E2] hover:bg-[#F7F7F9]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            {panel === 'teach' ? 'Back to chat' : 'Teach'}
          </button>
        </div>

        {panel === 'chat' ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => {
                const isSpeaking = speakingId === msg.id;
                const isLoadingAudio = loadingVoiceId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] px-4 py-3 text-sm leading-relaxed rounded-sm whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#10233F] text-[#F7F7F9]'
                          : 'bg-white border border-[#D4D8E2] text-[#0D1829]'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <div className="flex items-center gap-2.5 mt-1">
                      <span className="text-[11px] text-[#4A576B]">
                        {msg.role === 'user' ? 'You' : assistantLabel} · {msg.timestamp}
                      </span>
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => void speakMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#846427] hover:text-[#10233F] cursor-pointer"
                        >
                          {isSpeaking ? (
                            <>
                              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {isLoadingAudio ? 'Preparing voice...' : 'Listen'}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="text-xs text-[#4A576B] italic">
                  {assistantLabel} is composing a reply...
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 text-xs text-[#9B2C2C] bg-white border border-[#9B2C2C]/30 rounded-sm"
                >
                  {error}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <div className="px-5 pt-2 pb-1 flex flex-wrap gap-1.5 border-t border-[#D4D8E2] bg-[#F7F7F9]">
              {QUICK_PROMPTS[mode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="text-left text-[11px] px-2.5 py-1.5 bg-[#ECEEF2] hover:bg-[#E0E3EB] text-[#0D1829] rounded-sm transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="p-4 bg-[#F7F7F9] flex items-center gap-2"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Message {assistantLabel}
              </label>
              <button
                type="button"
                onClick={toggleMicInput}
                aria-label={listening ? 'Stop voice dictation' : 'Speak your question'}
                title={listening ? 'Listening — click to stop' : 'Speak your question'}
                className={`w-10 h-10 inline-flex items-center justify-center rounded-sm border transition-colors shrink-0 cursor-pointer ${
                  listening
                    ? 'bg-[#9B2C2C] text-white border-[#9B2C2C]'
                    : 'bg-white text-[#10233F] border-[#D4D8E2] hover:bg-[#ECEEF2]'
                }`}
              >
                {listening ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <input
                id="assistant-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  listening
                    ? 'Listening to your voice...'
                    : mode === 'employee'
                    ? 'Ask about procedures, layaway, or training...'
                    : 'Ask about gifts, apparel, decor, or layaway...'
                }
                className="flex-1 bg-white border border-[#D4D8E2] rounded-sm px-3.5 py-2.5 text-sm text-[#0D1829]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-10 h-10 inline-flex items-center justify-center bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div>
              <h3 className="font-display text-lg font-medium text-[#0D1829] mb-1">
                Teach {assistantLabel} & Share Knowledge
              </h3>
              <p className="text-xs text-[#4A576B] leading-relaxed">
                Add care tips, product notes, or staff coaching guidance. Entries appear in the Learning Library and enrich future spoken & written answers.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleDistillFromChat()}
              disabled={distilling || messages.length < 2}
              className="w-full py-2 px-3 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] disabled:opacity-50 cursor-pointer"
            >
              {distilling ? 'Drafting from conversation...' : 'Draft note from recent chat'}
            </button>

            <form onSubmit={handleTeachSubmit} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="learn-topic" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Topic
                </label>
                <input
                  id="learn-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="learn-audience" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Audience
                </label>
                <select
                  id="learn-audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as 'customer' | 'employee' | 'both')}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                >
                  <option value="both">Customers & Employees</option>
                  <option value="customer">Customers only</option>
                  <option value="employee">Employees only</option>
                </select>
              </div>

              <div>
                <label htmlFor="learn-title" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Title
                </label>
                <input
                  id="learn-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., How to care for brushed cashmere robes"
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="learn-content" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Guidance to remember
                </label>
                <textarea
                  id="learn-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write clear advice your assistant should share when relevant..."
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              {teachStatus && (
                <p role="status" className="text-xs text-[#1D5C4B]">
                  {teachStatus}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                Save to Learning Library
              </button>
            </form>

            <div className="pt-4 border-t border-[#D4D8E2]">
              <h4 className="text-xs font-semibold text-[#0D1829] mb-2">
                Active library ({knowledgeNotes.filter((n) => n.approved).length})
              </h4>
              <ul className="space-y-2.5">
                {knowledgeNotes.slice(0, 5).map((note) => (
                  <li key={note.id} className="p-3 bg-white border border-[#D4D8E2] rounded-sm">
                    <div className="text-[11px] text-[#4A576B] mb-0.5">
                      {note.topic} · {note.audience}
                      {!note.approved && ' · Pending review'}
                    </div>
                    <p className="text-xs font-medium text-[#0D1829]">{note.title}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
