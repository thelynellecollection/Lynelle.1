import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Send,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type {
  NotificationCategory,
  NotificationPreferences,
  StoreNotification,
} from '../../types';

interface OwnerNotificationsDeskProps {
  notifications: StoreNotification[];
  preferences: NotificationPreferences;
  storeEmailAddress: string;
  onSavePreferences: (next: NotificationPreferences) => void;
  onMarkRead: (notifId: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onDeleteNotification: (notifId: string) => Promise<void>;
  onSendBroadcastNotice: (input: {
    recipientRole: 'owner' | 'all_staff';
    category: NotificationCategory;
    title: string;
    message: string;
    targetTab: string;
  }) => Promise<void>;
  onJumpToTab: (targetTab: string) => void;
}

const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  order: 'Orders',
  stock: 'Low Stock',
  payroll: 'Payroll',
  leave: 'Sick / Days Off',
  comment: 'Comments',
  funding: 'Loans & Grants',
  staff: 'Team & Shifts',
  system: 'System Alert',
};

export function OwnerNotificationsDesk({
  notifications,
  preferences,
  storeEmailAddress,
  onSavePreferences,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onSendBroadcastNotice,
  onJumpToTab,
}: OwnerNotificationsDeskProps) {
  const [filterCat, setFilterCat] = useState<'all' | NotificationCategory>('all');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [setupStatus, setSetupStatus] = useState('');

  const ownerNotifications = useMemo(
    () => notifications.filter((n) => n.recipientRole === 'owner' || n.recipientRole === 'all_staff'),
    [notifications]
  );

  const unreadCount = ownerNotifications.filter((n) => !n.read).length;

  const filtered =
    filterCat === 'all'
      ? ownerNotifications
      : ownerNotifications.filter((n) => n.category === filterCat);

  const handleEnableBrowserAlerts = async () => {
    setSetupStatus('');
    if (typeof window === 'undefined' || !('Notification' in window)) {
      onSavePreferences({ ...preferences, browserAlertsEnabled: true });
      setSetupStatus('In-app sound & banner alerts enabled for this browser.');
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      if (perm === 'granted') {
        onSavePreferences({ ...preferences, browserAlertsEnabled: true });
        new window.Notification('The Lynelle Collection · Owner Alerts Active', {
          body: 'You will now receive instant alerts for orders, low stock, and staff time-off requests.',
        });
        setSetupStatus('Device push notifications enabled and verified.');
      } else {
        onSavePreferences({ ...preferences, browserAlertsEnabled: false });
        setSetupStatus(
          'Browser permission is blocked or dismissed—in-app Owner Desk & Store Email alerts stay active.'
        );
      }
    } catch {
      onSavePreferences({ ...preferences, browserAlertsEnabled: true });
      setSetupStatus('In-app alerts active.');
    }
  };

  const handleSendTestAlert = async () => {
    await onSendBroadcastNotice({
      recipientRole: 'owner',
      category: 'system',
      title: 'Owner Notification Channel Verified',
      message: `Live alerts are routed to your Owner Desk and synced with ${storeEmailAddress}.`,
      targetTab: 'notifications',
    });
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted'
    ) {
      new window.Notification('The Lynelle Collection · Test Alert', {
        body: 'Owner alert channel is active and working.',
      });
    }
    setSetupStatus('Sent live test notification to your feed.');
  };

  const handleSendStaffAnnouncement = async () => {
    if (announcementTitle.trim().length < 2 || announcementBody.trim().length < 4) {
      setSetupStatus('Enter both a short headline and message for your team.');
      return;
    }
    await onSendBroadcastNotice({
      recipientRole: 'all_staff',
      category: 'staff',
      title: announcementTitle.trim(),
      message: announcementBody.trim(),
      targetTab: 'fulfillment',
    });
    setAnnouncementTitle('');
    setAnnouncementBody('');
    setSetupStatus('Announcement sent directly to every active employee portal.');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
            <BellRing className="w-4 h-4" aria-hidden="true" />
            Owner Alert Center & Notification Rules
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium">
            Live Store Alerts, Staff Requests & Setup
          </h2>
          <p className="text-xs text-[#CBD3DF] leading-relaxed">
            Every customer order, low-stock threshold warning, employee sick/time-off request, payroll run, and store comment triggers an instant alert here—plus optional browser push notifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="bg-[#10233F] border border-[#2D4569] rounded-sm px-4 py-2.5 text-center">
            <p className="font-mono text-2xl text-[#DFC28B] tabular-nums">{unreadCount}</p>
            <p className="text-[11px] text-[#CBD3DF]">Unread Alerts</p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void onMarkAllRead()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {setupStatus && (
        <p role="status" className="text-xs text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-2.5 rounded-sm">
          {setupStatus}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Notification Feed */}
        <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Owner Notification Feed ({filtered.length})
            </h3>
            <select
              aria-label="Filter notifications by category"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value as 'all' | NotificationCategory)}
              className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs font-medium text-[#0D1829]"
            >
              <option value="all">All Categories</option>
              {(Object.keys(CATEGORY_LABELS) as NotificationCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-[#4A576B] py-6">
              No notifications in this category yet. Trigger a test alert or check back as orders arrive.
            </p>
          ) : (
            <div className="divide-y divide-[#ECEEF2]">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className={`py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                    item.read ? 'opacity-75' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#4A576B]">
                      <span className="font-semibold text-[#846427]">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      {' · '}
                      {item.recipientRole === 'all_staff' ? 'Shared with Staff' : 'Owner Only'}
                      {' · '}
                      {item.createdAtLabel || 'Recent'}
                      {' · '}
                      <strong className={item.read ? 'text-[#4A576B]' : 'text-[#0D1829]'}>
                        {item.read ? 'Read' : 'New'}
                      </strong>
                    </p>
                    <p className="text-sm font-medium text-[#0D1829]">{item.title}</p>
                    <p className="text-xs text-[#4A576B] leading-relaxed">{item.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.targetTab && item.targetTab !== 'notifications' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!item.read) void onMarkRead(item.id);
                          onJumpToTab(item.targetTab);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => void onMarkRead(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D4D8E2] text-[#10233F] rounded-sm hover:bg-[#F7F7F9] cursor-pointer"
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Read
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete alert ${item.title}`}
                      onClick={() => void onDeleteNotification(item.id)}
                      className="p-1.5 text-[#4A576B] hover:text-[#9B2C2C] border border-[#D4D8E2] rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Notification Preferences Setup + Broadcast to Employees */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#846427]" aria-hidden="true" />
              <h3 className="font-display text-xl font-medium text-[#0D1829]">
                Configure Owner Notifications
              </h3>
            </div>
            <p className="text-xs text-[#4A576B] leading-relaxed">
              Turn on browser push alerts so your phone or computer chimes immediately when an order, sick day, or customer comment arrives.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleEnableBrowserAlerts()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                {preferences.browserAlertsEnabled
                  ? 'Push Alerts Enabled'
                  : 'Enable Phone / Browser Alerts'}
              </button>
              <button
                type="button"
                onClick={() => void handleSendTestAlert()}
                className="px-3.5 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#F7F7F9] cursor-pointer"
              >
                Send Test Alert
              </button>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#ECEEF2] text-xs">
              {(
                [
                  ['notifyOnOrders', 'New Customer Orders & Layaway Payments'],
                  ['notifyOnTimeOff', 'Employee Sick Days, Days Off & Shift Requests'],
                  ['notifyOnComments', 'Customer Reviews & Employee Shift Comments'],
                  ['notifyOnPayroll', 'Scheduled Payroll & Tax Reminder Alerts'],
                ] as const
              ).map(([field, label]) => (
                <label
                  key={field}
                  className="flex items-center justify-between gap-3 py-1.5 text-[#0D1829] cursor-pointer"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={preferences[field]}
                    onChange={(e) =>
                      onSavePreferences({ ...preferences, [field]: e.target.checked })
                    }
                    className="accent-[#10233F] w-4 h-4"
                  />
                </label>
              ))}

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-[#ECEEF2]">
                <span className="text-[#0D1829]">Low-Stock Alert Threshold (units)</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={preferences.lowStockThreshold}
                  onChange={(e) =>
                    onSavePreferences({
                      ...preferences,
                      lowStockThreshold: Math.max(1, Number(e.target.value) || 8),
                    })
                  }
                  className="w-20 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1 text-xs font-mono tabular-nums"
                />
              </label>
            </div>
          </div>

          {/* Send Staff Notice */}
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3">
            <h3 className="font-display text-xl font-medium text-[#0D1829]">
              Send Alert to All Employees
            </h3>
            <p className="text-xs text-[#4A576B]">
              Post an urgent shift memo or stock priority directly into every employee’s Employee Portal notification feed.
            </p>
            <input
              type="text"
              maxLength={120}
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              placeholder="Headline (e.g., Holiday Packing Rush Starts Friday)"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              maxLength={380}
              value={announcementBody}
              onChange={(e) => setAnnouncementBody(e.target.value)}
              placeholder="Instructions for your team..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => void handleSendStaffAnnouncement()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              Send Notice to Employees
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
