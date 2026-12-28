import { Crown, Flame, Lock, LogOut, ShieldAlert, ShieldCheck, TrendingUp } from 'lucide-react';
import { SHERESE_GALA_PORTRAIT } from '../data/shereseMedia';
import type { ViewRoute } from '../types';

interface LadyBossAuthViewProps {
  brandName: string;
  isSignedIn: boolean;
  isOwnerAdmin: boolean;
  userEmail: string;
  authBusy: boolean;
  authError: string;
  onGoogleBossSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

export function LadyBossAuthView({
  brandName,
  isSignedIn,
  isOwnerAdmin,
  userEmail,
  authBusy,
  authError,
  onGoogleBossSignIn,
  onSignOut,
  onNavigate,
}: LadyBossAuthViewProps) {
  return (
    <section className="max-w-[1040px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-6">
      <div className="bg-gradient-to-br from-[#1A0B0F] via-[#0F1728] to-[#080E17] text-[#FFFDFC] border-2 border-[#C9A96E]/75 rounded-sm overflow-hidden shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-[#C9A96E]/35 flex flex-col justify-between gap-5 bg-[#12090D]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/ssw-crest.jpg"
                  alt="S.S. Whitmins Founder Crest"
                  className="w-14 h-14 rounded-sm object-cover border border-[#C9A96E]"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC28B]">
                    Architect &amp; Majority Founder
                  </p>
                  <p className="font-display text-2xl text-[#FFFDFC]">
                    The Lady Boss Vault
                  </p>
                </div>
              </div>
              <p className="font-display italic text-xl text-[#F2D1DA] leading-relaxed">
                “Built from a Google AI Studio subscription to a live luxury empire — bold ambition, old-school aristocratic taste, and unstoppable ownership.”
              </p>
            </div>

            <div className="rounded-sm overflow-hidden border border-[#C9A96E]/45 aspect-[4/3]">
              <img
                src={SHERESE_GALA_PORTRAIT}
                alt="Evening estate crest dedicated to our empire"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 p-6 md:p-10 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC28B]">
                <Flame className="w-4 h-4 text-[#D9A7B3]" aria-hidden="true" />
                Lady Boss’s Master Login Portal · {brandName}
              </p>
              <h1 className="font-display text-3xl md:text-5xl font-medium text-[#FFFDFC] leading-tight">
                Founder &amp; Lady Boss Master Access
              </h1>
              <p className="text-base text-[#EADDE2] leading-relaxed">
                Unapologetically driven. Rooted in old-school aristocratic heritage with fierce modern command. Sign in here to access your Future Wealth &amp; Tech Intelligence Desk, the complete &ldquo;Built From the Floor Up&rdquo; Founder Chronicle, capital strategy tools, and every executive switch across S.S. Whitmins Company.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#F5EFE2] bg-[#101829]/85 border border-[#C9A96E]/35 rounded-sm p-4">
                <p className="inline-flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#DFC28B] shrink-0" aria-hidden="true" />
                  Investment &amp; Capital Research
                </p>
                <p className="inline-flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#D9A7B3] shrink-0" aria-hidden="true" />
                  Industry Tech &amp; AI Gears Briefing
                </p>
              </div>
            </div>

            {authError && (
              <p
                role="alert"
                className="text-sm text-[#F2A6A6] bg-[#2D1418] border border-[#6E2C34] px-4 py-3 rounded-sm"
              >
                {authError}
              </p>
            )}

            {isOwnerAdmin ? (
              <div className="p-5 bg-[#121D33] border border-[#C9A96E]/55 rounded-sm space-y-4">
                <p className="text-sm font-semibold text-[#DFC28B] inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Lady Boss Master Authority Verified ({userEmail})
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('lady-boss-portal')}
                    className="px-6 py-3.5 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] cursor-pointer inline-flex items-center gap-2"
                  >
                    <Flame className="w-4 h-4" aria-hidden="true" />
                    Enter Lady Boss Command Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('owner-studio')}
                    className="px-5 py-3.5 text-sm font-semibold border border-[#D9A7B3] text-[#F2D1DA] rounded-sm hover:bg-[#281220] cursor-pointer"
                  >
                    Open Full Store &amp; Books OS
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('wife-portal')}
                    className="px-4 py-3.5 text-sm border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#1A2945] cursor-pointer"
                  >
                    Visit Sherese’s Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm border border-[#2D4569] text-[#CBD3DF] rounded-sm hover:bg-[#13233A] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : isSignedIn ? (
              <div className="p-5 bg-[#2A151B] border border-[#7A3542] rounded-sm space-y-4">
                <p className="text-sm font-semibold text-[#F5B4B4] inline-flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  Master Founder Clearance Required ({userEmail})
                </p>
                <p className="text-sm text-[#E5CFD2] leading-relaxed">
                  Only the verified Lady Boss Owner Google account holds Master Capital &amp; Founder keys. Switch to the Founder account or visit Sherese’s Corner if signing in as First Lady.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="px-5 py-3 text-sm font-semibold bg-[#F7F2E7] text-[#080E17] rounded-sm cursor-pointer"
                  >
                    Sign Out &amp; Switch Account
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('wife-auth')}
                    className="px-4 py-3 text-sm font-medium border border-[#D9A7B3]/60 text-[#F2D1DA] rounded-sm cursor-pointer"
                  >
                    Go to Sherese’s Royal Login
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onGoogleBossSignIn()}
                  className="w-full sm:w-auto px-7 py-4 text-base font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2.5"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  {authBusy
                    ? 'Unlocking Empire Suite...'
                    : 'Lady Boss Master Sign In · Google Vault'}
                </button>
                <p className="text-xs text-[#CBD3DF]">
                  Exclusively for the Founder &amp; Lady Boss of S.S. Whitmins Company.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
