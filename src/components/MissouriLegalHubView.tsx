import { useState } from 'react';
import {
  Building2,
  Check,
  CheckSquare,
  Copy,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Landmark,
  Scale,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  MISSOURI_FILINGS_AND_CERTIFICATES,
  MISSOURI_FUNDING_SOURCES,
  MISSOURI_LEGAL_RULES_AND_GUIDELINES,
  SCHOOL_FOUNDATION_PROGRAMS,
  type MissouriFilingDoc,
  type MissouriFundingSource,
} from '../data/missouriLegalData';
import type { BusinessConfig, CommsLogItem, ViewRoute } from '../types';

interface MissouriLegalHubViewProps {
  businessConfig: BusinessConfig;
  storeEmailAddress: string;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
  onLogFundingOrFilingNote: (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
  embeddedInOwnerStudio?: boolean;
}

export function MissouriLegalHubView({
  businessConfig,
  storeEmailAddress,
  onSaveBusinessConfig,
  onLogFundingOrFilingNote,
  onNavigate,
  embeddedInOwnerStudio = false,
}: MissouriLegalHubViewProps) {
  const [activeTab, setActiveTab] = useState<'licenses' | 'funding' | 'schooling' | 'policies'>(
    'licenses'
  );
  const [docCategory, setDocCategory] = useState<'All' | MissouriFilingDoc['category']>('All');
  const [fundingFilter, setFundingFilter] = useState<'All' | MissouriFundingSource['fundingType']>('All');
  const [statusNote, setStatusNote] = useState('');
  const [letterCopied, setLetterCopied] = useState(false);

  const moStepPrefix = 'mo_doc_';
  const completedMoDocs = MISSOURI_FILINGS_AND_CERTIFICATES.filter((d) =>
    businessConfig.completedStepIds.includes(`${moStepPrefix}${d.id}`)
  ).length;
  const moProgressPct = Math.round(
    (completedMoDocs / MISSOURI_FILINGS_AND_CERTIFICATES.length) * 100
  );

  const filteredDocs =
    docCategory === 'All'
      ? MISSOURI_FILINGS_AND_CERTIFICATES
      : MISSOURI_FILINGS_AND_CERTIFICATES.filter((d) => d.category === docCategory);

  const filteredFunding =
    fundingFilter === 'All'
      ? MISSOURI_FUNDING_SOURCES
      : MISSOURI_FUNDING_SOURCES.filter((f) => f.fundingType === fundingFilter);

  const toggleMissouriDoc = async (docItem: MissouriFilingDoc) => {
    const key = `${moStepPrefix}${docItem.id}`;
    const exists = businessConfig.completedStepIds.includes(key);
    const nextIds = exists
      ? businessConfig.completedStepIds.filter((id) => id !== key)
      : [...businessConfig.completedStepIds, key];
    // Respect Firestore max 20 items on completedStepIds
    const boundedIds = nextIds.slice(-20);
    await onSaveBusinessConfig({
      ...businessConfig,
      completedStepIds: boundedIds,
    });
    setStatusNote(
      exists
        ? `Marked "${docItem.title}" as pending renewal/reapplication.`
        : `Marked "${docItem.title}" complete in your Missouri compliance profile.`
    );
  };

  const trackApplicationReminder = async (
    title: string,
    agency: string,
    actionLabel: string,
    url: string
  ) => {
    await onLogFundingOrFilingNote({
      channel: 'internal',
      direction: 'outbound',
      contactName: agency.slice(0, 80),
      contactHandle: url.slice(0, 100),
      roleTag: 'Advisor',
      subject: `${actionLabel}: ${title}`.slice(0, 120),
      body: `Tracked Missouri ${actionLabel.toLowerCase()} for S.S. Whitmins Company / The Lynelle Collection via ${url}. Keep confirmation receipt & renewal date in Business Books.`,
      durationSec: 0,
      status: 'follow_up',
    });
    setStatusNote(`Saved "${actionLabel}: ${title}" to your Owner Operations & Follow-Up Log.`);
  };

  return (
    <section
      className={
        embeddedInOwnerStudio
          ? 'space-y-8'
          : 'max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10'
      }
    >
      {/* Header Banner */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-3xl">
          <p className="text-xs font-medium tracking-[0.12em] text-[#DFC28B] inline-flex items-center gap-1.5">
            <Scale className="w-4 h-4" aria-hidden="true" />
            State of Missouri Legal Compliance, Licensing & Funding Hub
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium leading-tight">
            Missouri Business Licenses, Rules, Certificates & Outside Funding
          </h1>
          <p className="text-sm text-[#CBD3DF] leading-relaxed">
            Everything S.S. Whitmins Company & The Lynelle Collection needs to operate legally online in Missouri—apply or reapply for business licenses, sales tax & resale certificates, explore Missouri and SBA funding sources, and review our published Missouri e-commerce legal policies.
          </p>
        </div>

        <div className="w-full lg:w-64 shrink-0 bg-[#101C2E] border border-[#C9A96E]/30 rounded-sm p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#CBD3DF]">Missouri Filings</span>
            <span className="font-mono text-[#DFC28B]">
              {completedMoDocs}/{MISSOURI_FILINGS_AND_CERTIFICATES.length} ({moProgressPct}%)
            </span>
          </div>
          <div className="h-2 bg-[#080E17] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#C9A96E] transition-all"
              style={{ width: `${moProgressPct}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lawyers')}
            className="w-full py-2 px-3 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
          >
            Missouri Lawyer Lookup & Contact →
          </button>
        </div>
      </div>

      {statusNote && (
        <p role="status" className="text-sm text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-3 rounded-sm">
          {statusNote}
        </p>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D4D8E2] pb-4">
        {(
          [
            ['licenses', 'Missouri Licenses & Certificates'],
            ['funding', 'Loans, Microloans & Grants'],
            ['schooling', 'Youth & School Programs'],
            ['policies', 'Legal Guidelines & Store Policies'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
              activeTab === key
                ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Missouri Business Licenses, Certificates & Reapplication */}
      {activeTab === 'licenses' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'All',
                  'Formation & DBA',
                  'Tax & Resale Certificates',
                  'Local & Renewal Licenses',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDocCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                    docCategory === cat
                      ? 'bg-[#080E17] text-[#DFC28B] border-[#080E17]'
                      : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#4A576B]">
              Official State of Missouri & IRS portals · Check off completed filings as you go.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredDocs.map((docItem) => {
              const done = businessConfig.completedStepIds.includes(`${moStepPrefix}${docItem.id}`);
              return (
                <article
                  key={docItem.id}
                  className={`bg-white border rounded-sm p-6 flex flex-col justify-between gap-4 ${
                    done ? 'border-[#C9A96E]' : 'border-[#D4D8E2]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium text-[#846427]">
                          {docItem.category} · {docItem.agency}
                        </p>
                        <h2 className="font-display text-xl font-medium text-[#0D1829] mt-0.5">
                          {docItem.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleMissouriDoc(docItem)}
                        aria-label={`Mark ${docItem.title} ${done ? 'incomplete' : 'complete'}`}
                        className="p-1 text-[#10233F] hover:opacity-75 cursor-pointer shrink-0"
                      >
                        {done ? (
                          <CheckSquare className="w-5 h-5 text-[#1D5C4B]" aria-hidden="true" />
                        ) : (
                          <Square className="w-5 h-5 text-[#6A7689]" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-[#4A576B] leading-relaxed">{docItem.summary}</p>

                    <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-[#ECEEF2] text-[11px]">
                      <div>
                        <dt className="text-[#6A7689]">Renewal / Frequency</dt>
                        <dd className="font-medium text-[#0D1829]">{docItem.frequency}</dd>
                      </div>
                      <div>
                        <dt className="text-[#6A7689]">Est. State/Gov Fee</dt>
                        <dd className="font-mono text-[#0D1829]">{docItem.estimatedFee}</dd>
                      </div>
                    </dl>

                    <p className="text-[11px] text-[#324054] bg-[#F7F7F9] border border-[#ECEEF2] p-2.5 rounded-sm">
                      <strong>Reapply / Renewal Guide:</strong> {docItem.reapplyHint}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEEF2]">
                    <a
                      href={docItem.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528]"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                      Apply / Reapply Online
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        void trackApplicationReminder(
                          docItem.title,
                          docItem.agency,
                          done ? 'Renewal Reminder' : 'Filing Application',
                          docItem.applyUrl
                        )
                      }
                      className="px-3 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                    >
                      Log Follow-Up
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Outside Business Funding Sources (Apply & Reapply) */}
      {activeTab === 'funding' && (
        <div className="space-y-6">
          <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#DFC28B]">
              Low on Startup Funding? Exact 4-Step Path
            </p>
            <p className="text-xs text-[#DCE3EE] leading-relaxed">
              1. Meet free with <strong>Missouri SBDC</strong> to package your plan → 2. Export your Business Books & Tax CSV → 3. Apply simultaneously to <strong>Justine PETERSEN Microloans</strong>, <strong>MOBUCK$</strong>, and <strong>AltCap</strong> → 4. Submit monthly to the <strong>Amber Grant ($10k–$25k)</strong> using The Lynelle Collection story.
            </p>
          </div>

          <div className="bg-white border border-[#D4D8E2] rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-medium text-[#0D1829] inline-flex items-center gap-2">
                <Landmark className="w-5 h-5 text-[#846427]" aria-hidden="true" />
                Missouri & Federal Business Funding Capital
              </h2>
              <p className="text-xs text-[#4A576B] max-w-2xl">
                Apply or reapply for Missouri state-backed low-interest loans (MOBUCK$), SBA microloans, Missouri CDFI capital, recurring grants, and free SBDC funding prep whenever your boutique needs inventory or growth support.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(['All', 'Loan', 'Microloan', 'Grant', 'Advisory & Packaging'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFundingFilter(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                    fundingFilter === t
                      ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                      : 'bg-[#F7F7F9] text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredFunding.map((source) => (
              <article
                key={source.id}
                className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#846427]">{source.provider}</span>
                    <span className="font-mono text-[#10233F] bg-[#ECEEF2] px-2 py-0.5 rounded-sm">
                      {source.fundingType}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#0D1829]">{source.name}</h3>
                  <p className="text-xs font-medium text-[#1D5C4B]">{source.amountRange}</p>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{source.summary}</p>
                  <div className="pt-2 border-t border-[#ECEEF2] space-y-1 text-[11px] text-[#324054]">
                    <p>
                      <strong>Eligibility:</strong> {source.eligibility}
                    </p>
                    <p>
                      <strong>Reapply Window:</strong> {source.reapplyCadence}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEEF2]">
                  <a
                    href={source.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528]"
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                    Apply / Reapply
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      void trackApplicationReminder(
                        source.name,
                        source.provider,
                        'Funding Application',
                        source.applyUrl
                      )
                    }
                    className="px-3 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                  >
                    Track in Owner Desk
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2.5: Youth, Student & Schooling Partnerships */}
      {activeTab === 'schooling' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              Missouri Youth Mentoring, High School & College Foundations
            </p>
            <h2 className="font-display text-2xl font-medium text-[#0D1829]">
              Build a Lasting Community Legacy With Students & Schools
            </h2>
            <p className="text-xs text-[#4A576B] max-w-3xl leading-relaxed">
              Partner with high school retail chapters (DECA & FBLA), Missouri DESE Career & Technical Education internships, Junior Achievement entrepreneurs, and University SBDC student teams—get extra creative hands on branding, gift curation, and financial planning while uplifting young people.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SCHOOL_FOUNDATION_PROGRAMS.map((prog) => (
              <article
                key={prog.id}
                className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#846427]">{prog.organization}</span>
                    <span className="font-mono text-[#10233F] bg-[#ECEEF2] px-2 py-0.5 rounded-sm">
                      {prog.studentLevel}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#0D1829]">
                    {prog.programName}
                  </h3>
                  <p className="text-xs font-medium text-[#1D5C4B]">{prog.costToBusiness}</p>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{prog.benefitSummary}</p>
                  <ul className="space-y-1.5 pt-2 border-t border-[#ECEEF2] text-[11px] text-[#324054] list-disc pl-4">
                    {prog.actionSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEEF2]">
                  <a
                    href={prog.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528]"
                  >
                    Visit School Portal
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      void trackApplicationReminder(
                        prog.programName,
                        prog.organization,
                        'School Partnership',
                        prog.portalUrl
                      )
                    }
                    className="px-3 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                  >
                    Track Partnership Outreach
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Copyable School Invitation Letter */}
          <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#DFC28B]">
                  Ready-to-Send School Partnership Invitation Letter
                </p>
                <p className="text-xs text-[#CBD3DF]">
                  Copy and email to your local high school business teacher, CTE coordinator, or college SBDC office.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const letter = `Subject: Student Retail & Entrepreneurship Partnership — S.S. Whitmins Company / The Lynelle Collection\n\nDear Educator / Career Coordinator,\n\nI am the founder of S.S. Whitmins Company, home of The Lynelle Collection—a Missouri-based online boutique dedicated in honor of our family heritage. We have built a structured digital training academy and step-by-step operations portal, and we would love to partner with your students (DECA, FBLA, CTE, or Business Fellows) for real-world merchandising projects, packaging design briefs, inventory math, or supervised youth learning.\n\nPlease reply to ${storeEmailAddress} so we can share our portable demo kit and arrange an introductory call.\n\nWarm regards,\nFounder, S.S. Whitmins Company`;
                  void navigator.clipboard.writeText(letter);
                  setLetterCopied(true);
                  window.setTimeout(() => setLetterCopied(false), 3000);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                {letterCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy Outreach Letter
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Missouri Legal Guidelines & Published Storefront Policies */}
      {activeTab === 'policies' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MISSOURI_LEGAL_RULES_AND_GUIDELINES.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-[#D4D8E2] rounded-sm p-5 space-y-2"
              >
                <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1D5C4B]" aria-hidden="true" />
                  Missouri & Federal Rule
                </p>
                <h3 className="font-display text-lg font-medium text-[#0D1829]">{rule.title}</h3>
                <p className="text-xs text-[#4A576B] leading-relaxed">{rule.detail}</p>
              </div>
            ))}
          </div>

          {/* Public Storefront Terms, Privacy & Missouri Consumer Disclosures */}
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#846427] mb-1">
                Published Customer Disclosures
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
                Terms of Sale, Privacy Policy & Missouri Consumer Notice
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#4A576B] leading-relaxed">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#0D1829]">
                  1. Governing Law & Missouri Retail Disclosures
                </h3>
                <p>
                  {businessConfig.legalBusinessName} operates The Lynelle Collection online storefront in accordance with the laws of the State of Missouri, including the Missouri Merchandising Practices Act (RSMo Chapter 407). Applicable Missouri retail sales tax is collected on qualifying orders in compliance with Missouri Department of Revenue regulations.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#0D1829]">
                  2. Online Payment Security & Privacy
                </h3>
                <p>
                  Online payments are encrypted in transit over HTTPS/TLS. Full credit card numbers and security codes (CVC) are never saved in our database—only tokenized vault references, card brand, and last 4 digits are retained for your convenience. Customer profiles, saved payment methods, and orders are strictly isolated to your authenticated account.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#0D1829]">
                  3. Shipping, Returns & Interest-Free Layaway
                </h3>
                <p>
                  Orders ship insured directly from our online flagship. Standard returns and exchanges are accepted within 30 days of delivery in unused condition. Layaway reservations require a 25% deposit with the remaining balance paid across 2–6 interest-free installments; items ship upon final installment completion.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#0D1829]">
                  4. Customer Giveaways & Contact Notice
                </h3>
                <p>
                  Seasonal customer giveaways are promotional sweepstakes open to eligible U.S. residents aged 18+. No purchase is necessary to enter or win. For legal notices, privacy deletion requests, or order disputes, contact our official desk at{' '}
                  <span className="font-mono text-[#0D1829]">{storeEmailAddress}</span>.
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#6A7689] pt-4 border-t border-[#ECEEF2]">
              Informational Notice: These Missouri checklists, portals, and policy summaries are provided to help organize business compliance and do not constitute formal legal or tax representation. Consult a licensed Missouri attorney or CPA before finalizing state filings.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
