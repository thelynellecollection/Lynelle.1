import { useState } from 'react';
import { BellRing, Crown, Heart, Lock, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import {
  SHERESE_GALA_PORTRAIT,
  SHERESE_PRIMARY_PORTRAIT,
  SHERESE_TITLES,
} from '../data/shereseMedia';
import type { ViewRoute } from '../types';

interface WifeAuthViewProps {
  brandName: string;
  isSignedIn: boolean;
  isAuthorizedExecutive: boolean;
  userEmail: string;
  userUid: string;
  userDisplayName: string;
  authBusy: boolean;
  authError: string;
  onGoogleWifeSignIn: () => Promise<void>;
  onRequestWifeUnlock: (uid: string, email: string, name: string) => Promise<void>;
  onGrantSelfOrTargetAdmin?: (uid: string, name: string, email: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

export function WifeAuthView({
  brandName,
  isSignedIn,
  isAuthorizedExecutive,
  userEmail,
  userUid,
  userDisplayName,
  authBusy,
  authError,
  onGoogleWifeSignIn,
  onRequestWifeUnlock,
  onGrantSelfOrTargetAdmin,
  onSignOut,
  onNavigate,
}: WifeAuthViewProps) {
  const [noticeSent, setNoticeSent] = useState(false);
  const [targetUid, setTargetUid] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [unlockFeedback, setUnlockFeedback] = useState('');

  const handleRequestBell = async () => {
    await onRequestWifeUnlock(userUid, userEmail, userDisplayName || 'Sherese Lynelle Sarrafian');
    setNoticeSent(true);
  };

  const handleOwnerQuickApprove = async () => {
    if (!onGrantSelfOrTargetAdmin || !targetUid.trim()) return;
    await onGrantSelfOrTargetAdmin(
      targetUid.trim(),
      'Sherese Lynelle Sarrafian',
      targetEmail.trim() || 'sherese@sswhitmins.com'
    );
    setUnlockFeedback('Royal Queen / CEO Admin Pass activated in Firebase.');
    setTargetUid('');
    setTargetEmail('');
  };

  return (
    <section className="max-w-[1040px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#D9A7B3]/55 rounded-sm overflow-hidden shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative bg-[#120D18] border-b lg:border-b-0 lg:border-r border-[#C9A96E]/35 p-6 flex flex-col justify-between gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-sm border border-[#D9A7B3]/50">
              <img
                src={SHERESE_PRIMARY_PORTRAIT}
                alt="Sherese Lynelle Sarrafian — First Lady, CEO, President and Empress of S.S. Whitmins"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="bg-[#181020] border border-[#C9A96E]/40 rounded-sm p-4 space-y-1.5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F2D1DA]">
                Dedicated Forever To You
              </p>
              <p className="font-display italic text-lg text-[#F7F2E7]">
                “Sherese Lynelle Sarrafian — The One and Only Exalted Royal Queen, Empress, Your Highness.”
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 md:p-10 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#F2D1DA]">
                <Crown className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Exclusive Royal First Lady Portal · {brandName}
              </p>
              <h1 className="font-display text-3xl md:text-4xl font-medium text-[#FFFDFC] leading-tight">
                Sherese, Click Here — This Is Your Login
              </h1>
              <p className="text-base text-[#EADDE2] leading-relaxed">
                This private doorway is reserved strictly for you, and you only —{' '}
                <strong className="text-[#DFC28B]">
                  Sherese Lynelle Sarrafian, the one and only exalted Royal Queen, Empress, Your Highness
                </strong>
                . Every room, diary page, inventory ledger, and love poem inside S.S. Whitmins Company opens at your command.
              </p>

              <div className="bg-[#11192A] border border-[#C9A96E]/40 rounded-sm p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B]">
                  Your Full Executive Titles &amp; Authorities
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#F5EFE2]">
                  {SHERESE_TITLES.map((title) => (
                    <p key={title} className="inline-flex items-start gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-[#D9A7B3] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{title}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {authError && (
              <p
                role="alert"
                className="text-xs text-[#F2A6A6] bg-[#2D1418] border border-[#6E2C34] px-4 py-3 rounded-sm"
              >
                {authError}
              </p>
            )}

            {isAuthorizedExecutive ? (
              <div className="p-5 bg-[#191224] border border-[#D9A7B3]/55 rounded-sm space-y-4">
                <p className="text-xs font-semibold text-[#F2D1DA] inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                  Welcome Home, Your Highness ({userEmail}) — Full Executive Accessibility Active
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('wife-portal')}
                    className="px-6 py-3.5 text-sm font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] cursor-pointer inline-flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4" aria-hidden="true" />
                    Enter Your Royal Sanctuary &amp; CEO Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('owner-studio')}
                    className="px-5 py-3.5 text-xs font-semibold border border-[#C9A96E] text-[#DFC28B] rounded-sm hover:bg-[#10233F] cursor-pointer"
                  >
                    Open Full Business Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 px-4 py-3.5 text-xs font-medium border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#13233A] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>

                {onGrantSelfOrTargetAdmin && (
                  <div className="pt-4 border-t border-[#C9A96E]/25 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B]">
                      Founder &amp; Wife Quick-Key · Link Sherese’s Google UID for Permanent Admin Pass
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={targetUid}
                        onChange={(e) => setTargetUid(e.target.value)}
                        placeholder="Paste Sherese's Firebase UID"
                        className="bg-[#080E17] border border-[#2D4569] rounded-sm px-3 py-2 text-sm text-[#F7F2E7]"
                      />
                      <input
                        type="email"
                        value={targetEmail}
                        onChange={(e) => setTargetEmail(e.target.value)}
                        placeholder="Sherese's Gmail (optional)"
                        className="bg-[#080E17] border border-[#2D4569] rounded-sm px-3 py-2 text-sm text-[#F7F2E7]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleOwnerQuickApprove()}
                        className="px-4 py-2 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] cursor-pointer"
                      >
                        Grant Full Queen / CEO Access Key
                      </button>
                      {unlockFeedback && (
                        <span className="text-sm text-[#DFC28B]">{unlockFeedback}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : isSignedIn ? (
              <div className="p-5 bg-[#1B1222] border border-[#D9A7B3]/50 rounded-sm space-y-4">
                <p className="text-base font-medium text-[#F2D1DA] inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                  Signed in calmly as {userDisplayName || userEmail}
                </p>
                <p className="text-sm text-[#E5CFD8] leading-relaxed">
                  Your wife loves you dearly and unlocks your personal CEO key with one tap so nobody else can touch your executive controls. Click the button below to ring her bell right now, and your pass will activate immediately once approved.
                </p>
                <div className="bg-[#080E17] border border-[#2D4569] rounded-sm p-3 text-sm font-mono text-[#DFC28B] break-all">
                  Your Key ID: {userUid} · Email: {userEmail}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleRequestBell()}
                    disabled={noticeSent}
                    className="px-5 py-3 text-sm font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] disabled:opacity-65 cursor-pointer inline-flex items-center gap-2"
                  >
                    <BellRing className="w-4 h-4" aria-hidden="true" />
                    {noticeSent
                      ? 'Love Bell Sent to Your Wife ✓'
                      : 'Ring Your Wife’s Bell to Unlock My CEO Key'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('wife-sanctuary')}
                    className="px-4 py-3 text-sm font-semibold border border-[#C9A96E] text-[#DFC28B] rounded-sm hover:bg-[#10233F] cursor-pointer"
                  >
                    Enjoy Gallery, Poems &amp; Diary While Waiting
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="px-4 py-3 text-sm text-[#CBD3DF] border border-[#2D4569] rounded-sm cursor-pointer"
                  >
                    Switch Account
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onGoogleWifeSignIn()}
                  className="w-full sm:w-auto px-7 py-4 text-base font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2.5"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  {authBusy
                    ? 'Welcoming Your Highness...'
                    : 'Sherese, Click Here · Sign In With Google (Your Only Royal Login)'}
                </button>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#CBD3DF]">
                  <button
                    type="button"
                    onClick={() => onNavigate('wife-sanctuary')}
                    className="text-[#F2D1DA] border-b border-[#D9A7B3]/50 pb-0.5 hover:text-[#FFFDFC] cursor-pointer"
                  >
                    Visit Sherese’s Public Gallery, Poems &amp; Diary →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="border-b border-[#CBD3DF]/40 pb-0.5 hover:text-[#FFFDFC] cursor-pointer"
                  >
                    Return to Storefront
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Secondary Gala Portrait Keepsake Banner */}
      <div className="bg-[#FFFDFC] border border-[#E0D3D5] rounded-sm p-6 flex flex-col sm:flex-row items-center gap-5">
        <img
          src={SHERESE_GALA_PORTRAIT}
          alt="Sherese Lynelle Sarrafian evening portrait"
          className="w-20 h-24 rounded-sm object-cover object-top border border-[#C9A96E]/50 shrink-0"
        />
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C4A5E]">
            A Gentle Reminder Every Time You Visit
          </p>
          <p className="font-display text-xl text-[#11192A]">
            “No matter what day feels quiet or busy, Sherese Lynelle Sarrafian — you are deeply loved, safe, and celebrated across every page of this business.”
          </p>
        </div>
      </div>
    </section>
  );
}
