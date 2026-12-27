import { useState, type FormEvent } from 'react';
import {
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Scale,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  MISSOURI_LAWYER_DIRECTORIES,
  type MissouriLegalDirectory,
} from '../data/missouriLegalData';
import type { CommsLogItem, ViewRoute } from '../types';
import { isValidEmailFormat } from '../utils/commerce';

interface LawyerLookupViewProps {
  defaultName: string;
  defaultEmail: string;
  storeEmailAddress: string;
  onLogLegalContact: (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

export function LawyerLookupView({
  defaultName,
  defaultEmail,
  storeEmailAddress,
  onLogLegalContact,
  onNavigate,
}: LawyerLookupViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [costFilter, setCostFilter] = useState<'All' | MissouriLegalDirectory['costType']>('All');

  // Lawyer consultation / contact brief composer
  const [targetLawyerOrClinic, setTargetLawyerOrClinic] = useState(
    'Missouri Bar Business Attorney Referral'
  );
  const [practiceArea, setPracticeArea] = useState('Missouri LLC, DBA & Business Licensing');
  const [contactName, setContactName] = useState(defaultName || 'S.S. Whitmins Owner');
  const [contactEmail, setContactEmail] = useState(defaultEmail || storeEmailAddress);
  const [contactPhone, setContactPhone] = useState('');
  const [questionSummary, setQuestionSummary] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredDirectories = MISSOURI_LAWYER_DIRECTORIES.filter((dir) => {
    const typeMatch = costFilter === 'All' || dir.costType === costFilter;
    const q = searchQuery.trim().toLowerCase();
    const textMatch =
      !q ||
      dir.name.toLowerCase().includes(q) ||
      dir.organization.toLowerCase().includes(q) ||
      dir.region.toLowerCase().includes(q) ||
      dir.specialty.toLowerCase().includes(q) ||
      dir.summary.toLowerCase().includes(q);
    return typeMatch && textMatch;
  });

  const buildBriefText = () =>
    [
      `Legal Consultation Request — S.S. Whitmins Company / The Lynelle Collection (Missouri Online Retail)`,
      `Recipient / Directory: ${targetLawyerOrClinic}`,
      `Practice Area: ${practiceArea}`,
      `Contact: ${contactName} | Email: ${contactEmail}${contactPhone ? ` | Phone: ${contactPhone}` : ''}`,
      `Summary of Question:\n${questionSummary.trim() || 'Seeking Missouri small business counsel for online boutique licensing, contracts, and compliance.'}`,
    ].join('\n');

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setStatusMsg('Consultation brief copied—paste it directly into any Missouri attorney or clinic intake form.');
    } catch {
      setStatusMsg('Copy ready—select and copy your summary from the form above.');
    }
  };

  const handleSaveContactLog = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    if (contactName.trim().length < 2 || !isValidEmailFormat(contactEmail)) {
      setError('Please enter your name and a valid reply email address.');
      return;
    }
    if (questionSummary.trim().length < 10) {
      setError('Please write a brief summary of your legal question (at least 10 characters).');
      return;
    }

    setSaving(true);
    try {
      await onLogLegalContact({
        channel: 'email',
        direction: 'outbound',
        contactName: targetLawyerOrClinic.trim().slice(0, 80),
        contactHandle: contactPhone.trim() || contactEmail.trim(),
        roleTag: 'Advisor',
        subject: `Legal Inquiry (${practiceArea})`.slice(0, 120),
        body: buildBriefText().slice(0, 1200),
        durationSec: 0,
        status: 'follow_up',
      });
      setStatusMsg(
        `Saved your legal consultation record for "${targetLawyerOrClinic}" in your Owner Phone & Comms Desk.`
      );
      setQuestionSummary('');
    } catch {
      setError('Could not save consultation note right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `Missouri Business Legal Consultation — ${practiceArea}`
  )}&body=${encodeURIComponent(buildBriefText())}`;

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-medium tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
            <Scale className="w-4 h-4" aria-hidden="true" />
            State of Missouri Legal Counsel Directory & Contact
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium text-[#0D1829] leading-tight">
            Missouri Lawyer Lookup & Legal Contact
          </h1>
          <p className="text-sm text-[#4A576B] leading-relaxed">
            Search verified Missouri Bar attorney directories, local bar referral desks, and pro bono Missouri university law clinics specializing in LLCs, wholesale contracts, trademarks, sales tax, and e-commerce law.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('legal')}
          className="self-start lg:self-auto px-4 py-2.5 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#10233F] hover:text-[#F7F7F9] transition-colors cursor-pointer shrink-0"
        >
          ← Back to Missouri Licenses & Funding
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#4A576B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="lawyer-search" className="sr-only">
            Search Missouri legal directories
          </label>
          <input
            id="lawyer-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search St. Louis, Kansas City, trademark, LLC, pro bono..."
            className="w-full bg-white border border-[#D4D8E2] rounded-sm pl-9 pr-3 py-2 text-sm text-[#0D1829]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              'All',
              'Licensed Bar Directory',
              'Bar Referral Service',
              'Pro Bono / Law Clinic',
              'Free Mentoring',
            ] as const
          ).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setCostFilter(type)}
              className={`px-3 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
                costFilter === type
                  ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                  : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Verified Directories + Contact / Consultation Prep Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {filteredDirectories.map((dir) => (
            <article
              key={dir.id}
              className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#846427]">{dir.organization}</span>
                <span className="font-mono text-[11px] bg-[#ECEEF2] text-[#10233F] px-2.5 py-0.5 rounded-sm">
                  {dir.costType}
                </span>
              </div>

              <h2 className="font-display text-2xl font-medium text-[#0D1829]">{dir.name}</h2>
              <p className="text-xs text-[#4A576B] leading-relaxed">{dir.summary}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#ECEEF2] text-xs">
                <div>
                  <dt className="text-[11px] text-[#6A7689]">Missouri Coverage</dt>
                  <dd className="text-[#0D1829] font-medium">{dir.region}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#6A7689]">Focus Areas</dt>
                  <dd className="text-[#0D1829]">{dir.specialty}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#ECEEF2]">
                <a
                  href={dir.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528]"
                >
                  Open Official Directory
                  <ExternalLink className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                </a>
                <a
                  href={`tel:${dir.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  {dir.phone}
                </a>
                <button
                  type="button"
                  onClick={() => setTargetLawyerOrClinic(`${dir.name} (${dir.organization})`)}
                  className="text-xs font-medium text-[#846427] hover:underline cursor-pointer"
                >
                  Prepare inquiry for this office →
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Legal Consultation & Contact Desk */}
        <form
          onSubmit={handleSaveContactLog}
          noValidate
          className="lg:col-span-5 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-7 space-y-4 lg:sticky lg:top-24"
        >
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Attorney Outreach & Intake Prep
            </p>
            <h2 className="font-display text-2xl font-medium">
              Prepare & Log a Lawyer Contact
            </h2>
            <p className="text-xs text-[#CBD3DF] leading-relaxed">
              Draft your business legal question once, copy or email it to a licensed Missouri attorney from the directory, and save a follow-up entry in your Owner Operations Desk.
            </p>
          </div>

          <div>
            <label htmlFor="legal-target" className="block text-xs text-[#DFC28B] mb-1">
              Attorney, Firm, or Clinic Name
            </label>
            <input
              id="legal-target"
              type="text"
              maxLength={80}
              value={targetLawyerOrClinic}
              onChange={(e) => setTargetLawyerOrClinic(e.target.value)}
              className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
            />
          </div>

          <div>
            <label htmlFor="legal-area" className="block text-xs text-[#DFC28B] mb-1">
              Legal Topic
            </label>
            <select
              id="legal-area"
              value={practiceArea}
              onChange={(e) => setPracticeArea(e.target.value)}
              className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
            >
              <option value="Missouri LLC, DBA & Business Licensing">
                Missouri LLC, DBA & Business Licensing
              </option>
              <option value="Online Payment Terms, Privacy & Consumer Law">
                Online Payment Terms, Privacy & Consumer Law
              </option>
              <option value="Wholesale Supplier & Vendor Contracts">
                Wholesale Supplier & Vendor Contracts
              </option>
              <option value="Brand Trademark & Crest Protection">
                Brand Trademark & Crest Protection
              </option>
              <option value="Missouri Sales Tax & Small Business Funding">
                Missouri Sales Tax & Small Business Funding
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="legal-name" className="block text-xs text-[#DFC28B] mb-1">
                Your Name
              </label>
              <input
                id="legal-name"
                type="text"
                maxLength={80}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
              />
            </div>
            <div>
              <label htmlFor="legal-phone" className="block text-xs text-[#DFC28B] mb-1">
                Callback Phone (Optional)
              </label>
              <input
                id="legal-phone"
                type="tel"
                maxLength={32}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(314) 555-0190"
                className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="legal-email" className="block text-xs text-[#DFC28B] mb-1">
              Reply Email
            </label>
            <input
              id="legal-email"
              type="email"
              maxLength={160}
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
            />
          </div>

          <div>
            <label htmlFor="legal-summary" className="block text-xs text-[#DFC28B] mb-1">
              Summary of Legal Question
            </label>
            <textarea
              id="legal-summary"
              rows={4}
              maxLength={900}
              value={questionSummary}
              onChange={(e) => setQuestionSummary(e.target.value)}
              placeholder="e.g., Looking to review our Missouri LLC operating agreement, Form 149 wholesale resale procedures, and online boutique terms of sale."
              className="w-full bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7] placeholder:text-[#7F8FA8]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#F2A6A6]">
              {error}
            </p>
          )}
          {statusMsg && (
            <p role="status" className="text-xs text-[#DFC28B]">
              {statusMsg}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              {saving ? 'Saving Inquiry...' : 'Save Consultation Note to Owner Desk'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyBrief()}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium border border-[#2A3B54] bg-[#101C2E] text-[#F7F2E7] rounded-sm hover:border-[#C9A96E] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                Copy Brief
              </button>
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium border border-[#2A3B54] bg-[#101C2E] text-[#F7F2E7] rounded-sm hover:border-[#C9A96E]"
              >
                <Mail className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                Email Attorney
              </a>
            </div>
          </div>

          <p className="text-[11px] text-[#94A2B8] leading-relaxed">
            Disclaimer: This page links exclusively to official Missouri Bar directories, referral services, and university legal clinics. Submitting a note here saves it to your private store desk and does not create an attorney-client relationship.
          </p>
        </form>
      </div>
    </section>
  );
}
