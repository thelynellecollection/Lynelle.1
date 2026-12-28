import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  FileText,
  FolderOpen,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { PayrollEntryRecord, StoreDocumentRecord } from '../../types';

interface BenefitsAndInsuranceHubProps {
  mode: 'owner' | 'employee';
  brandName: string;
  payrollEntries?: PayrollEntryRecord[];
  storeDocuments?: StoreDocumentRecord[];
  onOpenStoreFiles?: () => void;
  onOpenPayroll?: () => void;
  onContactHr?: () => void;
}

const STORAGE_KEY = 'ssw_owner_benefits_insurance_checks_v1';

const HEALTH_BENEFIT_OPTIONS = [
  {
    id: 'qsehra',
    title: 'QSEHRA / ICHRA Tax-Free Health Stipend (Recommended Under 50 Staff)',
    badge: 'Tax-Free For Owner & Staff',
    summary:
      'S.S. Whitmins Company reimburses each eligible employee tax-free each month toward their individual health insurance premiums and qualified medical expenses.',
    portalLabel: 'HealthCare.gov Small Business SHOP / HRA Guide',
    url: 'https://www.healthcare.gov/small-businesses/learn-more/qsehra/',
  },
  {
    id: 'shop',
    title: 'Small Business Health Options Program (SHOP)',
    badge: 'Group Medical & Dental',
    summary:
      'Explore small-group medical and dental plans starting with 1+ W-2 employees and check eligibility for the IRS Small Business Health Care Tax Credit (up to 50% of premiums).',
    portalLabel: 'Visit HealthCare.gov SHOP Exchange',
    url: 'https://www.healthcare.gov/small-businesses/',
  },
  {
    id: 'mo_chamber',
    title: 'Missouri Chamber Benefit Plan (Small-Group MEWA)',
    badge: 'Missouri Group Rates',
    summary:
      'Missouri small businesses (2–50 employees) can pool together for Fortune 500-style Anthem BlueCross BlueShield medical, dental, vision & life rates.',
    portalLabel: 'Missouri Chamber Benefit Plan',
    url: 'https://mochamber.com/membership/benefit-plan/',
  },
  {
    id: 'supplemental',
    title: 'Aflac / Supplemental Vision, Dental, Accident & Life',
    badge: 'Employee Perks',
    summary:
      'Optional pre-tax dental, vision, hospital indemnity, short-term disability, and accident cash benefits—plus 25% Lynelle Collection boutique discount & 0% layaway privilege.',
    portalLabel: 'Explore Aflac Small Business Benefits',
    url: 'https://www.aflac.com/business/',
  },
];

const EMPLOYEE_TAX_INSURANCE_ITEMS = [
  {
    code: 'W-4 & MO W-4',
    title: 'Federal & Missouri Employee Income Tax Withholding',
    detail:
      'Collected on every onboarding packet and filed inside Store Files Cabinet. Controls federal income tax + Missouri state tax deducted on each paycheck.',
  },
  {
    code: 'FICA (7.65% Match)',
    title: 'Social Security (6.2%) & Medicare (1.45%) Protection',
    detail:
      'Withheld from employee paychecks and matched dollar-for-dollar by S.S. Whitmins Company so every team member earns retirement & Medicare credits.',
  },
  {
    code: 'MO SUTA & IRS 940',
    title: 'Unemployment Insurance (Employer Paid)',
    detail:
      'S.S. Whitmins Company pays Federal FUTA (Form 940) and Missouri Division of Employment Security SUTA quarterly—zero cost deducted from employees.',
  },
  {
    code: 'SEC. 125 / QSEHRA',
    title: 'Pre-Tax Health Benefit & Insurance Deductions',
    detail:
      'Approved health stipends and Section 125 medical/dental/vision premiums reduce taxable wages for employees and lower employer FICA payroll taxes.',
  },
  {
    code: 'FORM W-2 / 941',
    title: 'Quarterly 941 / MO-941 & Annual W-2 Tax Statements',
    detail:
      'Private pay stubs track YTD gross pay & taxes in real time. Official W-2 wage & insurance benefit statements (Box 12 Code DD / FF) issue every January.',
  },
];

const BUSINESS_OWNER_INSURANCE = [
  {
    id: 'bop_cgl',
    title: "Business Owner's Policy (BOP) + Commercial General Liability",
    coverage: '$1M / $2M Recommended Protection',
    why: 'Protects S.S. Whitmins Company & Owner against studio premises claims, shipping-room liability, customer property claims, and commercial stock/equipment.',
    carrier: 'Next Insurance / The Hartford / Hiscox',
    url: 'https://www.nextinsurance.com/business/retail-store-insurance/',
  },
  {
    id: 'product_liab',
    title: 'Product & Apothecary Candle / Skincare Liability',
    coverage: 'Essential for Handmade & Boutique Goods',
    why: 'Specifically covers botanical candles, room sprays, essential oils, ceramic dishware, and textile/leather accessories sold online & in-store.',
    carrier: 'Hiscox Small Business',
    url: 'https://www.hiscox.com/small-business-insurance',
  },
  {
    id: 'workers_comp',
    title: 'Missouri Workers’ Compensation Insurance',
    coverage: 'Mandatory at 5+ Staff (or Voluntary Coverage)',
    why: 'Covers employee medical care & wage replacement for packing/lifting/studio injuries and satisfies Missouri Department of Labor posting rules.',
    carrier: 'Missouri Division of Workers’ Comp / MEM',
    url: 'https://labor.mo.gov/dwc/employers',
  },
  {
    id: 'owner_key',
    title: 'Owner Personal Health, Key-Person Life & Disability Insurance',
    coverage: 'Owner & Family Protection (Sherese Lynelle Legacy)',
    why: 'Protects founder income, family financial security, and business continuity during growth or medical leave.',
    carrier: 'State Farm / Policygenius Small Business',
    url: 'https://www.statefarm.com/small-business-insurance',
  },
  {
    id: 'cyber_cargo',
    title: 'E-Commerce Cyber Liability & Transit Cargo Coverage',
    coverage: 'Online Checkout & Wholesale Inventory',
    why: 'Protects digital storefront orders, customer communications, wholesale cartons in freight transit, and boutique gift shipments.',
    carrier: 'The Hartford Cyber & Inland Marine',
    url: 'https://www.thehartford.com/cyber-insurance',
  },
];

export const BenefitsAndInsuranceHub: React.FC<BenefitsAndInsuranceHubProps> = ({
  mode,
  brandName,
  payrollEntries = [],
  storeDocuments = [],
  onOpenStoreFiles,
  onOpenPayroll,
  onContactHr,
}) => {
  const [activePolicies, setActivePolicies] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
      }
    } catch {
      // Ignore storage error
    }
    return ['qsehra', 'bop_cgl'];
  });

  const togglePolicy = (id: string) => {
    if (mode !== 'owner') return;
    setActivePolicies((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const insuranceDocs = storeDocuments.filter(
    (d) =>
      d.folder === 'Insurance & Leases' ||
      d.folder === 'Tax & IRS/MO' ||
      d.folder === 'Payroll & Employee Files'
  );

  const totalYtdWithholding = payrollEntries.reduce((acc, p) => acc + p.taxWithholding, 0);
  const totalYtdEmployerTax = payrollEntries.reduce((acc, p) => acc + p.employerTaxEstimate, 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC28B] inline-flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
            {mode === 'owner'
              ? 'Owner & Employee Health, Benefits, Payroll Tax & Insurance Center'
              : 'All-Employee Access · Health Coverage, Benefits, Tax Info & Store Insurance'}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium">
            Employee Health Benefits, Payroll Insurance Taxes &amp; Business Coverage
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD3DF] max-w-2xl">
            {mode === 'owner'
              ? `Configure health coverage stipends & group benefits for ${brandName} staff, review employee insurance & payroll tax withholdings, and manage Owner & Business insurance policies.`
              : `Every ${brandName} employee has clear access to available health coverage options, store perks, payroll insurance tax withholdings, and official store liability & workers' comp protection details.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {mode === 'owner' && onOpenStoreFiles && (
            <button
              type="button"
              onClick={onOpenStoreFiles}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#C9A96E] text-[#080E17] text-xs font-bold hover:bg-[#D9BC84] cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              File Policy / Tax Docs
            </button>
          )}
          {onOpenPayroll && (
            <button
              type="button"
              onClick={onOpenPayroll}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A96E]/60 text-[#DFC28B] text-xs font-semibold hover:bg-[#10233F] cursor-pointer"
            >
              <DollarSign className="w-4 h-4" />
              {mode === 'owner' ? 'Open Payroll & Tax Calc' : 'View My Pay & Tax Stubs'}
            </button>
          )}
          {onContactHr && (
            <button
              type="button"
              onClick={onContactHr}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#294166] text-[#E5E9F0] text-xs font-semibold hover:bg-[#10233F] cursor-pointer"
            >
              <Users className="w-4 h-4" />
              Ask HR / Enroll
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Employee Health Coverage & Benefits */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Employee Health Coverage &amp; Store Benefits
            </p>
            <h3 className="font-display text-2xl text-[#0D1829] mt-0.5">
              Available Health Plans, Stipends &amp; Associate Perks
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#1D5C4B] bg-[#EEF5F1] px-3 py-1 rounded-sm">
            25% Staff Merchandise Discount + Paid Sick / Family Leave Policy Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HEALTH_BENEFIT_OPTIONS.map((opt) => {
            const enabled = activePolicies.includes(opt.id);
            return (
              <div
                key={opt.id}
                className={`p-5 rounded-sm border flex flex-col justify-between gap-3 ${
                  enabled
                    ? 'bg-[#FAF8F4] border-[#C9A96E]'
                    : 'bg-[#F7F7F9] border-[#D4D8E2]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#846427]">
                      {opt.badge}
                    </span>
                    {mode === 'owner' ? (
                      <button
                        type="button"
                        onClick={() => togglePolicy(opt.id)}
                        className={`px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer ${
                          enabled
                            ? 'bg-[#1D5C4B] text-white'
                            : 'bg-white border border-[#D4D8E2] text-[#4A576B]'
                        }`}
                      >
                        {enabled ? '✓ Offered to Staff' : 'Mark Offered'}
                      </button>
                    ) : (
                      enabled && (
                        <span className="px-2 py-0.5 bg-[#1D5C4B] text-white text-[10px] font-semibold rounded-sm">
                          Active Option
                        </span>
                      )
                    )}
                  </div>
                  <h4 className="font-serif text-lg font-medium text-[#0D1829]">{opt.title}</h4>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{opt.summary}</p>
                </div>
                <a
                  href={opt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10233F] hover:text-[#846427]"
                >
                  {opt.portalLabel}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Employee Insurance & Payroll Tax Information */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427] inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Employee Insurance &amp; Tax Information
            </p>
            <h3 className="font-display text-2xl text-[#0D1829] mt-0.5">
              W-4 / MO-W4 Withholdings, FICA, SUTA &amp; Pre-Tax Benefit Rules
            </h3>
          </div>
          {mode === 'owner' && payrollEntries.length > 0 && (
            <div className="text-xs font-mono text-[#0D1829] bg-[#F7F7F9] border border-[#D4D8E2] px-3 py-1.5 rounded-sm">
              Employee Tax Withheld: ${totalYtdWithholding.toFixed(2)} · Employer Match Est: $
              {totalYtdEmployerTax.toFixed(2)}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMPLOYEE_TAX_INSURANCE_ITEMS.map((item) => (
            <div
              key={item.code}
              className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm space-y-1.5"
            >
              <span className="inline-block px-2 py-0.5 bg-[#10233F] text-[#DFC28B] font-mono text-[10px] font-bold rounded-sm">
                {item.code}
              </span>
              <h4 className="text-sm font-semibold text-[#0D1829]">{item.title}</h4>
              <p className="text-xs text-[#4A576B] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Business Insurance & Owner's Insurance Hub */}
      <div className="bg-white border border-[#C9A96E]/60 rounded-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427] inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Business Insurance &amp; Owner&apos;s Insurance Protection
            </p>
            <h3 className="font-display text-2xl text-[#0D1829] mt-0.5">
              Commercial Liability, Workers&apos; Comp &amp; Owner Personal Policies
            </h3>
          </div>
          {mode === 'owner' && onOpenStoreFiles && (
            <button
              type="button"
              onClick={onOpenStoreFiles}
              className="text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer self-start sm:self-auto"
            >
              Upload / Renew Policies in Store Files →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BUSINESS_OWNER_INSURANCE.map((ins) => {
            const active = activePolicies.includes(ins.id);
            return (
              <div
                key={ins.id}
                className={`p-5 rounded-sm border flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-[#FAF8F4] border-[#C9A96E]'
                    : 'bg-[#F7F7F9] border-[#D4D8E2]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#846427] shrink-0 mt-0.5" />
                    {mode === 'owner' && (
                      <button
                        type="button"
                        onClick={() => togglePolicy(ins.id)}
                        className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-[#1D5C4B] text-white'
                            : 'bg-white border border-[#D4D8E2] text-[#4A576B]'
                        }`}
                      >
                        {active ? '✓ Policy On File' : 'Track Policy'}
                      </button>
                    )}
                  </div>
                  <h4 className="font-serif text-lg text-[#0D1829] leading-snug">{ins.title}</h4>
                  <p className="text-[11px] font-semibold text-[#846427]">{ins.coverage}</p>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{ins.why}</p>
                </div>
                <a
                  href={ins.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10233F] hover:text-[#846427]"
                >
                  {ins.carrier}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>

        {insuranceDocs.length > 0 && (
          <div className="pt-3 border-t border-[#ECEEF2] space-y-2">
            <p className="text-xs font-semibold text-[#0D1829] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#1D5C4B]" />
              Filed Tax &amp; Insurance Certificates on Record ({insuranceDocs.length})
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {insuranceDocs.map((d) => (
                <div
                  key={d.id}
                  className="px-3.5 py-2.5 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#0D1829]">{d.title}</p>
                    <p className="text-[11px] text-[#4A576B]">
                      {d.folder} · Ref: {d.referenceNumber} · Exp: {d.expirationDate}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-sm ${
                      d.status === 'needs_renewal'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {d.status === 'needs_renewal' ? 'Renew Soon' : 'Active'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
