import { useMemo, useState, type FormEvent } from 'react';
import {
  Gift,
  Mail,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type {
  Product,
  ProductCategory,
  SiteContent,
  StoreEmailCategory,
} from '../types';
import { HERO_IMAGE } from '../data/seedData';
import { formatCurrency, isValidEmailFormat } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface GiftShopConciergeViewProps {
  siteContent: SiteContent;
  products: Product[];
  defaultName: string;
  defaultEmail: string;
  onInspectProduct: (product: Product, variantId: string) => void;
  onQuickAdd: (product: Product, variantId: string) => void;
  onAddGiftCardToBag: (amount: number, recipientName: string, message: string) => void;
  onSubmitCustomerEmail: (input: {
    category: StoreEmailCategory;
    fromName: string;
    fromEmail: string;
    subject: string;
    body: string;
  }) => Promise<void>;
  onOpenAssistant: () => void;
}

const GIFT_AMOUNTS = [50, 100, 250, 500];

const GIFT_FILTERS: Array<ProductCategory | 'Boutique Highlights'> = [
  'Boutique Highlights',
  'Gift Sets',
  'Luxury Apparel',
  'Home Decor',
  'Home Fragrance',
];

export function GiftShopConciergeView({
  siteContent,
  products,
  defaultName,
  defaultEmail,
  onInspectProduct,
  onQuickAdd,
  onAddGiftCardToBag,
  onSubmitCustomerEmail,
  onOpenAssistant,
}: GiftShopConciergeViewProps) {
  const [giftFilter, setGiftFilter] = useState<ProductCategory | 'Boutique Highlights'>(
    'Boutique Highlights'
  );

  // Digital E-Gift Card Studio
  const [cardAmount, setCardAmount] = useState<number>(100);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [cardFeedback, setCardFeedback] = useState('');

  // Client Care / Virtual Styling / Return Request Form
  const [careTab, setCareTab] = useState<
    'customer_inquiry' | 'styling_request' | 'return_exchange'
  >('customer_inquiry');
  const [senderName, setSenderName] = useState(defaultName);
  const [senderEmail, setSenderEmail] = useState(defaultEmail);
  const [orderOrRoomRef, setOrderOrRoomRef] = useState('');
  const [careMessage, setCareMessage] = useState('');
  const [careStatus, setCareStatus] = useState('');
  const [careError, setCareError] = useState('');
  const [sendingCare, setSendingCare] = useState(false);

  const curatedProducts = useMemo(() => {
    if (giftFilter === 'Boutique Highlights') {
      const priority = new Set(['Gift Sets', 'Luxury Apparel', 'Home Decor', 'Home Fragrance']);
      return products.filter((p) => priority.has(p.category)).slice(0, 6);
    }
    return products.filter((p) => p.category === giftFilter);
  }, [products, giftFilter]);

  const handleAddGiftCard = (e: FormEvent) => {
    e.preventDefault();
    setCardFeedback('');
    const targetName = recipientName.trim() || 'A Cherished Guest';
    onAddGiftCardToBag(cardAmount, targetName, giftNote.trim());
    if (recipientEmail.trim() && isValidEmailFormat(recipientEmail)) {
      void onSubmitCustomerEmail({
        category: 'gift_card',
        fromName: defaultName || 'Gift Buyer',
        fromEmail: defaultEmail || recipientEmail.trim(),
        subject: `Digital E-Gift Card Request (${formatCurrency(cardAmount)}) for ${targetName}`,
        body: `Recipient: ${targetName} (${recipientEmail.trim()})\nAmount: ${formatCurrency(
          cardAmount
        )}\nPersonal Note: ${giftNote.trim() || 'With warmest wishes from The Lynelle Collection.'}`,
      });
    }
    setCardFeedback(
      `Added ${formatCurrency(cardAmount)} Lynelle Digital E-Gift Card for ${targetName} to your shopping bag.`
    );
    setRecipientName('');
    setRecipientEmail('');
    setGiftNote('');
  };

  const handleCareSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCareError('');
    setCareStatus('');
    if (senderName.trim().length < 2 || !isValidEmailFormat(senderEmail)) {
      setCareError('Please include your name and a valid email address so we can reply.');
      return;
    }
    if (careMessage.trim().length < 10) {
      setCareError('Please share a brief note (at least 10 characters) so our concierge can assist.');
      return;
    }

    const subjectPrefix =
      careTab === 'styling_request'
        ? 'Virtual Private Styling Consultation'
        : careTab === 'return_exchange'
        ? '30-Day White-Glove Return / Exchange Request'
        : 'Direct Store Concierge Inquiry';

    setSendingCare(true);
    try {
      await onSubmitCustomerEmail({
        category: careTab,
        fromName: senderName.trim(),
        fromEmail: senderEmail.trim().toLowerCase(),
        subject: orderOrRoomRef.trim()
          ? `${subjectPrefix} — ${orderOrRoomRef.trim()}`
          : subjectPrefix,
        body: careMessage.trim(),
      });
      setCareMessage('');
      setOrderOrRoomRef('');
      setCareStatus(
        `Delivered directly to ${siteContent.storeEmailAddress}. We will respond promptly in writing.`
      );
    } catch {
      setCareError('Could not deliver your message right now. Please try again.');
    } finally {
      setSendingCare(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-16">
      {/* Online-Only Luxury Boutique & Gift Shop Header */}
      <section className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-medium tracking-[0.14em] text-[#DFC28B]">
            Online Luxury Boutique · Gift Shop · Apparel & Home Decor
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium text-[#F7F2E7] leading-[1.08]">
            Delivered with White-Glove Grace—Direct to Your Door
          </h1>
          <p className="text-sm md:text-base text-[#CBD3DF] leading-relaxed max-w-2xl">
            Designed from the ground up as a complete online luxury house—no brick-and-mortar detour required. Choose signature midnight-navy & champagne-gold gift wrapping, instant e-gift cards, virtual home & wardrobe styling, and direct concierge care.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="px-5 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
            >
              Speak with {siteContent.assistantName}
            </button>
            <a
              href="#client-care-desk"
              className="px-5 py-2.5 text-xs font-medium border border-[#C9A96E]/55 text-[#F7F2E7] rounded-sm hover:bg-[#10233F]"
            >
              Email {siteContent.storeEmailAddress}
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 bg-[#0F1B2E] border border-[#243652] rounded-sm space-y-1.5">
            <Truck className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            <p className="font-semibold text-[#F7F2E7]">Insured Doorstep Shipping</p>
            <p className="text-[#B7C2D1] leading-relaxed">
              {siteContent.shippingPolicySummary}
            </p>
          </div>
          <div className="p-4 bg-[#0F1B2E] border border-[#243652] rounded-sm space-y-1.5">
            <RefreshCw className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            <p className="font-semibold text-[#F7F2E7]">30-Day White-Glove Returns</p>
            <p className="text-[#B7C2D1] leading-relaxed">
              {siteContent.returnsPolicySummary}
            </p>
          </div>
          <div className="p-4 bg-[#0F1B2E] border border-[#243652] rounded-sm space-y-1.5">
            <Gift className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            <p className="font-semibold text-[#F7F2E7]">Signature Gift Presentation</p>
            <p className="text-[#B7C2D1] leading-relaxed">
              Add midnight-navy linen wrapping, wax seal & a handwritten message card in your bag.
            </p>
          </div>
          <div className="p-4 bg-[#0F1B2E] border border-[#243652] rounded-sm space-y-1.5">
            <ShieldCheck className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            <p className="font-semibold text-[#F7F2E7]">Authenticity Guaranteed</p>
            <p className="text-[#B7C2D1] leading-relaxed">
              Every apparel, decor, and gift piece is inspected and backed by S.S. Whitmins Company.
            </p>
          </div>
        </div>
      </section>

      {/* Section 1: Curated Gift Shop, Luxury Apparel & Home Decor */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D4D8E2] pb-5">
          <div>
            <p className="text-xs font-medium text-[#846427]">Boutique & Gift Salon</p>
            <h2 className="font-display text-3xl md:text-4xl font-medium text-[#0D1829]">
              Gift Sets, Luxury Apparel & Home Decor
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {GIFT_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGiftFilter(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                  giftFilter === cat
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {curatedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onInspect={onInspectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* Section 2: Instant Digital E-Gift Card Studio */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/50 rounded-sm p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <img
              src="/assets/aistudio/ssw-crest.jpg"
              alt="S.S. Whitmins crest"
              className="w-12 h-12 rounded-sm object-cover"
            />
            <span className="text-xs font-mono tracking-[0.14em] text-[#DFC28B]">
              DIGITAL GIFT CERTIFICATE
            </span>
          </div>

          <div className="space-y-2 py-4">
            <p className="text-xs text-[#B7C2D1]">The Lynelle Collection · S.S. Whitmins Company</p>
            <p className="font-display text-5xl font-medium text-[#DFC28B] tabular-nums">
              {formatCurrency(cardAmount)}
            </p>
            <p className="font-display italic text-lg text-[#F7F2E7]">
              For {recipientName.trim() || 'A Cherished Recipient'}
            </p>
            <p className="text-xs text-[#CBD3DF] leading-relaxed">
              “{giftNote.trim() || 'Wishing you timeless warmth, beauty, and serenity at home.'}”
            </p>
          </div>

          <div className="pt-4 border-t border-[#1D2B40] flex items-center justify-between text-[11px] text-[#94A2B8]">
            <span>Redeemable online anytime · Never expires</span>
            <span>No shipping wait</span>
          </div>
        </div>

        <form
          onSubmit={handleAddGiftCard}
          className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-5"
        >
          <div>
            <p className="text-xs font-medium text-[#846427]">Instant Luxury Gifting</p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
              Create a Digital E-Gift Card
            </h2>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#4A576B] mb-2">Select Amount</span>
            <div className="grid grid-cols-4 gap-2.5">
              {GIFT_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCardAmount(amt)}
                  className={`py-2.5 text-sm font-mono font-medium rounded-sm border transition-colors cursor-pointer ${
                    cardAmount === amt
                      ? 'bg-[#10233F] text-[#DFC28B] border-[#10233F]'
                      : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2] hover:border-[#10233F]'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g., Sherese Whitmins"
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A576B] mb-1">
                Recipient Email (Optional Delivery Notice)
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A576B] mb-1">
              Personal Card Message
            </label>
            <textarea
              rows={2}
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Write a heartfelt dedication for the recipient..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>

          {cardFeedback && (
            <p role="status" className="text-xs text-[#1D5C4B]">
              {cardFeedback}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
          >
            <Gift className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            Add {formatCurrency(cardAmount)} E-Gift Card to Bag
          </button>
        </form>
      </section>

      {/* Section 3: Direct Store Email, Virtual Styling & 30-Day Return Desk */}
      <section
        id="client-care-desk"
        className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-10 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECEEF2] pb-5">
          <div>
            <p className="text-xs font-medium text-[#846427]">Direct Online Client Care</p>
            <h2 className="font-display text-3xl font-medium text-[#0D1829]">
              Store Email, Virtual Styling & Returns
            </h2>
            <p className="text-sm text-[#4A576B] mt-1">
              Messages deliver directly into our official store inbox ({siteContent.storeEmailAddress}).
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#ECEEF2] rounded-sm">
            {(
              [
                ['customer_inquiry', 'Email Our Store', Mail],
                ['styling_request', 'Virtual Styling', Sparkles],
                ['return_exchange', 'Return / Exchange', PackageCheck],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCareTab(key);
                  setCareStatus('');
                  setCareError('');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                  careTab === key
                    ? 'bg-white text-[#0D1829]'
                    : 'text-[#4A576B] hover:text-[#0D1829]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCareSubmit} noValidate className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">Your Name</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your full name"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">Your Email</label>
            <input
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">
              {careTab === 'return_exchange'
                ? 'Order Number (e.g., ord-...)'
                : careTab === 'styling_request'
                ? 'Room, Occasion or Wardrobe Goal'
                : 'Subject / Topic'}
            </label>
            <input
              type="text"
              value={orderOrRoomRef}
              onChange={(e) => setOrderOrRoomRef(e.target.value)}
              placeholder={
                careTab === 'return_exchange'
                  ? 'Order # and item name'
                  : careTab === 'styling_request'
                  ? 'e.g., Master bedroom & evening gift suite'
                  : 'e.g., Custom gift bundle inquiry'
              }
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>

          <div className="md:col-span-12">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">Message</label>
            <textarea
              rows={4}
              value={careMessage}
              onChange={(e) => setCareMessage(e.target.value)}
              placeholder={
                careTab === 'return_exchange'
                  ? 'Let us know whether you prefer a complimentary exchange, store credit, or insured return label...'
                  : careTab === 'styling_request'
                  ? 'Share your color palette, sizing preferences, or gift recipients so our stylist can curate personalized recommendations...'
                  : 'How may S.S. Whitmins Company serve you today?'
              }
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3.5 py-2.5 text-sm text-[#0D1829]"
            />
          </div>

          <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3">
            <div>
              {careError && (
                <p role="alert" className="text-xs text-[#9B2C2C]">
                  {careError}
                </p>
              )}
              {careStatus && (
                <p role="status" className="text-xs text-[#1D5C4B]">
                  {careStatus}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={sendingCare}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
            >
              <Mail className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
              {sendingCare ? 'Delivering...' : 'Send to Store Concierge'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export { HERO_IMAGE as GIFT_CARD_THUMB };
