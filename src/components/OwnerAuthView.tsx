import { Lock, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ViewRoute } from '../types';

interface OwnerAuthViewProps {
  brandName: string;
  isSignedIn: boolean;
  isOwnerAdmin: boolean;
  userEmail: string;
  authBusy: boolean;
  authError: string;
  onGoogleOwnerSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

export function OwnerAuthView({
  brandName,
  isSignedIn,
  isOwnerAdmin,
  userEmail,
  authBusy,
  authError,
  onGoogleOwnerSignIn,
  onSignOut,
  onNavigate,
}: OwnerAuthViewProps) {
  return (
    <section className="max-w-[760px] mx-auto px-5 md:px-8 py-14 md:py-20 space-y-6">
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/50 rounded-sm p-8 md:p-12 space-y-6">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/ssw-crest.jpg"
            alt="S.S. Whitmins crest"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-sm object-cover"
          />
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Private Owner Vault · Separate Portal
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-medium">
              Owner Studio Sign In
            </h1>
          </div>
        </div>

        <p className="text-sm text-[#CBD3DF] leading-relaxed">
          This sign-in page is reserved exclusively for the verified owner of {brandName}. It is completely separated from customer subscriptions and employee accounts.
        </p>

        {authError && (
          <p
            role="alert"
            className="text-xs text-[#F2A6A6] bg-[#2D1418] border border-[#6E2C34] px-4 py-3 rounded-sm"
          >
            {authError}
          </p>
        )}

        {isOwnerAdmin ? (
          <div className="p-5 bg-[#10233F] border border-[#C9A96E]/45 rounded-sm space-y-4">
            <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Verified Owner Session Active ({userEmail})
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('owner-studio')}
                className="px-6 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                Enter Owner Studio
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-medium border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#13233A] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        ) : isSignedIn ? (
          <div className="p-5 bg-[#2A151B] border border-[#7A3542] rounded-sm space-y-4">
            <p className="text-xs font-medium text-[#F5B4B4] inline-flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              Access Denied for {userEmail}
            </p>
            <p className="text-xs text-[#E5CFD2] leading-relaxed">
              This Google account does not have Owner privileges. Sign out to switch to the verified Owner Google account, or return to the customer storefront.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="px-5 py-2.5 text-xs font-semibold bg-[#F7F2E7] text-[#080E17] rounded-sm cursor-pointer"
              >
                Sign Out & Switch Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-4 py-2.5 text-xs font-medium border border-[#7A3542] text-[#F5D6D6] rounded-sm cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void onGoogleOwnerSignIn()}
              className="px-6 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
            >
              {authBusy ? 'Verifying Owner...' : 'Owner Sign In with Google'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-xs text-[#CBD3DF] border-b border-[#CBD3DF]/40 pb-0.5 hover:text-[#F7F2E7] cursor-pointer"
            >
              Back to storefront
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
