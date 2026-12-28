import { useState, type FormEvent } from 'react';
import {
  Building2,
  Cpu,
  Crown,
  Flame,
  Heart,
  Landmark,
  Layers,
  LayoutDashboard,
  Megaphone,
  Rocket,
  Send,
  ShieldCheck,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import type { ViewRoute, WifeDiaryEntryRecord, WifeDiaryEntryType } from '../types';

interface LadyBossCommandSuiteProps {
  brandName: string;
  userEmail: string;
  onOpenOwnerStudio: () => void;
  onNavigate: (view: ViewRoute) => void;
  onPublishFloorStoryNote: (entry: {
    entryType: WifeDiaryEntryType;
    moodTag: string;
    title: string;
    body: string;
    mediaUrl: string;
    publishedToPublic: boolean;
  }) => Promise<void>;
  floorStories: WifeDiaryEntryRecord[];
}

type IntelTopic =
  | 'wealth_investing'
  | 'business_tech_gears'
  | 'building_scaling'
  | 'industry_trends'
  | 'custom_strategy';

interface IntelTurn {
  role: 'boss' | 'advisor';
  text: string;
  powerMove?: string;
  gearWatch?: string;
}

const FLOOR_UP_CHAPTERS = [
  {
    phase: 'Phase 01 · The Spark & Google AI Studio Subscription',
    headline: 'A Vision, A Laptop & Refusing to Wait for Permission',
    story:
      'It started with one decision: subscribe to Google AI Studio, declare devotion to my wife Sherese Lynelle Sarrafian publicly in every stitch of this brand, and build an old-school aristocratic luxury house that commands high-dollar respect — without paying outside agencies six figures just to start.',
  },
  {
    phase: 'Phase 02 · Architecture, AI Films, Stripe & Security Hardening',
    headline: 'Building Enterprise Plumbing With Sassy Aristocratic Standards',
    story:
      'Brick by brick we wired Express + React + TypeScript + Stripe Checkout, live Gemini Omni 1.2 real-people commercials, voice TTS concierges, 0% layaway math, mailed heritage coupon books, AND a hardened 1,500-line Firestore rules fortress separating public shoppers, staff passes, and our executive vaults.',
  },
  {
    phase: 'Phase 03 · Deployment, Employee Hiring & Scaling Across Cities',
    headline: 'From Code Deploy to Onboarding Managers With USB Startup Kits',
    story:
      'Next came live Cloud Run deployment, automated AI candidate screening interviews, staff scheduling & payroll taxes, health benefits coverage portals, and physical Manager Startup Boxes loaded with plug-and-play USB drives so new store leaders unlock day-one operations immediately.',
  },
];

const INTEL_PILLARS: Array<{
  id: IntelTopic;
  label: string;
  starterPrompt: string;
}> = [
  {
    id: 'wealth_investing',
    label: 'Money & Investing Strategy',
    starterPrompt:
      'How should I allocate early store profit reserves between inventory compounding, treasury yield cash reserves, private-label packaging, and long-term asset investments?',
  },
  {
    id: 'business_tech_gears',
    label: 'What Industry Has In Its Gears (Tech)',
    starterPrompt:
      'Break down what modern retail & luxury fashion currently has in its technology gears — AI visual merchandising, voice commerce, headless inventory, and low-overhead automation.',
  },
  {
    id: 'building_scaling',
    label: 'Building Stores & Expansion Math',
    starterPrompt:
      'Give me an aristocratic expansion blueprint for moving from flagship ecommerce to profitable physical salons, trunk shows, and manager-operated boutiques.',
  },
  {
    id: 'industry_trends',
    label: 'High-Dollar Luxury Positioning',
    starterPrompt:
      'How do heritage luxury houses protect 65%+ gross margins while turning collectors, gift buyers, and layaway members into lifelong patrons?',
  },
];

export function LadyBossCommandSuite({
  brandName,
  userEmail,
  onOpenOwnerStudio,
  onNavigate,
  onPublishFloorStoryNote,
  floorStories,
}: LadyBossCommandSuiteProps) {
  const [selectedTopic, setSelectedTopic] = useState<IntelTopic>('wealth_investing');
  const [question, setQuestion] = useState('');
  const [speakBrief, setSpeakBrief] = useState(false);
  const [busy, setBusy] = useState(false);
  const [intelError, setIntelError] = useState('');
  const [turns, setTurns] = useState<IntelTurn[]>([
    {
      role: 'advisor',
      text: 'Welcome to the boardroom, Boss. You built this entire empire from your Google AI Studio subscription straight through Cloud deployment, payments, and hiring. Select any strategic pillar below — Future Wealth & Investing, Tech in the Industry Gears, Expansion Building, or High-Luxury Positioning — and let’s sharpen your next power move.',
      powerMove: 'Audit your highest-margin hero SKUs and lock 20% of gross net revenue into an untouchable Expansion & Yield Reserve.',
      gearWatch: 'Agentic AI merchandising + private concierge voice commerce are slashing retail overhead by 40%+ for agile luxury founders.',
    },
  ]);

  // Behind-the-scenes Floor-Up diary composer
  const [noteTitle, setNoteTitle] = useState('');
  const [notePhaseTag, setNotePhaseTag] = useState('Floor-Up Founder Sneak Peek');
  const [noteBody, setNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  const handleAskIntel = async (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setIntelError('');
    setQuestion('');
    const nextTurns: IntelTurn[] = [...turns, { role: 'boss', text: q }];
    setTurns(nextTurns);
    setBusy(true);

    try {
      const resp = await fetch('/api/ai/lady-boss-intel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic,
          question: q,
          speakAloud: speakBrief,
          history: nextTurns.slice(-6).map((t) => ({ role: t.role, text: t.text })),
        }),
      });
      const data = (await resp.json()) as {
        analysis?: string;
        powerMove?: string;
        industryGearWatch?: string;
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!resp.ok || !data.analysis) {
        setIntelError(data.error || 'Could not reach strategy briefing desk.');
        return;
      }

      setTurns((prev) => [
        ...prev,
        {
          role: 'advisor',
          text: data.analysis || '',
          powerMove: data.powerMove,
          gearWatch: data.industryGearWatch,
        },
      ]);

      if (data.audioBase64) {
        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        void audio.play().catch(() => undefined);
      }
    } catch {
      setIntelError('Network interruption reaching Executive Intelligence.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    setSavingNote(true);
    setNoteSavedMsg('');
    try {
      await onPublishFloorStoryNote({
        entryType: 'sneak_peek',
        moodTag: notePhaseTag.trim() || 'Lady Boss Empire Note',
        title: noteTitle.trim(),
        body: noteBody.trim(),
        mediaUrl: '/assets/aistudio/ssw-crest.jpg',
        publishedToPublic: true,
      });
      setNoteTitle('');
      setNoteBody('');
      setNoteSavedMsg('Published your Behind-the-Scenes Founder Sneak Peek ✓');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-10">
      {/* Fierce Lady Boss Aristocratic Hero Header */}
      <div className="bg-gradient-to-br from-[#1A0B0F] via-[#0F1728] to-[#080E17] text-[#FFFDFC] border-2 border-[#C9A96E]/70 rounded-sm p-7 md:p-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC28B]">
              <Flame className="w-4 h-4 text-[#D9A7B3]" aria-hidden="true" />
              Master Founder Vault · Lady Boss Command ({userEmail})
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-medium text-[#FFFDFC] leading-tight">
              The Lady Boss Empire Suite — {brandName}
            </h1>
            <p className="text-base text-[#EADDE2] leading-relaxed">
              Old-school aristocratic class backed by unapologetic hustle, capital discipline, and modern AI infrastructure. You forged this company from a single Google AI Studio subscription straight to live cloud commerce and employee expansion—and every gear of your future wealth strategy lives right here.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenOwnerStudio}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
              Open Full Business OS &amp; Ledger
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wife-portal')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#281220] text-[#F2D1DA] border border-[#D9A7B3]/60 rounded-sm hover:bg-[#3A1B2E] cursor-pointer"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              Visit Sherese’s Royal CEO Suite
            </button>
          </div>
        </div>

        {/* High-Level Strategic Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="bg-[#121B2E] border border-[#C9A96E]/40 rounded-sm p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] inline-flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5" aria-hidden="true" /> Capital Mindset
            </p>
            <p className="font-display text-2xl text-[#FFFDFC]">High-Margin Ownership</p>
            <p className="text-xs text-[#CBD3DF]">Direct-to-patron economics, layaway floats &amp; zero agency bloat.</p>
          </div>

          <div className="bg-[#121B2E] border border-[#C9A96E]/40 rounded-sm p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" /> Tech Stack Edge
            </p>
            <p className="font-display text-2xl text-[#FFFDFC]">Full-Stack AI Engine</p>
            <p className="text-xs text-[#CBD3DF]">Gemini Helium, Omni 1.2 Cinema Ads, TTS Voices &amp; Firestore RBAC.</p>
          </div>

          <div className="bg-[#121B2E] border border-[#C9A96E]/40 rounded-sm p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> Expansion Blueprint
            </p>
            <p className="font-display text-2xl text-[#FFFDFC]">USB Manager Ready</p>
            <p className="text-xs text-[#CBD3DF]">Turnkey store startup boxes &amp; AI candidate hiring pipeline.</p>
          </div>

          <div className="bg-[#23101B] border border-[#D9A7B3]/50 rounded-sm p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2D1DA] inline-flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5" aria-hidden="true" /> Why It Matters
            </p>
            <p className="font-display text-2xl text-[#FFFDFC]">Wife &amp; Queen Legacy</p>
            <p className="text-xs text-[#EADDE2]">Generational wealth &amp; tenderness built around Sherese Lynelle Sarrafian.</p>
          </div>
        </div>
      </div>

      {/* Research Workbench: Future Investing, Business Tech Gears & Scaling Strategy */}
      <div className="bg-[#FFFDFC] border border-[#C9A96E]/65 rounded-sm overflow-hidden shadow-sm">
        <div className="bg-[#0F1728] text-[#FFFDFC] px-6 py-5 border-b border-[#C9A96E]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#DFC28B]">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              Executive Research &amp; Capital Intelligence Desk
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium">
              Future Money, Business Tech Gears &amp; Empire Scaling Advisor
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#EADDE2] cursor-pointer">
            <input
              type="checkbox"
              checked={speakBrief}
              onChange={(e) => setSpeakBrief(e.target.checked)}
              className="accent-[#C9A96E]"
            />
            <Volume2 className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            Read executive brief aloud
          </label>
        </div>

        <div className="p-6 space-y-5">
          {/* Strategy Pillar Buttons */}
          <div className="flex flex-wrap gap-2">
            {INTEL_PILLARS.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => {
                  setSelectedTopic(pillar.id);
                  setQuestion(pillar.starterPrompt);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-sm border transition-colors cursor-pointer ${
                  selectedTopic === pillar.id
                    ? 'bg-[#1A0B0F] text-[#DFC28B] border-[#C9A96E]'
                    : 'bg-[#FBF7F6] text-[#11192A] border-[#E0D3D5] hover:border-[#10233F]'
                }`}
              >
                {pillar.label}
              </button>
            ))}
          </div>

          <div className="max-h-[380px] overflow-y-auto space-y-3 pr-1">
            {turns.map((t, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-sm space-y-2.5 ${
                  t.role === 'advisor'
                    ? 'bg-[#FBF7F6] border border-[#C9A96E]/55'
                    : 'bg-[#10233F] text-[#FFFDFC] ml-auto max-w-2xl'
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427]">
                  {t.role === 'advisor' ? 'Chief Strategy & Investment Intelligence' : 'Lady Boss Inquiry'}
                </p>
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">{t.text}</p>
                {t.powerMove && (
                  <p className="text-sm font-medium text-[#1D5C4B] pt-2 border-t border-[#E0D3D5]">
                    <strong>Power Move:</strong> {t.powerMove}
                  </p>
                )}
                {t.gearWatch && (
                  <p className="text-xs text-[#8C4A5E]">
                    <strong>Industry Gear Watch:</strong> {t.gearWatch}
                  </p>
                )}
              </div>
            ))}
          </div>

          {intelError && (
            <p className="text-sm text-[#9B2C2C] bg-[#FFF8F6] border border-[#9B2C2C]/30 px-4 py-2.5 rounded-sm">
              {intelError}
            </p>
          )}

          <form onSubmit={handleAskIntel} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about capital investing, retail AI gears, tax-smart building, or your next empire step..."
              className="flex-1 bg-white border border-[#E0D3D5] rounded-sm px-4 py-3 text-sm sm:text-base text-[#11192A]"
            />
            <button
              type="submit"
              disabled={busy || !question.trim()}
              className="px-6 py-3 text-sm font-semibold bg-[#1A0B0F] text-[#DFC28B] border border-[#C9A96E] rounded-sm hover:bg-[#2E131A] disabled:opacity-55 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {busy ? 'Analyzing Intelligence...' : 'Get Lady Boss Strategy'}
            </button>
          </form>
        </div>
      </div>

      {/* Built From the Floor Up · Documentary & Real Sneak Peeks */}
      <div className="bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 md:p-8 space-y-6">
        <div className="space-y-1.5 border-b border-[#E0D3D5] pb-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
            <Rocket className="w-4 h-4" aria-hidden="true" />
            Built From the Floor Up · Founder Documentary
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
            How This Empire Was Really Forged — AI Studio Subscription to Live Team Scale
          </h2>
          <p className="text-sm text-[#515A6B] max-w-3xl">
            Every chapter of how we constructed S.S. Whitmins Company from zero: turning a single AI Studio subscription into full cloud commerce, hardened database rules, AI cinema videos, and store employee onboarding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FLOOR_UP_CHAPTERS.map((chap) => (
            <article
              key={chap.phase}
              className="bg-[#FBF7F6] border border-[#C9A96E]/50 rounded-sm p-5 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427]">
                  {chap.phase}
                </p>
                <h3 className="font-display text-xl font-medium text-[#11192A]">
                  {chap.headline}
                </h3>
                <p className="text-sm text-[#515A6B] leading-relaxed">{chap.story}</p>
              </div>
              <p className="text-xs font-semibold text-[#8C4A5E] pt-2 border-t border-[#E0D3D5]">
                Verified Production Milestone ✓
              </p>
            </article>
          ))}
        </div>

        {/* Add Live Floor-Up Sneak Peek Note */}
        <form
          onSubmit={handlePublishNote}
          className="bg-[#080E17] text-[#FFFDFC] border border-[#C9A96E]/50 rounded-sm p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-2xl font-medium">
              Publish a Behind-the-Scenes &ldquo;Floor-Up&rdquo; Sneak Peek
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Headline (e.g., Week 3: Wiring Stripe & Securing Every Vault)"
              className="bg-[#101C2E] border border-[#2D4569] rounded-sm px-3.5 py-2.5 text-sm text-[#FFFDFC]"
            />
            <input
              type="text"
              value={notePhaseTag}
              onChange={(e) => setNotePhaseTag(e.target.value)}
              placeholder="Tag (e.g., Founder Engineering Note)"
              className="bg-[#101C2E] border border-[#2D4569] rounded-sm px-3.5 py-2.5 text-sm text-[#FFFDFC]"
            />
          </div>
          <textarea
            rows={3}
            required
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Share a sassy, honest behind-the-scenes victory, new tech investment, or building milestone..."
            className="w-full bg-[#101C2E] border border-[#2D4569] rounded-sm px-3.5 py-2.5 text-sm text-[#FFFDFC]"
          />
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={savingNote}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] disabled:opacity-55 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              {savingNote ? 'Publishing Milestone...' : 'Publish Behind-the-Scenes Note'}
            </button>
            {noteSavedMsg && <p className="text-sm text-[#DFC28B]">{noteSavedMsg}</p>}
          </div>
        </form>

        {floorStories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {floorStories.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="p-4 border border-[#E0D3D5] bg-white rounded-sm space-y-1"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427]">
                  {item.moodTag}
                </p>
                <h4 className="font-display text-xl font-medium text-[#11192A]">{item.title}</h4>
                <p className="text-sm text-[#515A6B] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Direct Action Executive Bridges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('legal')}
          className="text-left p-5 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm hover:border-[#10233F] cursor-pointer space-y-1.5"
        >
          <ShieldCheck className="w-5 h-5 text-[#846427]" aria-hidden="true" />
          <h3 className="font-display text-xl font-medium text-[#11192A]">Missouri Legal &amp; Tax Vault</h3>
          <p className="text-sm text-[#515A6B]">Track LLC compliance, EIN filings, and corporate tax setups.</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('careers')}
          className="text-left p-5 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm hover:border-[#10233F] cursor-pointer space-y-1.5"
        >
          <Crown className="w-5 h-5 text-[#8C4A5E]" aria-hidden="true" />
          <h3 className="font-display text-xl font-medium text-[#11192A]">Careers &amp; AI Hiring Engine</h3>
          <p className="text-sm text-[#515A6B]">See live job postings, AI candidate scorecards, and store roles.</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('policies')}
          className="text-left p-5 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm hover:border-[#10233F] cursor-pointer space-y-1.5"
        >
          <Building2 className="w-5 h-5 text-[#10233F]" aria-hidden="true" />
          <h3 className="font-display text-xl font-medium text-[#11192A]">Owner Insurance &amp; Benefits</h3>
          <p className="text-sm text-[#515A6B]">Review employee healthcare coverage, tax rules &amp; owner protection.</p>
        </button>
      </div>
    </section>
  );
}
