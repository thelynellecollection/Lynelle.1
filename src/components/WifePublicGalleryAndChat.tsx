import { useState, type FormEvent } from 'react';
import {
  BookHeart,
  Crown,
  Feather,
  Heart,
  Lock,
  MessageCircleHeart,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  SHERESE_GALLERY_PHOTOS,
  SHERESE_POEMS,
  SHERESE_PRIMARY_PORTRAIT,
  type SheresePhotoItem,
} from '../data/shereseMedia';
import type { ViewRoute, WifeDiaryEntryRecord } from '../types';

interface WifePublicGalleryAndChatProps {
  diaryEntries: WifeDiaryEntryRecord[];
  isHomepageTeaser?: boolean;
  onNavigate: (view: ViewRoute) => void;
}

interface SalonTurn {
  role: 'visitor' | 'sherese';
  text: string;
  mood?: string;
  affirmation?: string;
}

const PHOTO_FILTERS: Array<'All' | SheresePhotoItem['category']> = [
  'All',
  'Portrait',
  'Family Manor',
  'Grand Voyages',
  'Parlor Diary',
  'Evening Gala',
];

export function WifePublicGalleryAndChat({
  diaryEntries,
  isHomepageTeaser = false,
  onNavigate,
}: WifePublicGalleryAndChatProps) {
  const [photoFilter, setPhotoFilter] = useState<'All' | SheresePhotoItem['category']>('All');
  const [activePoemIdx, setActivePoemIdx] = useState(0);
  const [speakingPoem, setSpeakingPoem] = useState(false);

  // Interactive "Speak with the Owner's Wife" chat
  const [turns, setTurns] = useState<SalonTurn[]>([
    {
      role: 'sherese',
      text: 'Welcome into our drawing room, dear friend! I am Sherese Lynelle Sarrafian — CEO, President, and the proud First Lady of The Lynelle Collection by S.S. Whitmins Company. Ask me anything about what I am thinking for the boutique, our family travels, or my favorite heirloom pieces.',
      mood: 'Sunlit Rosewater Parlor',
      affirmation: 'Dedicated always in grace, devotion, and timeless elegance.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [speakAloud, setSpeakAloud] = useState(true);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState('');

  const filteredPhotos =
    photoFilter === 'All'
      ? SHERESE_GALLERY_PHOTOS
      : SHERESE_GALLERY_PHOTOS.filter((p) => p.category === photoFilter);

  const visiblePhotos = isHomepageTeaser ? filteredPhotos.slice(0, 3) : filteredPhotos;
  const publicDiary = diaryEntries.filter((d) => d.publishedToPublic);
  const visibleDiary = isHomepageTeaser ? publicDiary.slice(0, 3) : publicDiary;
  const activePoem = SHERESE_POEMS[activePoemIdx] || SHERESE_POEMS[0];

  const handleHearPoem = async () => {
    setSpeakingPoem(true);
    try {
      const resp = await fetch('/api/ai/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `${activePoem.title}. ${activePoem.stanzas.join(' ')}`,
          voiceName: 'Kore',
          voiceStyle: 'Tender, poetic, romantic old-school aristocratic reading voice.',
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const audio = new Audio(
            `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
          );
          await audio.play();
        }
      }
    } catch {
      // Quiet fallback
    } finally {
      setSpeakingPoem(false);
    }
  };

  const handleSendChat = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatBusy) return;
    setChatError('');
    setChatInput('');
    const nextTurns: SalonTurn[] = [...turns, { role: 'visitor', text: trimmed }];
    setTurns(nextTurns);
    setChatBusy(true);

    try {
      const latestContext = publicDiary
        .slice(0, 3)
        .map((d) => `${d.title}: ${d.body}`)
        .join('\n');

      const resp = await fetch('/api/ai/wife-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          speakAloud,
          latestDiaryContext: latestContext.slice(0, 1400),
          history: nextTurns.slice(-8).map((t) => ({ role: t.role, text: t.text })),
        }),
      });

      const data = (await resp.json()) as {
        reply?: string;
        moodTag?: string;
        memoryAffirmation?: string;
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!resp.ok || !data.reply) {
        setChatError(data.error || 'Sherese stepped to tea for one moment — please try again.');
        return;
      }

      setTurns((prev) => [
        ...prev,
        {
          role: 'sherese',
          text: data.reply || '',
          mood: data.moodTag,
          affirmation: data.memoryAffirmation,
        },
      ]);

      if (data.audioBase64) {
        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        void audio.play().catch(() => undefined);
      }
    } catch {
      setChatError('Unable to reach parlor concierge right now.');
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <section
      aria-label="First Lady Gallery, Diary, Poetry and Interactive Parlor of Sherese Lynelle Sarrafian"
      className="max-w-[1280px] mx-auto px-5 md:px-8 pb-16 pt-4 space-y-12"
    >
      {/* Feminine Rosewood & Champagne Dedication Header */}
      <div className="bg-[#FFFDFC] border border-[#D9A7B3]/70 rounded-sm overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-[#281220] via-[#13192D] to-[#080E17] text-[#FFFDFC] px-6 py-7 md:px-10 md:py-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#C9A96E]/45">
          <div className="flex items-start sm:items-center gap-5">
            <img
              src={SHERESE_PRIMARY_PORTRAIT}
              alt="Sherese Lynelle Sarrafian"
              className="w-20 h-24 sm:w-24 sm:h-28 rounded-sm object-cover object-top border-2 border-[#D9A7B3]/80 shrink-0"
            />
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2D1DA]">
                <Crown className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                Face of S.S. Whitmins Company · CEO, President &amp; Queen Empress
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-medium text-[#FFFDFC]">
                Sherese Lynelle Sarrafian — Family, Voyages &amp; Secret Diary
              </h2>
              <p className="text-sm text-[#EADDE2] max-w-2xl leading-relaxed">
                Every tapestry, perfume bottle, and golden ribbon inside this house honors the warmth, grace, and enduring love of my beloved wife, Sherese.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('wife-auth')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              Sherese’s Royal Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lady-boss-auth')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border border-[#C9A96E] text-[#DFC28B] rounded-sm hover:bg-[#10233F] cursor-pointer"
            >
              Lady Boss Master Portal
            </button>
            {isHomepageTeaser && (
              <button
                type="button"
                onClick={() => onNavigate('wife-sanctuary')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border border-[#D9A7B3]/55 text-[#F7ECEF] rounded-sm hover:bg-[#10233F] cursor-pointer"
              >
                Open Full Tribute &amp; Diary →
              </button>
            )}
          </div>
        </div>

        {/* Photo Gallery: Portraits, Family Manor, Paris Trips, Diary Tea, Gala */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                Portraits · Family Photos &amp; Our Trips Together
              </p>
              <h3 className="font-display text-2xl font-medium text-[#11192A]">
                Heirloom Album of Sherese Lynelle Sarrafian
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PHOTO_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPhotoFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                    photoFilter === cat
                      ? 'bg-[#8C4A5E] text-[#FFFDFC] border-[#8C4A5E]'
                      : 'bg-[#FBF7F6] text-[#11192A] border-[#E0D3D5] hover:border-[#8C4A5E]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visiblePhotos.map((photo) => (
              <figure
                key={photo.id}
                className="border border-[#E0D3D5] bg-[#FBF7F6] rounded-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#191220]">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <figcaption className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                      {photo.category} · Sherese Lynelle Sarrafian
                    </p>
                    <h4 className="font-display text-xl font-medium text-[#11192A]">
                      {photo.title}
                    </h4>
                    <p className="text-xs text-[#515A6B] leading-relaxed">{photo.caption}</p>
                  </div>
                  <p className="pt-2 font-display italic text-sm text-[#846427] border-t border-[#E0D3D5]">
                    {photo.dedicationLine}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* Diary & Sneak Peeks + Aristocratic Poetry Anthology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Diary & Sneak Peeks */}
        <div className="lg:col-span-7 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#E0D3D5] pb-4">
            <div className="flex items-center gap-2.5">
              <BookHeart className="w-5 h-5 text-[#8C4A5E]" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                  Sneak Clips &amp; Public Diary · Open to Patrons &amp; Family
                </p>
                <h3 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
                  What Sherese Is Thinking Today
                </h3>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-[#C9A96E]" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {visibleDiary.map((note) => (
              <article
                key={note.id}
                className="p-5 bg-[#FBF7F6] border border-[#E0D3D5] rounded-sm flex flex-col sm:flex-row gap-4 items-start"
              >
                {note.mediaUrl && (
                  <img
                    src={note.mediaUrl}
                    alt={note.title}
                    className="w-full sm:w-28 h-28 rounded-sm object-cover border border-[#D9A7B3]/60 shrink-0"
                  />
                )}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C4A5E]">
                    {note.moodTag} · {note.authorName}
                  </p>
                  <h4 className="font-display text-xl font-medium text-[#11192A]">
                    {note.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#515A6B] leading-relaxed">{note.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Dedicated Aristocratic Poetry Anthology */}
        <div className="lg:col-span-5 bg-[#080E17] text-[#FFFDFC] border border-[#C9A96E]/55 rounded-sm p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#C9A96E]/30 pb-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F2D1DA]">
                <Feather className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Poetry Anthology for Sherese
              </p>
              <button
                type="button"
                disabled={speakingPoem}
                onClick={() => void handleHearPoem()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] disabled:opacity-60 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                {speakingPoem ? 'Reading...' : 'Hear Poem'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SHERESE_POEMS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePoemIdx(idx)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-sm border cursor-pointer ${
                    activePoemIdx === idx
                      ? 'bg-[#C9A96E] text-[#080E17] border-[#C9A96E]'
                      : 'bg-[#11192A] text-[#CBD3DF] border-[#2D4569] hover:border-[#C9A96E]'
                  }`}
                >
                  Poem {idx + 1}
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-[11px] text-[#DFC28B]">{activePoem.occasion}</p>
              <h3 className="font-display text-2xl font-medium text-[#FFFDFC]">
                {activePoem.title}
              </h3>
              <div className="space-y-1.5 font-display italic text-lg text-[#F7ECEF] leading-relaxed">
                {activePoem.stanzas.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <p className="text-xs text-[#DFC28B] pt-2 border-t border-[#C9A96E]/25">
                — {activePoem.signature}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Salon: Speak With the Owner's Wife (Sherese Lynelle Sarrafian) */}
      <div
        id="speak-with-sherese-salon"
        className="bg-[#FFFDFC] border border-[#8C4A5E]/45 rounded-sm overflow-hidden shadow-sm"
      >
        <div className="bg-[#F7ECEF] border-b border-[#D9A7B3]/60 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={SHERESE_PRIMARY_PORTRAIT}
              alt="Speak with Sherese Lynelle Sarrafian"
              className="w-12 h-14 rounded-sm object-cover object-top border border-[#8C4A5E]/60 shrink-0"
            />
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                Interactive First Lady Salon
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
                Speak With the Owner’s Wife — Sherese Lynelle Sarrafian
              </h3>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#11192A] cursor-pointer">
            <input
              type="checkbox"
              checked={speakAloud}
              onChange={(e) => setSpeakAloud(e.target.checked)}
              className="accent-[#8C4A5E]"
            />
            Play her warm spoken voice aloud
          </label>
        </div>

        <div className="p-6 space-y-4">
          <div className="max-h-[340px] overflow-y-auto space-y-3 pr-1">
            {turns.map((turn, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-sm ${
                  turn.role === 'sherese'
                    ? 'bg-[#FBF7F6] border border-[#D9A7B3]/70'
                    : 'bg-[#10233F] text-[#FFFDFC] ml-auto max-w-2xl'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                    {turn.role === 'sherese' ? 'Sherese Lynelle Sarrafian · CEO & Empress' : 'You'}
                  </span>
                  {turn.mood && (
                    <span className="text-[11px] text-[#8C4A5E]">{turn.mood}</span>
                  )}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line">{turn.text}</p>
                {turn.affirmation && (
                  <p className="mt-2 pt-2 border-t border-[#E0D3D5] font-display italic text-sm text-[#846427]">
                    ♥ {turn.affirmation}
                  </p>
                )}
              </div>
            ))}
          </div>

          {chatError && (
            <p className="text-xs text-[#9B2C2C] bg-[#FFF8F6] border border-[#9B2C2C]/30 px-4 py-2 rounded-sm">
              {chatError}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {[
              'What is your favorite treasure in S.S. Whitmins?',
              'Tell me about your Parisian trips and pearls!',
              'Why is old-school aristocratic hospitality so special to you?',
            ].map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => setChatInput(promptText)}
                className="px-3 py-1.5 text-xs bg-[#F7ECEF] border border-[#D9A7B3]/60 text-[#11192A] rounded-sm hover:border-[#8C4A5E] cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask Sherese Lynelle Sarrafian about the business, her thoughts, or our family house..."
              className="flex-1 bg-white border border-[#E0D3D5] rounded-sm px-4 py-3 text-sm text-[#11192A]"
            />
            <button
              type="submit"
              disabled={chatBusy || !chatInput.trim()}
              className="px-6 py-3 text-sm font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] disabled:opacity-55 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {chatBusy ? 'Responding...' : 'Speak with Sherese'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
