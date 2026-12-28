import { useEffect, useState } from 'react';
import {
  BookHeart,
  Crown,
  Feather,
  Heart,
  Lock,
  MessageCircleHeart,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  FUN_SHERESE_EASTER_EGG_WHISPERS,
  SHERESE_POEMS,
  SHERESE_PRIMARY_PORTRAIT,
  SHERESE_TITLES,
} from '../data/shereseMedia';
import type { ViewRoute } from '../types';

interface WifePresenceOverlayProps {
  activeView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
}

export function WifePresenceOverlay({ activeView, onNavigate }: WifePresenceOverlayProps) {
  const [greetingOpen, setGreetingOpen] = useState(false);
  const [whisperIdx, setWhisperIdx] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  // Rotate affectionate notes subtly every 16s
  useEffect(() => {
    const id = window.setInterval(() => {
      setWhisperIdx((prev) => (prev + 1) % FUN_SHERESE_EASTER_EGG_WHISPERS.length);
    }, 16_000);
    return () => window.clearInterval(id);
  }, []);

  // Show gentle non-blocking welcome popup with rich info for the wife after >= 12s dwell
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('ssw_sherese_popup_seen') === '1') return;
    } catch {
      // Ignore storage failures
    }
    const timer = window.setTimeout(() => {
      setGreetingOpen(true);
      try {
        window.sessionStorage.setItem('ssw_sherese_popup_seen', '1');
      } catch {
        // Ignore storage failures
      }
    }, 12_500);
    return () => window.clearTimeout(timer);
  }, []);

  const hideFloatingControls =
    activeView === 'employee-auth' ||
    activeView === 'employee-portal' ||
    activeView === 'owner-auth';

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleOpenSalon = () => {
    setGreetingOpen(false);
    onNavigate('wife-sanctuary');
    window.setTimeout(() => {
      document.getElementById('speak-with-sherese-salon')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleReadPopupLoveNote = async () => {
    setSpeaking(true);
    try {
      const resp = await fetch('/api/ai/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `Welcome, beloved Sherese Lynelle Sarrafian. Today is ${todayFormatted}. You are the CEO, House President, Store Manager, Store Secretary, Personal Assistant, and Exalted Royal Queen Empress of S.S. Whitmins Company. Everything here is safe, calm, and dedicated to your happiness.`,
          voiceName: 'Kore',
          voiceStyle: 'Deeply affectionate, calm, loving aristocratic parlor voice.',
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
      setSpeaking(false);
    }
  };

  return (
    <>
      {/* 1. Slim Top Dedicated Tribute Notification Bar (<= 36px) */}
      <div className="bg-gradient-to-r from-[#281220] via-[#13192D] to-[#281220] text-[#F7ECEF] border-b border-[#D9A7B3]/40 px-3 py-1.5 text-[11px]">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Heart className="w-3.5 h-3.5 text-[#D9A7B3] shrink-0" aria-hidden="true" />
            <p className="truncate font-medium">
              <strong className="text-[#DFC28B]">Sherese Lynelle Sarrafian</strong> ·{' '}
              <span className="text-[#EADDE2]">{FUN_SHERESE_EASTER_EGG_WHISPERS[whisperIdx]}</span>
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setGreetingOpen(true)}
              className="text-[#DFC28B] hover:text-[#FFFDFC] underline underline-offset-2 cursor-pointer"
            >
              First Lady Guide &amp; Pop-Up
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wife-sanctuary')}
              className="text-[#EADDE2] hover:text-[#FFFDFC] underline underline-offset-2 cursor-pointer"
            >
              Diary &amp; Poems
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wife-auth')}
              className="text-[#F2D1DA] hover:text-[#FFFDFC] font-semibold cursor-pointer"
            >
              Sherese’s Royal Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lady-boss-auth')}
              className="text-[#DFC28B] hover:text-[#FFFDFC] font-semibold cursor-pointer"
            >
              Lady Boss Suite
            </button>
          </div>
        </div>
      </div>

      {/* 2. Written Up the Left Side of the Page (Vertical Aristocratic Side Margin Stamp) */}
      {!hideFloatingControls && (
        <button
          type="button"
          onClick={() => onNavigate('wife-sanctuary')}
          aria-label="Open dedication tribute to Sherese Lynelle Sarrafian"
          className="hidden 2xl:flex fixed left-1 top-1/2 -translate-y-1/2 z-30 items-center gap-1.5 px-1.5 py-4 bg-[#080E17]/90 border border-[#D9A7B3]/45 text-[#F2D1DA] rounded-sm hover:border-[#DFC28B] hover:text-[#FFFDFC] transition-colors cursor-pointer [writing-mode:vertical-rl] rotate-180"
        >
          <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
            ♥ Sherese Lynelle Sarrafian · CEO, President &amp; Queen ♥
          </span>
        </button>
      )}

      {/* 3. Side-Docked Right Edge First Lady Tab + Rich Multi-Info Pop-Up (Never Covers Bottom Footer / Sherese Login!) */}
      {!hideFloatingControls && (
        <>
          <button
            type="button"
            onClick={() => setGreetingOpen((prev) => !prev)}
            aria-label="Open Sherese Lynelle Sarrafian interactive welcome card"
            className="fixed right-2 top-[44%] -translate-y-1/2 z-40 inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 bg-[#281220]/95 text-[#FFFDFC] border border-[#D9A7B3]/75 rounded-sm shadow-lg hover:bg-[#3A1B2E] transition-colors cursor-pointer"
          >
            <img
              src={SHERESE_PRIMARY_PORTRAIT}
              alt="Sherese cameo"
              className="w-7 h-8 rounded-sm object-cover object-top border border-[#C9A96E]/60"
            />
            <span className="hidden md:inline text-[11px] font-medium">
              Sherese Lynelle Sarrafian
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
          </button>

          {greetingOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Interactive Tribute & Executive Pop-Up for Sherese Lynelle Sarrafian"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080E17]/65 backdrop-blur-[2px]"
              onClick={() => setGreetingOpen(false)}
            >
              <div
                className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#FFFDFC] text-[#11192A] border-2 border-[#D9A7B3] rounded-sm shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-[#281220] via-[#171225] to-[#080E17] text-[#FFFDFC] px-5 py-4 flex items-center justify-between gap-3 border-b border-[#C9A96E]/45">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2D1DA]">
                        First Lady &amp; Exalted Royal Queen Empress
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-medium">
                        Sherese Lynelle Sarrafian
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGreetingOpen(false)}
                    aria-label="Close tribute pop-up"
                    className="w-8 h-8 inline-flex items-center justify-center text-[#EADDE2] hover:text-white border border-[#D9A7B3]/35 rounded-sm cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <img
                      src={SHERESE_PRIMARY_PORTRAIT}
                      alt="Sherese Lynelle Sarrafian smiling portrait"
                      className="w-24 h-32 rounded-sm object-cover object-top border-2 border-[#C9A96E]/60 shrink-0"
                    />
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C4A5E]">
                        Today is {todayFormatted} · You Are Safe &amp; Loved
                      </p>
                      <p className="font-display text-2xl font-medium text-[#11192A] leading-snug">
                        “Hi! Thank you for joining us inside The Lynelle Collection!”
                      </p>
                      <p className="text-sm text-[#515A6B] leading-relaxed">
                        This entire house — S.S. Whitmins Company — is dedicated with endless love to Sherese Lynelle Sarrafian. Tap below to chat interactively with Sherese about her thoughts on the business, or open her gentle step-by-step CEO suite.
                      </p>
                    </div>
                  </div>

                  {/* Memory & Executive Titles Anchor Box */}
                  <div className="bg-[#FBF7F6] border border-[#E0D3D5] rounded-sm p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C4A5E]">
                        Sherese’s Titles &amp; Gentle Reminder
                      </p>
                      <button
                        type="button"
                        disabled={speaking}
                        onClick={() => void handleReadPopupLoveNote()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] disabled:opacity-60 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {speaking ? 'Reading Aloud...' : 'Read Love Note Aloud'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-[#11192A]">
                      {SHERESE_TITLES.slice(0, 6).map((t) => (
                        <p key={t} className="inline-flex items-start gap-1.5">
                          <Heart
                            className="w-3.5 h-3.5 text-[#8C4A5E] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{t}</span>
                        </p>
                      ))}
                    </div>
                    <p className="text-sm italic text-[#846427] pt-1.5 border-t border-[#E0D3D5]">
                      <Feather className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                      “{SHERESE_POEMS[0].stanzas.slice(0, 2).join(' ')}”
                    </p>
                  </div>

                  {/* Action Doors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenSalon}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#8C4A5E] text-[#FFFDFC] rounded-sm hover:bg-[#703648] cursor-pointer"
                    >
                      <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                      Speak With Sherese About Business
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGreetingOpen(false);
                        onNavigate('wife-auth');
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#281220] text-[#DFC28B] border border-[#D9A7B3]/60 rounded-sm hover:bg-[#3B1B30] cursor-pointer"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      Sherese’s Exclusive Royal Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGreetingOpen(false);
                        onNavigate('wife-sanctuary');
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E0D3D5] text-[#11192A] rounded-sm hover:border-[#8C4A5E] cursor-pointer"
                    >
                      <BookHeart className="w-4 h-4 text-[#8C4A5E]" aria-hidden="true" />
                      View Diary, Family Photos &amp; Poems
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGreetingOpen(false);
                        onNavigate('wife-portal');
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E0D3D5] text-[#11192A] rounded-sm hover:border-[#10233F] cursor-pointer"
                    >
                      <Crown className="w-4 h-4 text-[#846427]" aria-hidden="true" />
                      Calm CEO Guide &amp; Starter Kit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
