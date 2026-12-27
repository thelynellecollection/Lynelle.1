import { useState } from 'react';
import { Check, Lock, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../data/seedData';
import type {
  CustomerSubscriptionRecord,
  CustomerSubscriptionStatus,
  MembershipPlanId,
  ViewRoute,
} from '../types';

interface CustomerAuthViewProps {
  brandName: string;
  isSignedIn: boolean;
  userEmail: string;
  userDisplayName: string;
  subscription: CustomerSubscriptionRecord | null;
  authBusy: boolean;
  authError: string;
  gatedReason?: string;
  onGoogleCustomerSignUp: (planId: MembershipPlanId, marketingOptIn: boolean) => Promise<void>;
  onGoogleCustomerSignIn: () => Promise<void>;
  onUpdateSubscription: (
    planId: MembershipPlanId,
    status: CustomerSubscriptionStatus,
    marketingOptIn: boolean
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

export function CustomerAuthView({
  brandName,
  isSignedIn,
  userEmail,
  userDisplayName,
  subscription,
  authBusy,
  authError,
  gatedReason,
  onGoogleCustomerSignUp,
  onGoogleCustomerSignIn,
  onUpdateSubscription,
  onSignOut,
  onNavigate,
}: CustomerAuthViewProps) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlanId>(
    subscription?.planId ?? 'collector'
  );
  const [marketingOptIn, setMarketingOptIn] = useState<boolean>(
    subscription?.marketingOptIn ?? true
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const isActiveSubscriber = isSignedIn && subscription?.status === 'active';

  const handlePlanSubmit = async (status: CustomerSubscriptionStatus = 'active') => {
    setNotice('');
    setSaving(true);
    try {
      await onUpdateSubscription(selectedPlan, status, marketingOptIn);
      setNotice(
        status === 'active'
          ? `Your ${selectedPlan.toUpperCase()} subscription is active.`
          : `Your subscription status is now ${status}.`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[1160px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-7 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Customer Portal · Google Sign-In & Subscription Required
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium leading-tight">
            {isActiveSubscriber
              ? `Welcome back, ${subscription.displayName}`
              : `Join ${brandName}`}
          </h1>
          <p className="text-sm text-[#CBD3DF] leading-relaxed max-w-2xl">
            Every customer signs up and signs in strictly with a verified Google account and an active subscription tier to unlock the full catalog, gift shop, layaway reservations, rewards card, and member account.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-3 items-start lg:items-end">
          <img
            src="/assets/aistudio/ssw-crest.jpg"
            alt="S.S. Whitmins crest"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-sm object-cover border border-[#C9A96E]/40"
          />
          {isSignedIn && (
            <p className="text-xs text-[#DFC28B] break-all">
              Signed in as {userEmail || userDisplayName}
            </p>
          )}
        </div>
      </div>

      {gatedReason && !isActiveSubscriber && (
        <div
          role="status"
          className="bg-[#FFF9EC] border border-[#C9A96E] rounded-sm px-5 py-4 text-sm text-[#5C4518]"
        >
          {gatedReason}
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="bg-[#FDF2F2] border border-[#E6B8B8] rounded-sm px-5 py-3.5 text-sm text-[#9B2C2C]"
        >
          {authError}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="bg-[#EEF7F3] border border-[#B7DBC9] rounded-sm px-5 py-3.5 text-sm text-[#1D5C4B]"
        >
          {notice}
        </div>
      )}

      {!isActiveSubscriber ? (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4D8E2] pb-4">
            <div className="inline-flex p-1 bg-[#ECEEF2] rounded-sm">
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`px-5 py-2 text-xs font-semibold rounded-sm cursor-pointer transition-colors ${
                  mode === 'signup'
                    ? 'bg-[#10233F] text-[#F7F7F9]'
                    : 'text-[#4A576B] hover:text-[#0D1829]'
                }`}
              >
                Customer Sign Up & Subscribe
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-5 py-2 text-xs font-semibold rounded-sm cursor-pointer transition-colors ${
                  mode === 'login'
                    ? 'bg-[#10233F] text-[#F7F7F9]'
                    : 'text-[#4A576B] hover:text-[#0D1829]'
                }`}
              >
                Returning Customer Log In
              </button>
            </div>

            <span className="text-xs text-[#4A576B] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D5C4B]" aria-hidden="true" />
              Verified Google account only
            </span>
          </div>

          {mode === 'login' ? (
            <div className="bg-white border border-[#D4D8E2] rounded-sm p-8 max-w-xl space-y-5">
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Sign in with your Google Account
              </h2>
              <p className="text-sm text-[#4A576B] leading-relaxed">
                Already subscribed? Sign in with the exact Google account tied to your membership to access the catalog, your orders, layaway plans, and saved payment vault.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onGoogleCustomerSignIn()}
                  className="px-6 py-3 text-sm font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
                >
                  {authBusy ? 'Connecting to Google...' : 'Log In with Google'}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="px-5 py-3 text-sm font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                >
                  Need a Subscription?
                </button>
              </div>
              {isSignedIn && (
                <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-3 text-xs text-[#4A576B]">
                  <span>
                    Signed in as <strong>{userEmail}</strong> (no active subscription yet).
                  </span>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="text-[#9B2C2C] hover:underline cursor-pointer shrink-0"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {MEMBERSHIP_PLANS.map((plan) => {
                  const active = selectedPlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`text-left p-6 rounded-sm border transition-colors cursor-pointer flex flex-col justify-between gap-5 ${
                        active
                          ? 'bg-[#080E17] text-[#F7F2E7] border-[#C9A96E]'
                          : 'bg-white text-[#0D1829] border-[#D4D8E2] hover:border-[#C9A96E]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold tracking-[0.08em] uppercase ${
                              active ? 'text-[#DFC28B]' : 'text-[#846427]'
                            }`}
                          >
                            {plan.name}
                          </span>
                          {active && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#DFC28B]">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="font-display text-3xl font-medium tabular-nums">
                          {plan.monthlyPrice === 0 ? 'Free' : `$${plan.monthlyPrice}/mo`}
                        </p>
                        <p
                          className={`text-xs leading-relaxed ${
                            active ? 'text-[#CBD3DF]' : 'text-[#4A576B]'
                          }`}
                        >
                          {plan.summary}
                        </p>
                        <ul className="space-y-2 pt-2">
                          {plan.perks.map((perk) => (
                            <li
                              key={perk}
                              className={`text-xs flex items-start gap-2 ${
                                active ? 'text-[#E5E9F0]' : 'text-[#2D3B4F]'
                              }`}
                            >
                              <Sparkles
                                className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                  active ? 'text-[#DFC28B]' : 'text-[#846427]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          active ? 'text-[#DFC28B]' : 'text-[#4A576B]'
                        }`}
                      >
                        {plan.pointsMultiplier}× rewards points on orders
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <label className="inline-flex items-start gap-3 text-xs text-[#4A576B] max-w-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#10233F]"
                  />
                  <span>
                    Send me private release drops, seasonal giveaway invites, and member deals to my verified Google email.
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onGoogleCustomerSignUp(selectedPlan, marketingOptIn)}
                    className="px-6 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
                  >
                    {authBusy
                      ? 'Verifying Google...'
                      : `Sign Up & Subscribe (${selectedPlan.toUpperCase()})`}
                  </button>
                  {isSignedIn && (
                    <button
                      type="button"
                      onClick={() => void onSignOut()}
                      className="px-4 py-3 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] rounded-sm hover:text-[#0D1829] cursor-pointer"
                    >
                      Use Different Google Account
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4">
              <div>
                <p className="text-xs font-medium text-[#1D5C4B] uppercase tracking-[0.08em]">
                  Active Google Subscription
                </p>
                <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                  {subscription.planId.toUpperCase()} Membership Tier
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="px-4 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                Enter Catalog
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MEMBERSHIP_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`p-4 text-left rounded-sm border cursor-pointer ${
                    selectedPlan === plan.id
                      ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                      : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2]'
                  }`}
                >
                  <p className="text-xs font-semibold">{plan.name}</p>
                  <p className="text-xs opacity-80 mt-1">
                    {plan.monthlyPrice === 0 ? 'Free' : `$${plan.monthlyPrice}/mo`}
                  </p>
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-[#4A576B] cursor-pointer">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="accent-[#10233F]"
              />
              Opt in to private member deals and early release invitations
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handlePlanSubmit('active')}
                className="px-5 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Plan Changes'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handlePlanSubmit('paused')}
                className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] rounded-sm hover:text-[#0D1829] cursor-pointer"
              >
                Pause Subscription
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-7 space-y-5">
            <h3 className="font-display text-xl font-medium text-[#0D1829]">
              Verified Customer Details
            </h3>
            <dl className="divide-y divide-[#ECEEF2] text-xs">
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#4A576B]">Name</dt>
                <dd className="font-medium text-[#0D1829]">{subscription.displayName}</dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#4A576B]">Google Email</dt>
                <dd className="font-mono text-[#0D1829] break-all">{subscription.email}</dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#4A576B]">Status</dt>
                <dd className="font-medium text-[#1D5C4B] uppercase">{subscription.status}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                Go to My Account
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] rounded-sm hover:text-[#0D1829] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
