import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Handshake,
  Mail,
  Package,
  Phone,
  Printer,
  Scissors,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  StoreDocumentRecord,
  StoreEmailCategory,
  StorePolicyCategory,
  StorePolicyRule,
  ViewRoute,
} from '../types';
import { downloadFlashDriveKit } from '../utils/portableKit';
import { ShareWebsiteWidget } from './ShareWebsiteWidget';

interface StorePoliciesAndContactViewProps {
  initialTab: 'policies' | 'contact';
  policies: StorePolicyRule[];
  sharedStaffDocs: StoreDocumentRecord[];
  storeEmailAddress: string;
  businessPhone: string;
  shippingPolicySummary: string;
  returnsPolicySummary: string;
  user: User | null;
  brandName: string;
  onSendContactInquiry: (payload: {
    senderName: string;
    senderEmail: string;
    senderPhone: string;
    roleTag: 'Customer' | 'Employee' | 'Applicant' | 'School / Community' | 'Wholesale';
    category: StoreEmailCategory;
    subject: string;
    body: string;
  }) => Promise<{ savedToCloud: boolean }>;
  onSignInGoogle: () => void;
  onNavigate: (view: ViewRoute) => void;
}

export const StorePoliciesAndContactView: React.FC<StorePoliciesAndContactViewProps> = ({
  initialTab,
  policies,
  sharedStaffDocs,
  storeEmailAddress,
  businessPhone,
  shippingPolicySummary,
  returnsPolicySummary,
  user,
  brandName,
  onSendContactInquiry,
  onSignInGoogle,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'policies' | 'contact'>(initialTab);
  const [categoryFilter, setCategoryFilter] = useState<'All' | StorePolicyCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Universal Contact & Email form state
  const [senderName, setSenderName] = useState(user?.displayName || '');
  const [senderEmail, setSenderEmail] = useState(user?.email || '');
  const [senderPhone, setSenderPhone] = useState('');
  const [roleTag, setRoleTag] = useState<
    'Customer' | 'Employee' | 'Applicant' | 'School / Community' | 'Wholesale'
  >('Customer');
  const [emailCategory, setEmailCategory] = useState<StoreEmailCategory>('customer_inquiry');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [contactStatus, setContactStatus] = useState('');
  const [contactError, setContactError] = useState('');

  const filteredPolicies = policies.filter((p) => {
    const catOk = categoryFilter === 'All' || p.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const searchOk =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.bulletRules.some((b) => b.toLowerCase().includes(q));
    return catOk && searchOk;
  });

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactStatus('');
    if (!senderName.trim() || !senderEmail.trim() || !subject.trim() || body.trim().length < 5) {
      setContactError('Please enter your name, valid email address, subject, and message.');
      return;
    }

    setSending(true);
    try {
      const result = await onSendContactInquiry({
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim().toLowerCase(),
        senderPhone: senderPhone.trim(),
        roleTag,
        category: emailCategory,
        subject: subject.trim(),
        body: body.trim(),
      });
      setContactStatus(
        result.savedToCloud
          ? `Message from ${roleTag} delivered straight to ${storeEmailAddress} & the Owner Alert Inbox!`
          : `Message prepared on this device. Sign in with Google to save straight into ${storeEmailAddress} or tap Email App below.`
      );
      setSubject('');
      setBody('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 space-y-10">
      {/* Banner */}
      <div className="bg-[#0F1E3D] text-white rounded-sm p-7 sm:p-10 border border-[#C6A253]/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8B665] font-semibold">
              Safety, Compliance, Store Rules & Direct Contact
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl">
              {activeTab === 'policies'
                ? 'Safety Guidelines, Employee Rules & Store Policies'
                : 'Direct Contact, Store Email & All-Access Hub'}
            </h1>
            <p className="text-sm text-[#E2E8F0] leading-relaxed">
              Accessible in one organized place for customers, prospective hires, seasonal students, and every staff member—covering workplace safety, Missouri labor regulations, store policies, direct contact forms, and social media sharing.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('policies')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                activeTab === 'policies'
                  ? 'bg-[#C6A253] text-[#0A1328]'
                  : 'bg-[#17284E] text-white border border-[#D8B665]/40'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Safety & Rules
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                activeTab === 'contact'
                  ? 'bg-[#C6A253] text-[#0A1328]'
                  : 'bg-[#17284E] text-white border border-[#D8B665]/40'
              }`}
            >
              <Mail className="w-4 h-4" />
              Contact & Email Form
            </button>
            <button
              type="button"
              onClick={() => onNavigate('phone')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#17284E] text-white border border-[#D8B665]/40 text-xs font-semibold hover:bg-[#1E335E]"
            >
              <Phone className="w-4 h-4 text-[#D8B665]" />
              Phone & Voicemail
            </button>
            <button
              type="button"
              onClick={() => onNavigate('employee-auth')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#17284E] text-white border border-[#D8B665]/40 text-xs font-semibold hover:bg-[#1E335E]"
            >
              <Users className="w-4 h-4 text-[#D8B665]" />
              Employee Portal
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Safety Guidelines, Rules, Regulations & Store Policies */}
      {activeTab === 'policies' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'All',
                  'Safety Guidelines',
                  'Employee Rules & Conduct',
                  'Rules & Regulations',
                  'Store & Customer Policies',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-2 rounded-sm text-xs font-semibold border transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                      : 'bg-[#FAF7F2] text-[#23324D] border-[#D8D0C0] hover:border-[#0F1E3D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#4D5A73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rules, OSHA, sick days..."
                  className="pl-8 pr-3 py-2 border border-[#D8D0C0] rounded-sm text-xs text-[#0A1328]"
                />
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-xs font-semibold text-[#0A1328] hover:bg-[#F3E9D2]"
              >
                <Printer className="w-3.5 h-3.5 text-[#8A6D29]" />
                Print Handbook
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPolicies.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6D29]">
                      {rule.code} · {rule.category}
                    </span>
                    <h2 className="font-serif text-xl text-[#0A1328] mt-1">{rule.title}</h2>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-sm bg-[#FAF7F2] border border-[#D8D0C0] text-[#23324D] whitespace-nowrap">
                    {rule.appliesTo}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#31415C] leading-relaxed">{rule.summary}</p>

                <ul className="space-y-2 text-xs text-[#0A1328] list-disc pl-5">
                  {rule.bulletRules.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>

                <div className="bg-[#FDF9F0] border-l-4 border-[#C6A253] px-3.5 py-2.5 text-xs text-[#4D5A73]">
                  <strong className="text-[#0A1328]">Owner Reminder:</strong> {rule.ownerNote}
                </div>
              </div>
            ))}
          </div>

          {/* Live CMS Shipping & Returns Strip + Shared Staff SOP Handouts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#FAF7F2] border border-[#E2DCD0] rounded-sm p-6 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Live Customer Policy Guarantees
              </p>
              <p className="text-xs sm:text-sm text-[#0A1328]">
                <strong>Shipping SLA:</strong> {shippingPolicySummary}
              </p>
              <p className="text-xs sm:text-sm text-[#0A1328]">
                <strong>Returns & Exchanges:</strong> {returnsPolicySummary}
              </p>
            </div>

            <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Shared SOPs & Safety Documents ({sharedStaffDocs.length})
              </p>
              {sharedStaffDocs.length === 0 ? (
                <p className="text-xs text-[#4D5A73]">
                  Staff handouts uploaded in Owner Studio → Store Files & Paperwork appear right here automatically.
                </p>
              ) : (
                <ul className="space-y-2">
                  {sharedStaffDocs.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-2 text-xs bg-[#FAF7F2] border border-[#E2DCD0] rounded-sm px-3 py-2"
                    >
                      <div>
                        <p className="font-semibold text-[#0A1328]">{doc.title}</p>
                        <p className="text-[11px] text-[#4D5A73]">{doc.notes}</p>
                      </div>
                      {doc.fileUrl && (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-sm bg-[#0F1E3D] text-white font-semibold whitespace-nowrap"
                        >
                          Open File
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="bg-rose-50 border border-rose-200 rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#0A1328]">
                <p className="font-semibold">Need to report a safety concern, workplace rule question, or policy exception?</p>
                <p className="text-[#4D5A73]">Use our Direct Contact & Email Form or leave a priority voicemail on Extension 0.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('contact')}
              className="px-4 py-2.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold whitespace-nowrap"
            >
              Open Contact Form
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Universal Contact, Store Email & Quick-Action Directory */}
      {activeTab === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitContact}
            className="lg:col-span-7 bg-white border border-[#E2DCD0] rounded-sm p-6 sm:p-8 space-y-5"
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold">
                Customer, Employee, Applicant & Community Inbox
              </p>
              <h2 className="font-serif text-2xl text-[#0A1328] mt-1">
                Send a Message Directly to {brandName}
              </h2>
            </div>

            {!user && (
              <div className="bg-[#FDF9F0] border border-[#C6A253]/50 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#31415C]">
                  Sign in with Google so your contact email routes directly into the Owner Inbox with instant notification.
                </p>
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="px-3.5 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Who Is Contacting Us?
                </label>
                <select
                  value={roleTag}
                  onChange={(e) =>
                    setRoleTag(
                      e.target.value as
                        | 'Customer'
                        | 'Employee'
                        | 'Applicant'
                        | 'School / Community'
                        | 'Wholesale'
                    )
                  }
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                >
                  <option value="Customer">Customer / VIP Shopper</option>
                  <option value="Employee">Store Employee / Staff Support</option>
                  <option value="Applicant">Job Applicant / Career Inquiry</option>
                  <option value="School / Community">School Program / Grant / Event</option>
                  <option value="Wholesale">Wholesale Maker / Vendor</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Topic Category
                </label>
                <select
                  value={emailCategory}
                  onChange={(e) => setEmailCategory(e.target.value as StoreEmailCategory)}
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                >
                  <option value="customer_inquiry">General Support & Question</option>
                  <option value="styling_request">Gift Concierge & Custom Styling</option>
                  <option value="return_exchange">Return, Exchange, or Damage</option>
                  <option value="gift_card">E-Gift Card & Layaway Help</option>
                  <option value="wholesale">Wholesale / School / Community Partnership</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Your Email Address *
                </label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Phone Number (Optional for Callback)
                </label>
                <input
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="(816) 555-0199"
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can our boutique team assist you today?"
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Include order ID, shift/safety question, career question, or school/event inquiry details..."
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>

            {contactError && (
              <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-sm p-3">
                {contactError}
              </p>
            )}
            {contactStatus && (
              <div role="status" className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-sm p-3 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{contactStatus}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1E335E] disabled:opacity-60"
              >
                <Send className="w-4 h-4 text-[#D8B665]" />
                {sending ? 'Sending...' : 'Send Directly to Store Inbox'}
              </button>
              <a
                href={`mailto:${storeEmailAddress}?subject=${encodeURIComponent(subject || 'Inquiry for The Lynelle Collection')}&body=${encodeURIComponent(body)}`}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-xs font-semibold text-[#0A1328] hover:bg-[#F3E9D2]"
              >
                <Mail className="w-4 h-4 text-[#8A6D29]" />
                Open Your Email App ({storeEmailAddress})
              </a>
              <button
                type="button"
                onClick={() => {
                  setRoleTag('Customer');
                  setEmailCategory('newsletter');
                  setSubject('Request Old-School Family Coupon Book by Mail');
                  setBody(
                    'Hello S.S. Whitmins team!\n\nPlease mail me a printed copy of your Old-School Lynelle Collection Coupon Book.\n\nMy Full Name:\nStreet Mailing Address:\nCity, State & ZIP:\n'
                  );
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-sm border border-dashed border-[#8A6D29] bg-[#FAF6EE] text-xs font-semibold text-[#0A1328] hover:bg-[#F3EAD8] cursor-pointer"
              >
                <Scissors className="w-4 h-4 text-[#8A6D29]" />
                Request Mailed Coupon Book
              </button>
            </div>
          </form>

          {/* Right 5 cols: All-Access Contact & Quick Buttons Hub */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#FAF7F2] border border-[#E2DCD0] rounded-sm p-6 space-y-4">
              <h3 className="font-serif text-2xl text-[#0A1328]">
                Direct Channels & Instant Buttons
              </h3>
              <div className="space-y-2 text-xs text-[#23324D]">
                <p>
                  <strong>Store Email:</strong> {storeEmailAddress}
                </p>
                <p>
                  <strong>Store Phone Line:</strong> {businessPhone}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('phone')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Phone & Voicemail
                  </p>
                  <p className="text-[11px] text-[#4D5A73]">Leave audio message</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328] flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Careers & AI Interview
                  </p>
                  <p className="text-[11px] text-[#4D5A73]">Apply & interview live</p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('policies')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Safety & Store Rules
                  </p>
                  <p className="text-[11px] text-[#4D5A73]">All regulations in 1 spot</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('employee-auth')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Employee Portal
                  </p>
                  <p className="text-[11px] text-[#4D5A73]">Staff login & pay stubs</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gifts')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328]">Gift Shop & Care</p>
                  <p className="text-[11px] text-[#4D5A73]">E-Gift cards & returns</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="p-3 rounded-sm bg-white border border-[#D8D0C0] text-left hover:border-[#0F1E3D]"
                >
                  <p className="text-xs font-semibold text-[#0A1328]">Events & Giveaways</p>
                  <p className="text-[11px] text-[#4D5A73]">Workshops & school events</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Business Partners & Get Involved Options */}
      <div className="bg-white border border-[#C6A253]/50 rounded-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2DCD0] pb-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
              <Handshake className="w-4 h-4" />
              Business Partners &amp; Get Involved Options
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#0A1328]">
              Partner With {brandName}
            </h2>
            <p className="text-xs sm:text-sm text-[#4D5A73] leading-relaxed">
              Whether you craft fine home goods, mentor Missouri students, co-host luxury shopping events, or supply wholesale logistics—choose a partnership track below to prefill your direct inquiry.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('greeting')}
              className="px-4 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E]"
            >
              Watch Company Story Video
            </button>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="px-4 py-2 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-[#0A1328] text-xs font-semibold hover:bg-[#F3E9D2]"
            >
              Apply / AI Interview
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Artisan Makers & Local Suppliers',
              role: 'Wholesale' as const,
              cat: 'wholesale' as StoreEmailCategory,
              icon: <Building2 className="w-5 h-5 text-[#8A6D29]" />,
              desc: 'Supply hand-poured apothecary candles, woven linens, leatherwork, or stoneware for wholesale POs and 2.5x retail curation.',
              subject: 'Wholesale Maker Partnership Inquiry',
            },
            {
              title: 'Affiliates, Stylists & Event Co-Hosts',
              role: 'Customer' as const,
              cat: 'styling_request' as StoreEmailCategory,
              icon: <Sparkles className="w-5 h-5 text-[#8A6D29]" />,
              desc: 'Co-host luxury trunk shows, curate corporate gift suites, or share The Lynelle Collection as an ambassador.',
              subject: 'Boutique Affiliate & Event Co-Host Application',
            },
            {
              title: 'Missouri Schools (DECA / FBLA) & Mentors',
              role: 'School / Community' as const,
              cat: 'wholesale' as StoreEmailCategory,
              icon: <GraduationCap className="w-5 h-5 text-[#8A6D29]" />,
              desc: 'Collaborate on paid student practicums, seasonal youth retail workshops, and community entrepreneurship scholarships.',
              subject: 'Missouri School & Youth Mentorship Partnership',
            },
            {
              title: 'Strategic Sponsors & Wholesale Capital',
              role: 'Wholesale' as const,
              cat: 'wholesale' as StoreEmailCategory,
              icon: <Handshake className="w-5 h-5 text-[#8A6D29]" />,
              desc: 'Connect on seasonal inventory financing, distributor accounts, co-branded gift boxes, and store expansion.',
              subject: 'Strategic Business Partner & Sponsorship Inquiry',
            },
          ].map((partner) => (
            <div
              key={partner.title}
              className="bg-[#FAF7F2] border border-[#D8D0C0] rounded-sm p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                {partner.icon}
                <h3 className="font-serif text-lg text-[#0A1328] leading-snug">
                  {partner.title}
                </h3>
                <p className="text-xs text-[#4D5A73] leading-relaxed">{partner.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoleTag(partner.role);
                  setEmailCategory(partner.cat);
                  setSubject(partner.subject);
                  setBody(
                    `Hello S.S. Whitmins leadership,\n\nI would love to explore getting involved under "${partner.title}". Here is a brief overview of my organization, availability, or catalog:\n`
                  );
                  setActiveTab('contact');
                  window.scrollTo({ top: 140, behavior: 'smooth' });
                }}
                className="w-full px-3.5 py-2.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E] cursor-pointer"
              >
                Partner With Us →
              </button>
            </div>
          ))}
        </div>

        {/* Store Manager Startup Kit & Kitting/Mailing Fulfillment Partner Setup */}
        <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/55 rounded-sm p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#DFC28B] font-semibold flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                New Store Manager Startup Box &amp; Mailing Partners
              </p>
              <h3 className="font-serif text-xl sm:text-2xl text-[#F7F2E7]">
                Send a Plug-In Flash-Drive Welcome Kit Whenever You Open a Store or Hire a Manager
              </h3>
              <p className="text-xs text-[#CBD3DF] max-w-2xl">
                Connect directly with custom box, USB printing, and kitting companies to assemble &amp; mail The Lynelle Collection Manager Startup Box—complete with our plug-and-play Flash Drive Launcher inside so new managers open the box, plug in, and run everything right away.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const liveUrl =
                    typeof window !== 'undefined' && window.location.origin.startsWith('http')
                      ? window.location.origin
                      : 'https://ais-pre-ax3jh5kfmrbmnbqesyyklb-969499265563.us-east1.run.app';
                  downloadFlashDriveKit({
                    brandName,
                    liveAppUrl: liveUrl,
                    storeEmail: storeEmailAddress,
                    shippingPolicySummary,
                    returnsPolicySummary,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#C9A96E] text-[#080E17] text-xs font-bold hover:bg-[#D9BC84] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Flash-Drive Kit (.html)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoleTag('Wholesale');
                  setEmailCategory('wholesale');
                  setSubject('Store Manager Startup Box Kitting & USB Mailing Setup');
                  setBody(
                    'Hello S.S. Whitmins fulfillment coordinator,\n\nWe are interested in setting up Manager Startup Box assembly, USB drive loading, and direct-to-manager shipping.\n'
                  );
                  setActiveTab('contact');
                  window.scrollTo({ top: 140, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A96E]/60 text-[#DFC28B] text-xs font-semibold hover:bg-[#10233F] cursor-pointer"
              >
                Coordinate Manager Kit Setup
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              {
                name: 'ShipBob Kitting & Assembly',
                detail: 'Pack USB starter drives, handbooks & store supplies into turnkey manager boxes.',
                url: 'https://www.shipbob.com/kitting-assembly/',
              },
              {
                name: 'Packhelp Custom Branded Boxes',
                detail: 'Luxury navy & gold welcome boxes shipped ready for store manager onboarding.',
                url: 'https://www.packhelp.com/',
              },
              {
                name: 'Staples Custom USB & Print',
                detail: 'Bulk branded thumb drives + laminated store policy manuals.',
                url: 'https://www.staplesprint.com/',
              },
              {
                name: 'UPS Store Direct Pack & Ship',
                detail: 'Same-day boxing & tracked delivery straight to a newly hired Store Manager.',
                url: 'https://www.theupsstore.com/',
              },
            ].map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-[#10233F] border border-[#294166] hover:border-[#C9A96E] rounded-sm flex flex-col justify-between gap-2 transition-colors"
              >
                <div>
                  <p className="font-semibold text-[#DFC28B] flex items-center justify-between gap-1">
                    <span>{item.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </p>
                  <p className="text-[11px] text-[#CBD3DF] mt-1">{item.detail}</p>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-[#C9A96E]">
                  Open Partner Site →
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <ShareWebsiteWidget
        pageTitle={`${brandName} — Safety, Policies, Partners & Contact`}
        brandName={brandName}
      />
    </div>
  );
};
