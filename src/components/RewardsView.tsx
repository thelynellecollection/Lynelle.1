import { Check } from 'lucide-react';
import type { MembershipPlan, MembershipPlanId, RewardVoucher, UserProfile } from '../types';
import { formatCurrency, getMemberTier } from '../utils/commerce';

interface RewardsViewProps {
  profile: UserProfile;
  plans: MembershipPlan[];
  vouchers: RewardVoucher[];
  appliedVoucher: RewardVoucher | null;
  onSelectPlan: (planId: MembershipPlanId) => Promise<void>;
  onTogglePref: (key: 'optInDeals' | 'optInEarlyAccess' | 'optInWorkshops') => Promise<void>;
  onRedeemVoucher: (voucher: RewardVoucher) => Promise<boolean>;
  feedback: string;
}

export function RewardsView({
  profile,
  plans,
  vouchers,
  appliedVoucher,
  onSelectPlan,
  onTogglePref,
  onRedeemVoucher,
  feedback,
}: RewardsViewProps) {
  const tier = getMemberTier(profile.points);

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium tracking-[0.08em] text-[#846427]">
            Rewards & Membership
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium text-[#0D1829] leading-tight">
            The S.S. Whitmins Rewards Card
          </h1>
          <p className="text-base text-[#4A576B] max-w-xl leading-relaxed">
            Earn points on every purchase and completed layaway, redeem house credits directly inside your shopping bag, and choose exactly which deals and workshop invitations you wish to receive.
          </p>
          {feedback && (
            <p role="status" className="text-sm text-[#1D5C4B] pt-1">
              {feedback}
            </p>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="bg-gradient-to-br from-[#080E17] via-[#0F1E35] to-[#132642] text-[#F7F2E7] p-7 md:p-9 rounded-sm border border-[#C9A96E]/45 flex flex-col justify-between min-h-[256px]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/assets/aistudio/ssw-crest.jpg"
                  alt="S.S. Whitmins crest"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-sm object-cover shrink-0"
                />
                <div>
                  <p className="font-display text-2xl tracking-wide text-[#F7F2E7]">
                    The Lynelle Collection
                  </p>
                  <p className="text-xs text-[#C7D0DE] mt-0.5">
                    S.S. Whitmins Company · {tier.name}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-[#DFC28B] capitalize">
                {profile.planId} plan
              </span>
            </div>

            <div className="my-8">
              <p className="text-xs text-[#B7C2D1] mb-1">Available balance</p>
              <p className="font-mono text-3xl md:text-4xl font-medium tabular-nums text-[#F7F2E7]">
                {profile.points.toLocaleString()} pts
              </p>
              {tier.nextThreshold && (
                <div className="mt-3">
                  <div className="h-1.5 w-full bg-[#E5E9F0]/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C9A96E]"
                      style={{ width: `${tier.progressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#C7D0DE] mt-1.5 tabular-nums">
                    {(tier.nextThreshold - profile.points).toLocaleString()} points to next circle
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-end justify-between gap-4 pt-4 border-t border-[#C9A96E]/25 text-xs">
              <div>
                <p className="text-[#9AA7BC]">Member</p>
                <p className="font-medium mt-0.5 text-[#F7F2E7]">{profile.displayName}</p>
              </div>
              <div className="text-right">
                <p className="text-[#9AA7BC]">Card ID</p>
                <p className="font-mono mt-0.5 tabular-nums text-[#DFC28B]">{profile.cardNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vouchers & Opt-In Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl font-medium text-[#0D1829] mb-2">
            Redeem Reward Credits
          </h2>
          <p className="text-sm text-[#4A576B] mb-5">
            Select a credit to deduct points and apply it immediately to your shopping bag.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {vouchers.map((voucher) => {
              const canAfford = profile.points >= voucher.pointCost;
              const isApplied = appliedVoucher?.id === voucher.id;
              return (
                <div
                  key={voucher.id}
                  className="bg-white border border-[#D4D8E2] rounded-sm p-5 flex flex-col"
                >
                  <p className="font-mono text-xl font-medium text-[#0D1829] tabular-nums">
                    {formatCurrency(voucher.discountAmount)}
                  </p>
                  <p className="text-sm font-medium text-[#0D1829] mt-1">
                    {voucher.label}
                  </p>
                  <p className="text-xs text-[#4A576B] mt-1 mb-5 tabular-nums">
                    {voucher.pointCost.toLocaleString()} pts
                  </p>
                  <button
                    type="button"
                    disabled={!canAfford || isApplied}
                    onClick={() => void onRedeemVoucher(voucher)}
                    className="mt-auto py-2 px-3 text-xs font-medium rounded-sm border border-[#10233F] text-[#10233F] hover:bg-[#10233F] hover:text-[#F7F7F9] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isApplied ? 'Applied to bag' : canAfford ? 'Redeem credit' : 'Need more pts'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-3xl font-medium text-[#0D1829] mb-2">
            Opt-In Deals & Perks
          </h2>
          <p className="text-sm text-[#4A576B] mb-5">
            Adjust what your rewards card notifies you about. Change anytime.
          </p>
          <div className="bg-white border border-[#D4D8E2] rounded-sm divide-y divide-[#ECEEF2]">
            {(
              [
                {
                  key: 'optInDeals',
                  title: 'Seasonal deals & private reductions',
                  desc: 'Receive occasional subscriber pricing on small-batch releases.',
                },
                {
                  key: 'optInEarlyAccess',
                  title: 'Early kiln & fragrance previews',
                  desc: '48-hour head start before limited runs open publicly.',
                },
                {
                  key: 'optInWorkshops',
                  title: 'Workshops & giveaway alerts',
                  desc: 'Reminders for new studio dates and seasonal prize drawings.',
                },
              ] as const
            ).map((item) => {
              const checked = profile[item.key];
              return (
                <div
                  key={item.key}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0D1829]">{item.title}</p>
                    <p className="text-xs text-[#4A576B] mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.title}
                    onClick={() => void onTogglePref(item.key)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      checked ? 'bg-[#10233F]' : 'bg-[#D4D8E2]'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 bg-white rounded-full transition-transform ${
                        checked ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Membership Price Plans */}
      <div>
        <div className="max-w-xl mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-medium text-[#0D1829] mb-2">
            Membership Price Plans
          </h2>
          <p className="text-sm text-[#4A576B]">
            Upgrade your points multiplier, giveaway entry count, and shipping benefits anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrent = profile.planId === plan.id;
            return (
              <article
                key={plan.id}
                className={`p-6 rounded-sm border flex flex-col ${
                  isCurrent
                    ? 'bg-white border-[#10233F]'
                    : 'bg-white border-[#D4D8E2]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                    {plan.name}
                  </h3>
                  <span className="font-mono text-lg font-medium text-[#0D1829] tabular-nums">
                    {plan.monthlyPrice === 0 ? 'Free' : `${formatCurrency(plan.monthlyPrice)}/mo`}
                  </span>
                </div>
                <p className="text-sm text-[#4A576B] mb-6">{plan.summary}</p>
                <ul className="space-y-2.5 text-sm text-[#0D1829] mb-8 flex-1">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#846427] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => void onSelectPlan(plan.id)}
                  className={`w-full py-2.5 px-4 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#ECEEF2] text-[#4A576B] cursor-default'
                      : 'bg-[#10233F] text-[#F7F7F9] hover:bg-[#091528]'
                  }`}
                >
                  {isCurrent ? 'Current plan' : `Switch to ${plan.name}`}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
