import React, { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Mail,
  Plus,
  Printer,
  Scissors,
  Trash2,
} from 'lucide-react';
import type { CommsLogItem } from '../../types';
import { downloadCouponBookHtml, type PrintableCouponItem } from '../../utils/portableKit';

interface MailedCouponBookStudioProps {
  brandName: string;
  businessPhone: string;
  storeEmailAddress: string;
  onLogComm: (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => Promise<void>;
}

const STORAGE_KEY = 'ssw_mailed_coupon_book_v1';

const DEFAULT_COUPONS: PrintableCouponItem[] = [
  {
    id: 'cpn-1',
    code: 'LYNELLE15',
    headline: '15% Off Any Full Storefront Order',
    discountBadge: '15% OFF',
    details: 'Valid on candles, Belgian flax linens, stoneware tableware, and luxury apparel.',
    expiresLabel: 'Dec 31, 2027',
  },
  {
    id: 'cpn-2',
    code: 'FREECANDLE',
    headline: 'Complimentary Travel Votive Candle',
    discountBadge: 'FREE GIFT',
    details: 'Enjoy a complimentary Signature Amber Votive with any $85+ boutique order or layaway start.',
    expiresLabel: 'Dec 31, 2027',
  },
  {
    id: 'cpn-3',
    code: 'LAYAWAYVIP',
    headline: '$20 Credit on Any 0% Interest Layaway Plan',
    discountBadge: '$20 CREDIT',
    details: 'Apply toward your heirloom gift reservation with 25% down and zero interest.',
    expiresLabel: 'Dec 31, 2027',
  },
  {
    id: 'cpn-4',
    code: 'GIFTWRAPFREE',
    headline: 'Complimentary Navy & Gold Keepsake Box Upgrade',
    discountBadge: 'FREE WRAP',
    details: 'Includes navy honeycomb wrap, gold satin ribbon, and handwritten Sherese Lynelle enclosure card.',
    expiresLabel: 'Dec 31, 2027',
  },
  {
    id: 'cpn-5',
    code: 'FRIEND25',
    headline: '$25 Off Two-Item Family Gift Bundle',
    discountBadge: '$25 OFF',
    details: 'Bring a friend or gift two loved ones together on orders over $140.',
    expiresLabel: 'Dec 31, 2027',
  },
  {
    id: 'cpn-6',
    code: 'GRANDOPEN',
    headline: 'VIP Grand Opening Celebration Bonus',
    discountBadge: 'VIP BONUS',
    details: 'Double Loyalty Rewards Points on your entire Grand Opening celebration order.',
    expiresLabel: 'Grand Opening Season',
  },
];

const DIRECT_MAIL_PARTNERS = [
  {
    name: 'USPS Every Door Direct Mail (EDDM)',
    desc: 'Target entire neighborhood postal routes with printed S.S. Whitmins coupon booklets—no mailing list needed.',
    url: 'https://www.usps.com/business/every-door-direct-mail.htm',
  },
  {
    name: 'Vistaprint Booklets & Direct Mail',
    desc: 'Print stapled old-school perforated coupon books & postcards shipped to customers or ready to stuff.',
    url: 'https://www.vistaprint.com/marketing-materials/booklets',
  },
  {
    name: 'PsPrint Perforated Coupon Books',
    desc: 'Custom perforated tear-out coupon sheets and saddle-stitched booklets with perforation lines.',
    url: 'https://www.psprint.com/coupons',
  },
  {
    name: 'GotPrint Direct Mailing Service',
    desc: 'Full-service booklet printing, addressing, and postal drop campaign management.',
    url: 'https://www.gotprint.com/direct-mail.html',
  },
];

export const MailedCouponBookStudio: React.FC<MailedCouponBookStudioProps> = ({
  brandName,
  businessPhone,
  storeEmailAddress,
  onLogComm,
}) => {
  const [bookletTitle, setBookletTitle] = useState('Seasonal Family & VIP Mailed Coupon Book');
  const [bookletSubtitle, setBookletSubtitle] = useState(
    'Clip along the dotted border and redeem online, in your mobile app, or by calling our Store Concierge!'
  );
  const [coupons, setCoupons] = useState<PrintableCouponItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PrintableCouponItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_COUPONS;
  });

  // Add new coupon form
  const [code, setCode] = useState('');
  const [headline, setHeadline] = useState('');
  const [discountBadge, setDiscountBadge] = useState('20% OFF');
  const [details, setDetails] = useState('');
  const [expiresLabel, setExpiresLabel] = useState('Dec 31, 2027');

  // Mail drop logger
  const [batchLabel, setBatchLabel] = useState('Neighborhood & VIP Family Mail Drop');
  const [recipientNotes, setRecipientNotes] = useState(
    '250 booklets mailed via USPS EDDM + VIP subscriber homes'
  );
  const [partnerChoice, setPartnerChoice] = useState(DIRECT_MAIL_PARTNERS[0].name);
  const [notice, setNotice] = useState('');

  const persistCoupons = (next: PrintableCouponItem[]) => {
    setCoupons(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleAddCoupon = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !headline.trim()) return;
    const item: PrintableCouponItem = {
      id: `cpn-${Date.now()}`,
      code: code.trim().toUpperCase(),
      headline: headline.trim(),
      discountBadge: discountBadge.trim() || 'SPECIAL',
      details: details.trim() || 'Valid online and by Store Phone concierge.',
      expiresLabel: expiresLabel.trim() || 'Dec 31, 2027',
    };
    persistCoupons([item, ...coupons]);
    setCode('');
    setHeadline('');
    setDetails('');
    setNotice(`Added coupon "${item.code}" to your printable mail booklet.`);
  };

  const handleDownloadBooklet = () => {
    const liveAppUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://ais-pre-ax3jh5kfmrbmnbqesyyklb-969499265563.us-east1.run.app';
    downloadCouponBookHtml({
      brandName,
      bookletTitle,
      bookletSubtitle,
      storePhone: businessPhone,
      storeEmail: storeEmailAddress,
      liveAppUrl,
      coupons,
    });
    setNotice('Downloaded Printable Old-School Coupon Booklet (.html) — open and click Print to paper or PDF!');
  };

  const handleLogMailDrop = async (e: FormEvent) => {
    e.preventDefault();
    await onLogComm({
      channel: 'internal',
      direction: 'outbound',
      contactName: `${batchLabel} (${partnerChoice})`.slice(0, 80),
      contactHandle: partnerChoice.slice(0, 100),
      roleTag: 'Customer',
      subject: `Mailed Coupon Book Drop (${coupons.length} tear-out offers)`.slice(0, 120),
      body: (recipientNotes || `${batchLabel} coupon booklet drop scheduled via ${partnerChoice}.`).slice(0, 1200),
      durationSec: 0,
      status: 'sent',
      createdAtLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    });
    setNotice('Logged your Coupon Book Direct-Mail batch in Store Communications Log.');
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC28B] inline-flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
            Old-School Paper Coupon Books · Print &amp; Mail Studio
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium">
            Mailed Perforated Coupon Booklet Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#CBD3DF] max-w-2xl">
            Design classic tear-out paper coupon books to send in the mail to families, neighbors, and VIP customers—print right at home or upload straight to a direct-mail printer below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadBooklet}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C9A96E] text-[#080E17] text-xs font-bold hover:bg-[#D9BC84] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Printable Booklet (.html)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#C9A96E]/60 text-[#DFC28B] text-xs font-semibold hover:bg-[#10233F] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Page
          </button>
        </div>
      </div>

      {notice && (
        <p role="status" className="text-xs text-[#1D5C4B] bg-[#EEF5F1] border border-[#1D5C4B]/30 px-4 py-2.5 rounded-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </p>
      )}

      {/* Booklet Header Config & Add Coupon */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
          <h3 className="font-display text-xl text-[#0D1829]">Booklet Cover &amp; Add Tear-Out Coupon</h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#23324D] mb-1">Booklet Cover Title</label>
              <input
                type="text"
                value={bookletTitle}
                onChange={(e) => setBookletTitle(e.target.value)}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#23324D] mb-1">Booklet Greeting Line</label>
              <input
                type="text"
                value={bookletSubtitle}
                onChange={(e) => setBookletSubtitle(e.target.value)}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
            </div>
          </div>

          <form onSubmit={handleAddCoupon} className="pt-3 border-t border-[#ECEEF2] space-y-3 text-xs">
            <p className="font-semibold text-[#846427] uppercase tracking-wider">Add New Paper Coupon</p>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Code (e.g. SPRING20)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 font-mono uppercase"
              />
              <input
                type="text"
                placeholder="Badge (e.g. 20% OFF)"
                value={discountBadge}
                onChange={(e) => setDiscountBadge(e.target.value)}
                className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
            </div>
            <input
              type="text"
              placeholder="Headline (e.g. $15 Off Any Cashmere or Throw)"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
            <input
              type="text"
              placeholder="Fine print / details..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Expiration date"
                value={expiresLabel}
                onChange={(e) => setExpiresLabel(e.target.value)}
                className="flex-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#10233F] text-white font-semibold rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#DFC28B]" />
                Add Coupon
              </button>
            </div>
          </form>
        </div>

        {/* Classic Old-School Coupon Preview Grid */}
        <div className="lg:col-span-7 bg-[#FAF6EE] border border-[#C9A96E] rounded-sm p-6 space-y-4">
          <div className="bg-[#080E17] text-[#F7F2E7] p-4 rounded-sm border border-[#C9A96E]/60 text-center">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#DFC28B]">
              S.S. Whitmins Company · Old-School Mailed Coupon Book
            </p>
            <h3 className="font-serif text-xl mt-0.5">{brandName} — {bookletTitle}</h3>
            <p className="text-[11px] text-[#CBD3DF] mt-1">{bookletSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {coupons.map((cpn, idx) => (
              <div
                key={cpn.id}
                className="bg-[#FFFDF8] border-2 border-dashed border-[#846427] p-4 rounded-sm flex flex-col justify-between gap-2 relative"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-[#4A576B] flex items-center gap-1">
                    <Scissors className="w-3 h-3 text-[#846427]" />
                    #{String(idx + 1).padStart(3, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-[#080E17] text-[#DFC28B] text-[10px] font-bold rounded-sm">
                      {cpn.discountBadge}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${cpn.code}`}
                      onClick={() => persistCoupons(coupons.filter((c) => c.id !== cpn.id))}
                      className="text-[#9B2C2C] hover:opacity-75 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <h4 className="font-serif text-base font-medium text-[#080E17] leading-snug">
                    {cpn.headline}
                  </h4>
                  <p className="text-[11px] text-[#4A576B] mt-1">{cpn.details}</p>
                </div>
                <div className="pt-2 border-t border-dotted border-[#C9A96E] flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-bold bg-[#F3EAD8] text-[#080E17] px-2 py-0.5 border border-[#C9A96E]">
                    {cpn.code}
                  </span>
                  <span className="text-[#4A576B]">Exp: {cpn.expiresLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Print & Mail Fulfillment Partners + Log Mail Campaign */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#846427]">
              Print &amp; Direct-Mail Partner Companies
            </p>
            <h3 className="font-serif text-2xl text-[#0D1829]">
              Send Your Old-School Coupon Books Through Trusted Mailers
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {DIRECT_MAIL_PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="p-4 bg-[#FAF8F4] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#0D1829]">{partner.name}</p>
                <p className="text-[11px] text-[#4A576B] leading-relaxed">{partner.desc}</p>
              </div>
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#10233F] hover:text-[#846427]"
              >
                Open Mail Partner
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        <form onSubmit={handleLogMailDrop} className="pt-4 border-t border-[#ECEEF2] grid grid-cols-1 md:grid-cols-4 gap-3 text-xs items-end">
          <div>
            <label className="block font-semibold text-[#23324D] mb-1">Mail Batch Title</label>
            <input
              type="text"
              value={batchLabel}
              onChange={(e) => setBatchLabel(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#23324D] mb-1">Mail Partner</label>
            <select
              value={partnerChoice}
              onChange={(e) => setPartnerChoice(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            >
              {DIRECT_MAIL_PARTNERS.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
              <option value="In-House Store Envelopes & Stamps">In-House Envelopes &amp; Stamps</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#23324D] mb-1">Routes / Household Notes</label>
            <input
              type="text"
              value={recipientNotes}
              onChange={(e) => setRecipientNotes(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#10233F] text-white font-semibold rounded-sm hover:bg-[#091528] cursor-pointer h-[38px]"
          >
            <Mail className="w-3.5 h-3.5 text-[#DFC28B]" />
            Log Mailed Batch
          </button>
        </form>
      </div>
    </div>
  );
};
