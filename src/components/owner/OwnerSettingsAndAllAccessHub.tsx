import React from 'react';
import {
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  FolderOpen,
  Globe,
  Landmark,
  Mail,
  MessageSquare,
  Package,
  Phone,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import type { BusinessConfig, NotificationPreferences, SiteContent, ViewRoute } from '../../types';
import { ShareWebsiteWidget } from '../ShareWebsiteWidget';

interface OwnerSettingsAndAllAccessHubProps {
  siteContent: SiteContent;
  businessConfig: BusinessConfig;
  notifPrefs: NotificationPreferences;
  onJumpToTab: (tabId: string) => void;
  onNavigateView: (view: ViewRoute) => void;
  onSaveNotifPrefs: (next: NotificationPreferences) => void;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
}

export const OwnerSettingsAndAllAccessHub: React.FC<OwnerSettingsAndAllAccessHubProps> = ({
  siteContent,
  businessConfig,
  notifPrefs,
  onJumpToTab,
  onNavigateView,
  onSaveNotifPrefs,
  onSaveBusinessConfig,
}) => {
  const studioButtons: Array<{
    tab: string;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      tab: 'overview',
      label: 'Checklist & Operations Radar',
      desc: 'Live business checklist & customer orders',
      icon: <Store className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'hiring',
      label: 'Hiring, Help-Wanted Ads & AI Interviews',
      desc: 'Send Store Manager ads & review candidates',
      icon: <Briefcase className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'comms',
      label: 'Store Telephone, Voicemail & Dialer',
      desc: 'Play & reply to voicemails, SMS, daily desk',
      icon: <Phone className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'files',
      label: 'Store Files & Paperwork Cabinet',
      desc: 'Upload Missouri LLC, Tax 2643, Insurance & SOPs',
      icon: <FolderOpen className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'team',
      label: 'Employees & Access Passes',
      desc: 'Approve staff logins & manage member list',
      icon: <Users className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'payroll',
      label: 'Payroll, Taxes, Shifts & Sick Days',
      desc: 'Calculate pay stubs, withholdings & calendar',
      icon: <DollarSign className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'benefits',
      label: 'Health Coverage, Benefits & Business Insurance',
      desc: 'Staff health stipends, insurance tax & owner BOP/CGL',
      icon: <ShieldCheck className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'notifications',
      label: 'Owner Notifications Center',
      desc: 'Configure chimes, low-stock alerts & alerts feed',
      icon: <Bell className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'catalog',
      label: 'Catalog, Wholesalers & AI Scout',
      desc: 'Add inventory, order stock & scout suppliers',
      icon: <Package className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'email',
      label: 'Store Email Inbox & AI Reply',
      desc: 'Read customer/contact inquiries & send emails',
      icon: <Mail className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'comments',
      label: 'Customer & Employee Comments',
      desc: 'Moderate reviews & post official owner replies',
      icon: <MessageSquare className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'growth',
      label: 'Grants, SBA Loans & School Programs',
      desc: 'Apply for funding, DECA/FBLA & store expansion',
      icon: <Landmark className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'assistant',
      label: 'My Personal AI (Voice, Name & Feelings)',
      desc: 'Talk with your custom AI tuned to your voice & heart',
      icon: <Sparkles className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'coupons',
      label: 'Old-School Mailed Coupon Books',
      desc: 'Print perforated coupon books & mail via USPS EDDM',
      icon: <Mail className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'academy',
      label: 'Manager Startup Boxes, Kits & Videos',
      desc: 'Mail Flash-Drive starter boxes, email video & train staff',
      icon: <BookOpen className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'cms',
      label: 'Website CMS, Story & Welcome Video',
      desc: 'Edit homepage text, voice model & upload video',
      icon: <FileText className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'autopilot',
      label: 'AI Store Autopilot',
      desc: 'Update headlines, products & posts automatically',
      icon: <Bot className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'finance',
      label: 'Bookkeeping Ledger & Taxes',
      desc: 'Track sales, COGS, expenses & MO tax reserves',
      icon: <DollarSign className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'legal',
      label: 'LLC Launch Checklist & Policies',
      desc: 'Track MO formation steps & tax compliance',
      icon: <Building2 className="w-4 h-4 text-[#D8B665]" />,
    },
    {
      tab: 'events',
      label: 'Community & Store Event Planner',
      desc: 'Schedule workshops, school days & giveaways',
      icon: <Calendar className="w-4 h-4 text-[#D8B665]" />,
    },
  ];

  const publicButtons: Array<{
    view: ViewRoute;
    label: string;
    desc: string;
  }> = [
    { view: 'home', label: 'Storefront Home', desc: 'Main landing & Grand Opening' },
    { view: 'catalog', label: 'Full Product Catalog', desc: 'Browse all luxury goods' },
    { view: 'gifts', label: 'Gift Shop & Concierge', desc: 'E-Gift cards & custom wraps' },
    { view: 'layaway', label: '0% Layaway Portal', desc: 'Installment reservations' },
    { view: 'rewards', label: 'Rewards & Plans', desc: 'Member points & tiers' },
    { view: 'greeting', label: 'Videos & Grand Opening', desc: 'Real-people AI films & story' },
    { view: 'story', label: 'Our Founding Life Story', desc: 'Dedication to Sherese Lynelle' },
    { view: 'careers', label: 'Careers & AI Interviews', desc: 'Help wanted & apply live' },
    { view: 'phone', label: 'Store Phone & Voicemail', desc: 'Automated tree & voice msg' },
    { view: 'policies', label: 'Safety, Rules & Policies', desc: 'All OSHA/employee handbooks' },
    { view: 'contact', label: 'Contact, Coupons & Partners', desc: 'Email inbox & starter boxes' },
    { view: 'employee-auth', label: 'Employee Portal Sign In', desc: 'Staff shifts, SOPs & pay stubs' },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-[#0F1E3D] text-white rounded-sm p-6 sm:p-8 border border-[#C6A253]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#D8B665] font-semibold flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5" />
            Settings & Complete All-Access Command Directory
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1">
            One Button For Every Tool Across Your Store & App
          </h2>
          <p className="text-xs sm:text-sm text-[#DCE4F0] mt-1">
            Jump straight into any back-office module, customer/employee contact page, safety rulebook, or system toggle without hunting.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onJumpToTab('hiring')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#D8B665] whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          Open Hiring Ads Studio
        </button>
      </div>

      {/* Live Store Settings & Preferences Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4">
          <h3 className="font-serif text-xl text-[#0A1328] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#8A6D29]" />
            Alert, Sound & Stock Threshold Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-center gap-2 p-2.5 bg-[#FAF8F4] border border-[#E2DCD0] rounded-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifPrefs.soundChimeEnabled}
                onChange={(e) =>
                  onSaveNotifPrefs({ ...notifPrefs, soundChimeEnabled: e.target.checked })
                }
                className="accent-[#0F1E3D]"
              />
              Notification Sound Chime
            </label>
            <label className="flex items-center gap-2 p-2.5 bg-[#FAF8F4] border border-[#E2DCD0] rounded-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifPrefs.browserAlertsEnabled}
                onChange={(e) =>
                  onSaveNotifPrefs({ ...notifPrefs, browserAlertsEnabled: e.target.checked })
                }
                className="accent-[#0F1E3D]"
              />
              Desktop Browser Popups
            </label>
            <label className="flex items-center gap-2 p-2.5 bg-[#FAF8F4] border border-[#E2DCD0] rounded-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifPrefs.notifyOnOrders}
                onChange={(e) =>
                  onSaveNotifPrefs({ ...notifPrefs, notifyOnOrders: e.target.checked })
                }
                className="accent-[#0F1E3D]"
              />
              Alert on New Orders
            </label>
            <label className="flex items-center gap-2 p-2.5 bg-[#FAF8F4] border border-[#E2DCD0] rounded-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifPrefs.notifyOnTimeOff}
                onChange={(e) =>
                  onSaveNotifPrefs({ ...notifPrefs, notifyOnTimeOff: e.target.checked })
                }
                className="accent-[#0F1E3D]"
              />
              Alert on Sick / PTO Requests
            </label>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <label className="text-xs font-semibold text-[#23324D]">
              Low-Stock Alert Threshold (Units):
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={notifPrefs.lowStockThreshold}
              onChange={(e) =>
                onSaveNotifPrefs({
                  ...notifPrefs,
                  lowStockThreshold: Math.max(1, Number(e.target.value) || 5),
                })
              }
              className="w-20 border border-[#D8D0C0] rounded-sm px-2.5 py-1 text-xs font-semibold"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4">
          <h3 className="font-serif text-xl text-[#0A1328] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#8A6D29]" />
            Business Identity & Quick Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#4D5A73] block">Store Phone Line</span>
              <strong className="text-[#0A1328]">{businessConfig.businessPhone}</strong>
            </div>
            <div>
              <span className="text-[#4D5A73] block">Store Email</span>
              <strong className="text-[#0A1328]">{siteContent.storeEmailAddress}</strong>
            </div>
            <div>
              <span className="text-[#4D5A73] block">AI Assistant & Voice</span>
              <strong className="text-[#0A1328]">
                {siteContent.assistantName} ({siteContent.voiceModelName})
              </strong>
            </div>
            <div>
              <span className="text-[#4D5A73] block">Sales Tax & Reserve Rate</span>
              <strong className="text-[#0A1328]">
                {businessConfig.salesTaxRate}% Sales / {businessConfig.incomeTaxReserveRate}% Reserve
              </strong>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onJumpToTab('cms')}
              className="px-3 py-1.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold"
            >
              Edit Store Email / Voice / Video
            </button>
            <button
              type="button"
              onClick={() =>
                void onSaveBusinessConfig({
                  ...businessConfig,
                })
              }
              className="px-3 py-1.5 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-xs font-semibold text-[#0A1328]"
            >
              Sync Business Config Now
            </button>
          </div>
        </div>
      </div>

      {/* All Owner Studio Quick Buttons */}
      <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4">
        <h3 className="font-serif text-2xl text-[#0A1328]">
          All Back-Office & Management Buttons (17 Modules)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {studioButtons.map((btn) => (
            <button
              key={btn.tab}
              type="button"
              onClick={() => onJumpToTab(btn.tab)}
              className="text-left p-4 rounded-sm bg-[#FAF8F4] border border-[#E2DCD0] hover:border-[#0F1E3D] hover:bg-white transition-all flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-sm bg-[#0F1E3D] flex items-center justify-center shrink-0">
                {btn.icon}
              </div>
              <div>
                <p className="text-xs font-bold text-[#0A1328]">{btn.label}</p>
                <p className="text-[11px] text-[#4D5A73] mt-0.5">{btn.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* All Website & App Page Buttons */}
      <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4">
        <h3 className="font-serif text-2xl text-[#0A1328] flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#8A6D29]" />
          All Customer & Employee Website/App Pages (12 Quick Buttons)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {publicButtons.map((p) => (
            <button
              key={p.view}
              type="button"
              onClick={() => onNavigateView(p.view)}
              className="text-left p-3.5 rounded-sm bg-[#FDF9F0] border border-[#C6A253]/50 hover:bg-[#0F1E3D] hover:text-white group transition-colors"
            >
              <p className="text-xs font-bold text-[#0A1328] group-hover:text-[#D8B665]">
                {p.label}
              </p>
              <p className="text-[11px] text-[#4D5A73] group-hover:text-[#DCE4F0] mt-0.5">
                {p.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Social Media Share Website & App Hub */}
      <div>
        <div className="flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#8A6D29]">
          <Share2 className="w-4 h-4" />
          Share Storefront, Careers & App Everywhere
        </div>
        <ShareWebsiteWidget brandName={siteContent.brandName} />
      </div>
    </div>
  );
};
