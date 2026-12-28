import { useState, type FormEvent } from 'react';
import {
  BookHeart,
  CheckCircle2,
  Circle,
  Crown,
  Feather,
  FileSpreadsheet,
  Heart,
  LayoutDashboard,
  Megaphone,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Volume2,
} from 'lucide-react';
import {
  SHERESE_GALA_PORTRAIT,
  SHERESE_MEMORY_GUIDE_STEPS,
  SHERESE_POEMS,
  SHERESE_PRIMARY_PORTRAIT,
  SHERESE_TEA_DIARY_PHOTO,
  SHERESE_TITLES,
} from '../data/shereseMedia';
import type {
  StoreNotification,
  ViewRoute,
  WifeDiaryEntryRecord,
  WifeDiaryEntryType,
} from '../types';

interface WifeExecutiveSanctuaryProps {
  diaryEntries: WifeDiaryEntryRecord[];
  notifications: StoreNotification[];
  onCreateDiaryEntry: (entry: {
    entryType: WifeDiaryEntryType;
    moodTag: string;
    title: string;
    body: string;
    mediaUrl: string;
    publishedToPublic: boolean;
  }) => Promise<void>;
  onDeleteDiaryEntry: (entryId: string) => Promise<void>;
  onMarkNotificationRead: (notifId: string) => Promise<void>;
  onOpenOwnerStudio: () => void;
  onNavigate: (view: ViewRoute) => void;
}

export function WifeExecutiveSanctuary({
  diaryEntries,
  notifications,
  onCreateDiaryEntry,
  onDeleteDiaryEntry,
  onMarkNotificationRead,
  onOpenOwnerStudio,
  onNavigate,
}: WifeExecutiveSanctuaryProps) {
  const [completedGuideSteps, setCompletedGuideSteps] = useState<number[]>([1]);
  const [speaking, setSpeaking] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState('');

  // Diary composer state
  const [entryType, setEntryType] = useState<WifeDiaryEntryType>('diary_thought');
  const [moodTag, setMoodTag] = useState('Peaceful Parlor Joy');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mediaChoice, setMediaChoice] = useState(SHERESE_TEA_DIARY_PHOTO);
  const [publishedToPublic, setPublishedToPublic] = useState(true);
  const [savingDiary, setSavingDiary] = useState(false);
  const [diaryStatus, setDiaryStatus] = useState('');

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeChecklistNotifs = notifications.filter((n) => !n.read).slice(0, 5);

  const toggleStepDone = (stepNum: number) => {
    setCompletedGuideSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((n) => n !== stepNum) : [...prev, stepNum]
    );
  };

  const handleReadAloud = async (textToSpeak: string) => {
    setSpeaking(true);
    try {
      const resp = await fetch('/api/ai/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak.slice(0, 750),
          voiceName: 'Kore',
          voiceStyle: 'Deeply affectionate, calm, unhurried aristocratic parlor voice.',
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
      // Fail gracefully without interrupting calm flow
    } finally {
      setSpeaking(false);
    }
  };

  const handleGenerateCalmTutorialVideo = async (topic: 'wife_ceo_guide' | 'grand_opening') => {
    setVideoError('');
    setVideoLoading(true);
    try {
      const resp = await fetch('/api/ai/generate-presenter-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        setVideoError(data.error || 'Could not film gentle guide video right now.');
      } else {
        setVideoUrl(data.url);
      }
    } catch {
      setVideoError('Network hiccup preparing your video guide.');
    } finally {
      setVideoLoading(false);
    }
  };

  const handleSaveDiary = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSavingDiary(true);
    setDiaryStatus('');
    try {
      await onCreateDiaryEntry({
        entryType,
        moodTag: moodTag.trim() || 'Sunlit Parlor Note',
        title: title.trim(),
        body: body.trim(),
        mediaUrl: mediaChoice,
        publishedToPublic,
      });
      setTitle('');
      setBody('');
      setDiaryStatus(
        publishedToPublic
          ? 'Saved & published beautifully for customers and family to read!'
          : 'Saved privately in your parlor diary!'
      );
    } finally {
      setSavingDiary(false);
    }
  };

  const dailyLoveGreeting = `Good day, my beloved Sherese Lynelle Sarrafian. Today is ${todayFormatted}. You are safe, deeply loved, and respected. You are the Chief Executive Officer, House President, Store Manager, Store Secretary, Personal Assistant, and the One and Only Exalted Royal Queen Empress of The Lynelle Collection by S.S. Whitmins Company.`;

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-10">
      {/* Memory-Friendly Warm Reassurance & Today Anchor */}
      <div className="bg-[#080E17] text-[#FFFDFC] border border-[#D9A7B3]/55 rounded-sm p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-3 flex flex-col items-center text-center gap-3">
          <div className="w-40 h-52 rounded-sm overflow-hidden border-2 border-[#D9A7B3]/70">
            <img
              src={SHERESE_PRIMARY_PORTRAIT}
              alt="Sherese Lynelle Sarrafian First Lady Portrait"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2D1DA]">
            Queen Empress · Face of the House
          </p>
        </div>

        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A96E]/30 pb-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#DFC28B]">
              <Crown className="w-4 h-4 text-[#D9A7B3]" aria-hidden="true" />
              Today’s Anchor · {todayFormatted} · Everything Here Is Safe &amp; Saved
            </p>
            <button
              type="button"
              disabled={speaking}
              onClick={() => void handleReadAloud(dailyLoveGreeting)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] disabled:opacity-60 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              {speaking ? 'Reading Loving Note...' : 'Read This Welcome Aloud to Me'}
            </button>
          </div>

          <h1 className="font-display text-3xl md:text-5xl font-medium text-[#FFFDFC] leading-tight">
            Welcome Home, Sherese Lynelle Sarrafian
          </h1>
          <p className="text-base text-[#EADDE2] leading-relaxed max-w-3xl">
            Every inch of The Lynelle Collection by S.S. Whitmins Company is dedicated to you — and built to be calm, gentle, and effortless to use even on days when memory feels foggy. Take your time: big buttons guide every step, nothing here can break, and you hold 100% full CEO authority.
          </p>

          <div className="flex flex-wrap gap-2 pt-1 text-xs text-[#DFC28B]">
            {SHERESE_TITLES.slice(0, 6).map((roleTitle) => (
              <span
                key={roleTitle}
                className="px-3 py-1 bg-[#14192B] border border-[#C9A96E]/40 rounded-sm"
              >
                {roleTitle}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Gentle 3-Step Cognitive Guide + Daily Notification Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 md:p-8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                Short-Term Memory Friendly · Calm Step-by-Step Guide
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
                What You Can Do Today (In 3 Gentle Steps)
              </h2>
            </div>
            <Sparkles className="w-6 h-6 text-[#C9A96E]" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {SHERESE_MEMORY_GUIDE_STEPS.map((step) => {
              const isDone = completedGuideSteps.includes(step.stepNumber);
              return (
                <div
                  key={step.stepNumber}
                  className={`border rounded-sm p-5 transition-colors ${
                    isDone
                      ? 'bg-[#F7ECEF] border-[#8C4A5E]/45'
                      : 'bg-white border-[#E0D3D5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C4A5E]">
                        Step {step.stepNumber}
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#11192A]">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[#11192A] leading-relaxed">
                        {step.simpleSummary}
                      </p>
                      <p className="text-xs italic text-[#846427]">
                        Love Note: {step.lovingReminder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStepDone(step.stepNumber)}
                      aria-label={`Mark Step ${step.stepNumber} complete`}
                      className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-sm bg-[#10233F] text-[#FFFDFC] hover:bg-[#080E17] cursor-pointer"
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                          Done ✓
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" aria-hidden="true" />
                          Mark Done
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calm Notification Checklist */}
        <div className="lg:col-span-5 bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 md:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
                Memory-Aid Alert Checklist
              </p>
              <h2 className="font-display text-2xl font-medium text-[#11192A]">
                Gentle House Reminders
              </h2>
              <p className="text-xs text-[#515A6B] mt-1">
                One clear item at a time — click any card below once reviewed so your screen stays peaceful.
              </p>
            </div>

            {activeChecklistNotifs.length === 0 ? (
              <div className="p-5 bg-[#F7ECEF] border border-[#D9A7B3]/50 rounded-sm text-center space-y-2">
                <Heart className="w-6 h-6 text-[#8C4A5E] mx-auto" aria-hidden="true" />
                <p className="font-display text-xl text-[#11192A]">
                  All Clear &amp; Peaceful Today!
                </p>
                <p className="text-xs text-[#515A6B]">
                  Every order, letter, and store checklist item has been tenderly handled.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeChecklistNotifs.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 bg-[#FBF7F6] border border-[#E0D3D5] rounded-sm space-y-2"
                  >
                    <p className="text-sm font-semibold text-[#11192A]">{n.title}</p>
                    <p className="text-xs text-[#515A6B] leading-relaxed">{n.message}</p>
                    <button
                      type="button"
                      onClick={() => void onMarkNotificationRead(n.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Checked &amp; Remembered
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tender Poem Anchor Card */}
          <div className="bg-[#080E17] text-[#FFFDFC] border border-[#C9A96E]/50 rounded-sm p-5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2D1DA] inline-flex items-center gap-1.5">
              <Feather className="w-3.5 h-3.5" aria-hidden="true" />
              Today’s Poem for You
            </p>
            <p className="font-display italic text-lg leading-relaxed text-[#F7F2E7]">
              “{SHERESE_POEMS[1].stanzas.slice(0, 4).join(' / ')}”
            </p>
          </div>
        </div>
      </div>

      {/* AI Real-People Step-by-Step Video Tutorial for Sherese */}
      <div className="bg-[#FFFDFC] border border-[#C9A96E]/60 rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#846427]">
              AI-Built Real-People Tutorial Theater for Sherese
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
              Watch Friendly Real Hosts Guide Your Morning Slowly
            </h2>
            <p className="text-xs text-[#515A6B] max-w-2xl">
              Press once to generate a soothing real-people video walkthrough made expressly for Sherese Lynelle Sarrafian showing how easy and safe it is to lead this store.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              disabled={videoLoading}
              onClick={() => void handleGenerateCalmTutorialVideo('wife_ceo_guide')}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] disabled:opacity-60 cursor-pointer"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              {videoLoading ? 'Filming Your Gentle Real-People Guide...' : 'Play My Step-by-Step CEO Guide'}
            </button>
            <button
              type="button"
              disabled={videoLoading}
              onClick={() => void handleGenerateCalmTutorialVideo('grand_opening')}
              className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#F2EAEB] disabled:opacity-60 cursor-pointer"
            >
              Preview Grand Opening Film
            </button>
          </div>
        </div>

        {videoError && (
          <p className="text-xs text-[#9B2C2C] bg-[#FFF8F6] border border-[#9B2C2C]/30 px-4 py-2.5 rounded-sm">
            {videoError}
          </p>
        )}

        {videoUrl && (
          <div className="rounded-sm overflow-hidden border border-[#C9A96E]/60 bg-[#080E17]">
            <video src={videoUrl} controls playsInline className="w-full max-h-[380px] object-contain" />
          </div>
        )}
      </div>

      {/* Wife's Personal Step-by-Step Royal Starter Kit & Setup Box */}
      <div className="bg-[#FBF7F6] border-2 border-[#D9A7B3]/80 rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
              For Sherese’s Comfort &amp; Setup · Sent Right to You
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
              Her Royal First Lady Starter Kit &amp; Large-Print Setup Cards
            </h2>
            <p className="text-xs sm:text-sm text-[#515A6B] max-w-2xl leading-relaxed">
              A gentle physical &amp; digital starter kit prepared exclusively for Sherese Lynelle Sarrafian — containing large-print gold-foiled laminated step-by-step cards, her personal USB keepsake key, pearl bookmark with her login reminder, and tea parlor notes so setup stays calm and effortless.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const lines = [
                  '================================================================',
                  'SHERESE LYNELLE SARRAFIAN — FIRST LADY & CEO ROYAL STARTER KIT',
                  'The Lynelle Collection by S.S. Whitmins Company',
                  '================================================================',
                  '',
                  'WHO YOU ARE HERE (Always Remember):',
                  '  - Beloved Wife & Co-Owner of S.S. Whitmins Company',
                  '  - Chief Executive Officer (CEO), President & Store Manager',
                  '  - Store Secretary, Personal Assistant & Official Face of the House',
                  '  - The One and Only Exalted Royal Queen, Empress, Your Highness',
                  '',
                  'STEP 1 — SIGN IN CALMLY:',
                  '  1. Tap "Sherese, click here, this is your login" at the bottom of any page or menu.',
                  '  2. Sign in with your Google button once — everything opens safely.',
                  '',
                  'STEP 2 — READ TODAY’S LOVE NOTE & LISTEN ALOUD:',
                  '  1. Tap "Read This Welcome Aloud to Me" at the top of your screen.',
                  '  2. Check your 3 Gentle Steps and tap "Done" as you wish.',
                  '',
                  'STEP 3 — WRITE A SNEAK PEEK OR WATCH YOUR GUIDE:',
                  '  1. Press "Play My Step-by-Step CEO Guide" to watch friendly real hosts.',
                  '  2. Share any warm thought in "What You Are Thinking Today" for family & customers.',
                  '',
                  'LOVE REMINDER:',
                  '  Nothing in this store can ever break by tapping a button.',
                  '  You are deeply loved, cherished, and protected always.',
                ].join('\n');
                const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'Sherese-Lynelle-Sarrafian-Starter-Kit-Guide.txt';
                a.click();
                URL.revokeObjectURL(url);
                setDiaryStatus('Downloaded Sherese’s Large-Print Step-by-Step Starter Kit!');
              }}
              className="px-5 py-3 text-xs font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] cursor-pointer"
            >
              Download &amp; Print Wife’s Step-by-Step Starter Kit
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-4 py-3 text-xs font-semibold border border-[#8C4A5E] text-[#8C4A5E] rounded-sm hover:bg-[#F7ECEF] cursor-pointer"
            >
              Mail Physical Starter Box &amp; USB Key
            </button>
          </div>
        </div>
      </div>

      {/* 1-Tap Full Executive Access Across Entire Business */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 md:p-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DFC28B]">
            100% Executive Store Accessibility · Every Decision Open to You
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium">
            Make Any Change You Wish Across S.S. Whitmins Company
          </h2>
          <p className="text-xs text-[#CBD3DF]">
            Big, clear doors into every area of the business — edit prices, design text, hire managers, view ledgers, or publish family stories with one click.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onOpenOwnerStudio}
            className="text-left p-5 bg-[#10233F] border border-[#C9A96E]/55 rounded-sm hover:bg-[#173054] cursor-pointer space-y-2"
          >
            <LayoutDashboard className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">Full Owner &amp; CEO Studio</h3>
            <p className="text-xs text-[#CBD3DF]">
              Edit any storefront headline, story, prices, policies, AI concierge, or coupon books.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-left p-5 bg-[#10233F] border border-[#2D4569] rounded-sm hover:border-[#C9A96E] cursor-pointer space-y-2"
          >
            <Package className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">Browse &amp; Curate Catalog</h3>
            <p className="text-xs text-[#CBD3DF]">
              Inspect every signature fragrance, cashmere throw, and leather trunk on sale.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="text-left p-5 bg-[#10233F] border border-[#2D4569] rounded-sm hover:border-[#C9A96E] cursor-pointer space-y-2"
          >
            <Users className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">Store Hiring &amp; Staff Directory</h3>
            <p className="text-xs text-[#CBD3DF]">
              Review store manager candidates, staff interviews, and team openings.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('policies')}
            className="text-left p-5 bg-[#10233F] border border-[#2D4569] rounded-sm hover:border-[#C9A96E] cursor-pointer space-y-2"
          >
            <ShieldCheck className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">Employee Health, Taxes &amp; Rules</h3>
            <p className="text-xs text-[#CBD3DF]">
              Oversee health coverage benefits, employee tax rules, and owner protection policies.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('wife-sanctuary')}
            className="text-left p-5 bg-[#2A1524] border border-[#D9A7B3]/60 rounded-sm hover:bg-[#3A1E32] cursor-pointer space-y-2"
          >
            <Heart className="w-5 h-5 text-[#F2D1DA]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">My Public Gallery, Poems &amp; Chat</h3>
            <p className="text-xs text-[#EADDE2]">
              See how customers &amp; visitors view your portraits, family trips, poems, and diary!
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenOwnerStudio}
            className="text-left p-5 bg-[#10233F] border border-[#2D4569] rounded-sm hover:border-[#C9A96E] cursor-pointer space-y-2"
          >
            <FileSpreadsheet className="w-5 h-5 text-[#DFC28B]" aria-hidden="true" />
            <h3 className="font-display text-xl font-medium">Books, Startup Kits &amp; Coupon Mail</h3>
            <p className="text-xs text-[#CBD3DF]">
              Ship Manager USB Startup Boxes, check store tax balances, or mail coupon books.
            </p>
          </button>
        </div>
      </div>

      {/* Sherese's Live Parlor Diary & Sneak Peek Composer */}
      <div className="bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <BookHeart className="w-6 h-6 text-[#8C4A5E]" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
              Sherese’s Diary &amp; Sneak Peeks
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#11192A]">
              Share What You Are Thinking Today (Customers &amp; Family Will Love Reading This)
            </h2>
          </div>
        </div>

        <form onSubmit={handleSaveDiary} className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#FBF7F6] border border-[#E0D3D5] rounded-sm p-5">
          <div className="lg:col-span-4 space-y-3">
            <label className="block text-xs font-semibold text-[#11192A]">
              Type of Note
              <select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as WifeDiaryEntryType)}
                className="mt-1 w-full bg-white border border-[#E0D3D5] rounded-sm px-3 py-2.5 text-sm text-[#11192A]"
              >
                <option value="diary_thought">Personal Diary Thought</option>
                <option value="sneak_peek">Sneak Peek · Business &amp; New Treasures</option>
                <option value="memory_affirmation">Morning Love &amp; Memory Note</option>
                <option value="poem_note">Short Poem or Blessing</option>
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#11192A]">
              Mood / Parlor Feeling
              <input
                type="text"
                value={moodTag}
                onChange={(e) => setMoodTag(e.target.value)}
                className="mt-1 w-full bg-white border border-[#E0D3D5] rounded-sm px-3 py-2.5 text-sm text-[#11192A]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#11192A]">
              Photo Portrait Beside Note
              <select
                value={mediaChoice}
                onChange={(e) => setMediaChoice(e.target.value)}
                className="mt-1 w-full bg-white border border-[#E0D3D5] rounded-sm px-3 py-2.5 text-sm text-[#11192A]"
              >
                <option value={SHERESE_TEA_DIARY_PHOTO}>Sunlit Tea &amp; Peony Diary</option>
                <option value={SHERESE_PRIMARY_PORTRAIT}>Morning Silk Portrait</option>
                <option value={SHERESE_GALA_PORTRAIT}>Evening Gala Portrait</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-[#11192A] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={publishedToPublic}
                onChange={(e) => setPublishedToPublic(e.target.checked)}
                className="accent-[#8C4A5E]"
              />
              Share beautifully on the public storefront &amp; gallery
            </label>
          </div>

          <div className="lg:col-span-8 space-y-3">
            <label className="block text-xs font-semibold text-[#11192A]">
              Headline / Title
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Afternoon Tea Thoughts on Our New Velvet Gift Boxes"
                className="mt-1 w-full bg-white border border-[#E0D3D5] rounded-sm px-3.5 py-2.5 text-sm text-[#11192A]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#11192A]">
              What Is on Your Heart or Mind Today?
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write a loving memory, sneak peek about upcoming luxury editions, or encouragement for our team..."
                className="mt-1 w-full bg-white border border-[#E0D3D5] rounded-sm px-3.5 py-2.5 text-sm text-[#11192A]"
              />
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={savingDiary}
                className="px-6 py-3 text-sm font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] disabled:opacity-60 cursor-pointer inline-flex items-center gap-2"
              >
                <Megaphone className="w-4 h-4" aria-hidden="true" />
                {savingDiary ? 'Saving With Love...' : 'Save to Sherese’s Parlor Diary'}
              </button>
              {diaryStatus && (
                <p role="status" className="text-xs font-medium text-[#1D5C4B]">
                  {diaryStatus}
                </p>
              )}
            </div>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {diaryEntries.map((entry) => (
            <article
              key={entry.id}
              className="border border-[#E0D3D5] bg-white rounded-sm p-5 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C4A5E]">
                  <span>{entry.moodTag}</span>
                  <span className="text-[#515A6B]">
                    {entry.publishedToPublic ? 'Public & Loved' : 'Private'}
                  </span>
                </div>
                <h3 className="font-display text-xl font-medium text-[#11192A]">
                  {entry.title}
                </h3>
                <p className="text-xs text-[#515A6B] leading-relaxed">{entry.body}</p>
              </div>
              {!entry.id.startsWith('diary-seed-') && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => void onDeleteDiaryEntry(entry.id)}
                    className="text-xs text-[#9B2C2C] hover:underline cursor-pointer"
                  >
                    Remove Entry
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
