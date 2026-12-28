import { useState } from 'react';
import { Check, Crown, PauseCircle, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import type {
  CustomerSubscriptionRecord,
  CustomerSubscriptionStatus,
  EmployeeAccessTier,
  EmployeeAccountRecord,
  EmployeeStatus,
  MembershipPlanId,
} from '../../types';

interface TeamAndSubscribersPanelProps {
  customerSubscriptions: CustomerSubscriptionRecord[];
  employees: EmployeeAccountRecord[];
  onUpdateCustomerSubStatus: (
    uid: string,
    status: CustomerSubscriptionStatus
  ) => Promise<void>;
  onUpdateCustomerSubPlan: (
    uid: string,
    planId: MembershipPlanId
  ) => Promise<void>;
  onDeleteCustomerSub: (uid: string) => Promise<void>;
  onUpdateEmployeeAccess: (
    uid: string,
    patch: Partial<Pick<EmployeeAccountRecord, 'status' | 'accessTier' | 'ownerNote'>>
  ) => Promise<void>;
  onDeleteEmployee: (uid: string) => Promise<void>;
  onGrantAdminAccess?: (uid: string, displayName: string, email: string) => Promise<void>;
  onOpenHiringCenter?: () => void;
}

const PASS_LABELS: Record<EmployeeAccessTier, string> = {
  associate_pass: 'Associate Pass',
  lead_pass: 'Lead Pass',
  training_pass: 'Training Pass',
};

export function TeamAndSubscribersPanel({
  customerSubscriptions,
  employees,
  onUpdateCustomerSubStatus,
  onUpdateCustomerSubPlan,
  onDeleteCustomerSub,
  onUpdateEmployeeAccess,
  onDeleteEmployee,
  onGrantAdminAccess,
  onOpenHiringCenter,
}: TeamAndSubscribersPanelProps) {
  const [royalUid, setRoyalUid] = useState('');
  const [royalEmail, setRoyalEmail] = useState('');
  const [royalMsg, setRoyalMsg] = useState('');
  const pendingEmployees = employees.filter((e) => e.status === 'pending').length;
  const activeCustomers = customerSubscriptions.filter((c) => c.status === 'active').length;

  return (
    <div className="space-y-10">
      {onGrantAdminAccess && (
        <div className="bg-gradient-to-r from-[#281220] via-[#13192D] to-[#080E17] text-[#FFFDFC] border border-[#D9A7B3]/70 rounded-sm p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F2D1DA]">
                <Crown className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Owner’s Wife · Full CEO / President / Manager Access Key
              </p>
              <h3 className="font-display text-2xl font-medium">
                Approve Sherese Lynelle Sarrafian for 100% Executive Accessibility
              </h3>
              <p className="text-xs text-[#EADDE2] leading-relaxed max-w-3xl">
                After Sherese clicks her royal login and sends her entrance bell, paste her Key ID (UID) below to grant her full Admin privileges as CEO, President, Manager, Store Secretary, Personal Assistant, and Co-Owner across every screen.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={royalUid}
              onChange={(e) => setRoyalUid(e.target.value)}
              placeholder="Paste Sherese's Firebase UID"
              className="bg-[#080E17] border border-[#D9A7B3]/45 rounded-sm px-3 py-2 text-xs text-[#FFFDFC]"
            />
            <input
              type="email"
              value={royalEmail}
              onChange={(e) => setRoyalEmail(e.target.value)}
              placeholder="Sherese Gmail (optional)"
              className="bg-[#080E17] border border-[#D9A7B3]/45 rounded-sm px-3 py-2 text-xs text-[#FFFDFC]"
            />
            <button
              type="button"
              disabled={!royalUid.trim()}
              onClick={async () => {
                await onGrantAdminAccess(
                  royalUid.trim(),
                  'Sherese Lynelle Sarrafian',
                  royalEmail.trim() || 'sherese@sswhitmins.com'
                );
                setRoyalMsg('Full Queen / CEO Admin Pass activated in Firebase ✓');
                setRoyalUid('');
                setRoyalEmail('');
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#D9A7B3] text-[#110B14] rounded-sm hover:bg-[#EADDE2] disabled:opacity-50 cursor-pointer"
            >
              Activate Her Full CEO Pass
            </button>
          </div>
          {royalMsg && <p className="text-xs text-[#DFC28B]">{royalMsg}</p>}
        </div>
      )}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Google-Only Portal Separation Active
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium">
            Customer Subscribers & Employee Team Access
          </h2>
          <p className="text-xs text-[#CBD3DF] leading-relaxed">
            Customers must subscribe with a verified Google account to access the member storefront and can never see employee or owner tools. Employees sign up on their own separate Google page and stay locked as <strong>Pending</strong> until you approve them below.
          </p>
          {onOpenHiringCenter && (
            <button
              type="button"
              onClick={onOpenHiringCenter}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
            >
              Open Hiring, Help-Wanted Ads &amp; AI Interviews →
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0 text-center">
          <div className="bg-[#10233F] border border-[#2D4569] rounded-sm px-5 py-3">
            <p className="font-mono text-2xl text-[#DFC28B] tabular-nums">{activeCustomers}</p>
            <p className="text-[11px] text-[#CBD3DF]">Active Subscribers</p>
          </div>
          <div className="bg-[#10233F] border border-[#2D4569] rounded-sm px-5 py-3">
            <p className="font-mono text-2xl text-[#DFC28B] tabular-nums">{pendingEmployees}</p>
            <p className="text-[11px] text-[#CBD3DF]">Pending Staff</p>
          </div>
        </div>
      </div>

      {/* Employee Access Approvals */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#846427]" aria-hidden="true" />
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Employee Google Sign-Ups & Approvals
            </h3>
          </div>
          {onOpenHiringCenter && (
            <button
              type="button"
              onClick={onOpenHiringCenter}
              className="text-xs font-semibold text-[#10233F] border-b border-[#10233F] self-start cursor-pointer"
            >
              Post Help-Wanted Ads / Review AI Interviews →
            </button>
          )}
        </div>
        {employees.length === 0 ? (
          <p className="text-sm text-[#4A576B]">
            No employees have signed up on the separate Employee Portal yet.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEF2]">
            {employees.map((emp) => (
              <div
                key={emp.uid}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#0D1829]">
                    {emp.displayName}{' '}
                    <span className="text-xs font-normal text-[#4A576B]">({emp.email})</span>
                  </p>
                  <p className="text-xs text-[#4A576B]">
                    {emp.department} · {emp.requestedRole} ·{' '}
                    <strong
                      className={
                        emp.status === 'active'
                          ? 'text-[#1D5C4B]'
                          : emp.status === 'pending'
                          ? 'text-[#846427]'
                          : 'text-[#9B2C2C]'
                      }
                    >
                      {emp.status.toUpperCase()}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Access pass for ${emp.displayName}`}
                    value={emp.accessTier}
                    onChange={(e) =>
                      void onUpdateEmployeeAccess(emp.uid, {
                        accessTier: e.target.value as EmployeeAccessTier,
                      })
                    }
                    className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs"
                  >
                    {(Object.keys(PASS_LABELS) as EmployeeAccessTier[]).map((tier) => (
                      <option key={tier} value={tier}>
                        {PASS_LABELS[tier]}
                      </option>
                    ))}
                  </select>

                  {emp.status !== 'active' && (
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateEmployeeAccess(emp.uid, {
                          status: 'active' as EmployeeStatus,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Approve
                    </button>
                  )}

                  {emp.status === 'active' && (
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateEmployeeAccess(emp.uid, {
                          status: 'suspended' as EmployeeStatus,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#D4D8E2] text-[#846427] rounded-sm hover:bg-[#FFF9EC] cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Suspend
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={`Remove employee ${emp.displayName}`}
                    onClick={() => void onDeleteEmployee(emp.uid)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D4D8E2] text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Google Subscribers */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#846427]" aria-hidden="true" />
          <h3 className="font-display text-2xl font-medium text-[#0D1829]">
            Customer Google Subscribers
          </h3>
        </div>
        {customerSubscriptions.length === 0 ? (
          <p className="text-sm text-[#4A576B]">
            No customers have subscribed with a Google account yet.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEF2]">
            {customerSubscriptions.map((sub) => (
              <div
                key={sub.uid}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#0D1829]">
                    {sub.displayName}{' '}
                    <span className="text-xs font-normal text-[#4A576B]">({sub.email})</span>
                  </p>
                  <p className="text-xs text-[#4A576B]">
                    Tier: <strong className="uppercase">{sub.planId}</strong> · Status:{' '}
                    <strong
                      className={
                        sub.status === 'active'
                          ? 'text-[#1D5C4B]'
                          : 'text-[#846427]'
                      }
                    >
                      {sub.status.toUpperCase()}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Membership tier for ${sub.displayName}`}
                    value={sub.planId}
                    onChange={(e) =>
                      void onUpdateCustomerSubPlan(
                        sub.uid,
                        e.target.value as MembershipPlanId
                      )
                    }
                    className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs"
                  >
                    <option value="classic">Classic (Free)</option>
                    <option value="collector">Collector ($12/mo)</option>
                    <option value="patron">Patron ($29/mo)</option>
                  </select>
                  <select
                    aria-label={`Subscription status for ${sub.displayName}`}
                    value={sub.status}
                    onChange={(e) =>
                      void onUpdateCustomerSubStatus(
                        sub.uid,
                        e.target.value as CustomerSubscriptionStatus
                      )
                    }
                    className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs"
                  >
                    <option value="active">active</option>
                    <option value="paused">paused</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Remove subscriber ${sub.displayName}`}
                    onClick={() => void onDeleteCustomerSub(sub.uid)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D4D8E2] text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
