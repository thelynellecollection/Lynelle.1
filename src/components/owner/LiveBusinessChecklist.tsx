import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Plus,
  Square,
} from 'lucide-react';
import type {
  BusinessConfig,
  EmployeeAccountRecord,
  JobApplicationRecord,
  JobPostingRecord,
  OrderRecord,
  PayrollEntryRecord,
  Product,
  StaffShiftRecord,
  StoreDocumentRecord,
  StoreEmail,
  StoreNotification,
  VoicemailRecord,
} from '../../types';

interface LiveBusinessChecklistProps {
  businessConfig: BusinessConfig;
  employees: EmployeeAccountRecord[];
  jobPostings: JobPostingRecord[];
  jobApplications: JobApplicationRecord[];
  voicemails: VoicemailRecord[];
  storeEmails: StoreEmail[];
  orders: OrderRecord[];
  storeProducts: Product[];
  staffShifts: StaffShiftRecord[];
  payrollEntries: PayrollEntryRecord[];
  storeDocuments: StoreDocumentRecord[];
  notifications: StoreNotification[];
  lowStockThreshold: number;
  onJumpToTab: (tabId: string) => void;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
}

export const LiveBusinessChecklist: React.FC<LiveBusinessChecklistProps> = ({
  businessConfig,
  employees,
  jobPostings,
  jobApplications,
  voicemails,
  storeEmails,
  orders,
  storeProducts,
  staffShifts,
  payrollEntries,
  storeDocuments,
  notifications,
  lowStockThreshold,
  onJumpToTab,
  onSaveBusinessConfig,
}) => {
  const [newTask, setNewTask] = useState('');

  const pendingEmployees = employees.filter((e) => e.status === 'pending').length;
  const applicantsNeedingReview = jobApplications.filter(
    (a) => a.stage === 'new_applied' || a.stage === 'ai_interviewed'
  ).length;
  const newVoicemails = voicemails.filter((v) => v.status === 'new').length;
  const unreadEmails = storeEmails.filter((e) => !e.read).length;
  const ordersToFulfill = orders.filter(
    (o) => o.status === 'confirmed' || o.status === 'preparing'
  ).length;
  const lowStockItems = storeProducts.filter((p) => {
    const min = p.variants.reduce((acc, v) => Math.min(acc, v.stock), 999);
    return min <= lowStockThreshold;
  }).length;
  const pendingLeaveRequests = staffShifts.filter(
    (s) => s.approvalStatus === 'pending_request'
  ).length;
  const docsNeedingRenewal = storeDocuments.filter(
    (d) => d.status === 'needs_renewal'
  ).length;
  const scheduledPayroll = payrollEntries.filter(
    (p) => p.status === 'scheduled'
  ).length;
  const unreadAlerts = notifications.filter((n) => !n.read).length;
  const openJobAds = jobPostings.filter((j) => j.status === 'open').length;

  const liveSignals: Array<{
    id: string;
    label: string;
    detail: string;
    count: number;
    urgent: boolean;
    targetTab: string;
    ctaLabel: string;
  }> = [
    {
      id: 'sig-voicemails',
      label: 'New Store Voicemails to Return',
      detail:
        newVoicemails > 0
          ? `${newVoicemails} customer/applicant voicemail${newVoicemails > 1 ? 's' : ''} waiting for callback`
          : 'All store voicemails returned & resolved',
      count: newVoicemails,
      urgent: newVoicemails > 0,
      targetTab: 'comms',
      ctaLabel: 'Open Voicemail Inbox',
    },
    {
      id: 'sig-hiring',
      label: 'AI-Interviewed Job Applicants',
      detail:
        applicantsNeedingReview > 0
          ? `${applicantsNeedingReview} candidate scorecard${applicantsNeedingReview > 1 ? 's' : ''} ready for Owner review (${openJobAds} open ads live)`
          : `${openJobAds} Help-Wanted ads live — all candidates reviewed`,
      count: applicantsNeedingReview,
      urgent: applicantsNeedingReview > 0,
      targetTab: 'hiring',
      ctaLabel: 'Review Candidates',
    },
    {
      id: 'sig-team',
      label: 'Employee Portal Access Approvals',
      detail:
        pendingEmployees > 0
          ? `${pendingEmployees} staff sign-up${pendingEmployees > 1 ? 's' : ''} awaiting Owner Pass approval`
          : 'All signed-up employees approved & active',
      count: pendingEmployees,
      urgent: pendingEmployees > 0,
      targetTab: 'team',
      ctaLabel: 'Approve Staff',
    },
    {
      id: 'sig-leave',
      label: 'Employee Sick Days & Time-Off Requests',
      detail:
        pendingLeaveRequests > 0
          ? `${pendingLeaveRequests} schedule coverage request${pendingLeaveRequests > 1 ? 's' : ''} pending`
          : 'All shifts & days off up to date',
      count: pendingLeaveRequests,
      urgent: pendingLeaveRequests > 0,
      targetTab: 'payroll',
      ctaLabel: 'Manage Schedule',
    },
    {
      id: 'sig-orders',
      label: 'Customer Orders to Pack & Ship',
      detail:
        ordersToFulfill > 0
          ? `${ordersToFulfill} confirmed order${ordersToFulfill > 1 ? 's' : ''} awaiting packing/shipping`
          : 'All current store orders shipped',
      count: ordersToFulfill,
      urgent: ordersToFulfill > 0,
      targetTab: 'overview',
      ctaLabel: 'Fulfill Orders',
    },
    {
      id: 'sig-stock',
      label: 'Low-Stock Catalog Restock Alerts',
      detail:
        lowStockItems > 0
          ? `${lowStockItems} item${lowStockItems > 1 ? 's' : ''} at or below ${lowStockThreshold} units`
          : 'Catalog inventory healthy across SKUs',
      count: lowStockItems,
      urgent: lowStockItems > 0,
      targetTab: 'catalog',
      ctaLabel: 'Order Wholesale Stock',
    },
    {
      id: 'sig-docs',
      label: 'Store Paperwork & License Renewals',
      detail:
        docsNeedingRenewal > 0
          ? `${docsNeedingRenewal} store document${docsNeedingRenewal > 1 ? 's' : ''} flagged for renewal`
          : 'All Missouri LLC, Form 2643 & Insurance files active',
      count: docsNeedingRenewal,
      urgent: docsNeedingRenewal > 0,
      targetTab: 'files',
      ctaLabel: 'Open Files Cabinet',
    },
    {
      id: 'sig-emails',
      label: 'Unread Store Emails & Inquiries',
      detail:
        unreadEmails > 0
          ? `${unreadEmails} message${unreadEmails > 1 ? 's' : ''} in Store Email Inbox`
          : 'Inbox zero achieved',
      count: unreadEmails,
      urgent: unreadEmails > 0,
      targetTab: 'email',
      ctaLabel: 'Open Store Email',
    },
    {
      id: 'sig-payroll',
      label: 'Scheduled Payroll Runs Pending Payout',
      detail:
        scheduledPayroll > 0
          ? `${scheduledPayroll} scheduled payroll entry waiting release`
          : 'Payroll ledger balanced',
      count: scheduledPayroll,
      urgent: scheduledPayroll > 0,
      targetTab: 'payroll',
      ctaLabel: 'Run Payroll',
    },
  ];

  const totalActionNeeded =
    liveSignals.reduce((acc, s) => acc + s.count, 0) + unreadAlerts;

  const handleToggleDailyTask = async (taskText: string) => {
    const done = businessConfig.completedTaskIds.includes(taskText);
    const nextDone = done
      ? businessConfig.completedTaskIds.filter((t) => t !== taskText)
      : [...businessConfig.completedTaskIds, taskText];
    await onSaveBusinessConfig({
      ...businessConfig,
      completedTaskIds: nextDone.slice(0, 20),
    });
  };

  const handleAddDailyTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTask.trim();
    if (!cleaned || businessConfig.dailyTasks.length >= 20) return;
    await onSaveBusinessConfig({
      ...businessConfig,
      dailyTasks: [...businessConfig.dailyTasks, cleaned].slice(0, 20),
    });
    setNewTask('');
  };

  return (
    <div className="bg-white border border-[#C6A253]/60 rounded-sm p-6 sm:p-8 space-y-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EFE8DA] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4" />
            Live Auto-Updating Business Checklist
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#0A1328] mt-1">
            What Needs Your Attention Today
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3.5 py-2 rounded-sm text-xs font-bold ${
              totalActionNeeded > 0
                ? 'bg-amber-100 text-amber-950 border border-amber-300'
                : 'bg-emerald-100 text-emerald-950 border border-emerald-300'
            }`}
          >
            {totalActionNeeded > 0
              ? `${totalActionNeeded} Live Action Items Pending`
              : '100% Caught Up Across Storefront & Team'}
          </span>
          <button
            type="button"
            onClick={() => onJumpToTab('notifications')}
            className="px-3.5 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E]"
          >
            Notifications ({unreadAlerts} Unread)
          </button>
        </div>
      </div>

      {/* Auto-Computed Live Signals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {liveSignals.map((sig) => (
          <div
            key={sig.id}
            className={`p-4 rounded-sm border flex flex-col justify-between gap-3 ${
              sig.urgent
                ? 'bg-[#FFFDF5] border-[#C6A253]'
                : 'bg-[#FAF9F6] border-[#E2DCD0]'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0A1328] flex items-center gap-1.5">
                  {sig.urgent ? (
                    <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  {sig.label}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-sm ${
                    sig.urgent
                      ? 'bg-[#0F1E3D] text-[#D8B665]'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {sig.count}
                </span>
              </div>
              <p className="text-xs text-[#4D5A73]">{sig.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToTab(sig.targetTab)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E3D] hover:text-[#8A6D29]"
            >
              {sig.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Owner Custom Recurring Checklist */}
      <div className="pt-4 border-t border-[#EFE8DA] space-y-3">
        <h4 className="font-serif text-xl text-[#0A1328]">
          Your Daily Recurring Owner Duties
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {businessConfig.dailyTasks.map((task) => {
            const done = businessConfig.completedTaskIds.includes(task);
            return (
              <button
                key={task}
                type="button"
                onClick={() => void handleToggleDailyTask(task)}
                className="text-left flex items-center gap-2.5 px-3 py-2.5 rounded-sm border border-[#E2DCD0] hover:border-[#0F1E3D] bg-[#FAF8F4]"
              >
                {done ? (
                  <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-[#4D5A73] shrink-0" />
                )}
                <span
                  className={`text-xs ${done ? 'line-through text-[#6A7689]' : 'text-[#0A1328] font-medium'}`}
                >
                  {task}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleAddDailyTask} className="flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a custom reminder to your live business checklist..."
            maxLength={140}
            className="flex-1 bg-[#FAF8F4] border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Duty
          </button>
        </form>
      </div>
    </div>
  );
};
