import { useEffect, useState, type FormEvent } from 'react';
import {
  CreditCard,
  ExternalLink,
  Gift,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  GiftCheckoutOptions,
  MembershipPlanId,
  OrderRecord,
  PaymentBrand,
  PaymentMethodRecord,
  PaymentProvider,
  PaymentSystemStatus,
  RewardVoucher,
  ShippingAddress,
} from '../types';
import {
  calculateCartTotals,
  formatCardNumberDisplay,
  formatCurrency,
  isValidCardLuhn,
  isValidEmailFormat,
  isValidExpiry,
} from '../utils/commerce';

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  appliedVoucher: RewardVoucher | null;
  onClearVoucher: () => void;
  planId: MembershipPlanId;
  defaultName: string;
  defaultEmail: string;
  paymentMethods: PaymentMethodRecord[];
  paymentStatus: PaymentSystemStatus;
  onSavePaymentMethod: (input: {
    provider: PaymentProvider;
    vaultToken: string;
    brand: PaymentBrand;
    last4: string;
    expMonth: number;
    expYear: number;
    cardholderName: string;
    billingZip: string;
    verified: boolean;
  }) => Promise<PaymentMethodRecord>;
  onStartStripeCheckout: (input: {
    customerName: string;
    customerEmail: string;
    giftWrap: boolean;
    shippingSummary: string;
  }) => Promise<string>;
  onCheckout: (
    customerName: string,
    email: string,
    giftOptions: GiftCheckoutOptions,
    paymentLabel: string,
    shippingAddress: ShippingAddress
  ) => Promise<OrderRecord>;
  onGoToRewards: () => void;
  onManagePaymentMethods: () => void;
}

export function BagDrawer({
  open,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  appliedVoucher,
  onClearVoucher,
  planId,
  defaultName,
  defaultEmail,
  paymentMethods,
  paymentStatus,
  onSavePaymentMethod,
  onStartStripeCheckout,
  onCheckout,
  onGoToRewards,
  onManagePaymentMethods,
}: BagDrawerProps) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('MO');
  const [zip, setZip] = useState('');

  const [selectedMethodId, setSelectedMethodId] = useState<string>('');
  const [addingInlineCard, setAddingInlineCard] = useState(false);
  const [inlineCardNumber, setInlineCardNumber] = useState('');
  const [inlineExpMonth, setInlineExpMonth] = useState('12');
  const [inlineExpYear, setInlineExpYear] = useState('2029');
  const [inlineCvc, setInlineCvc] = useState('');
  const [inlineZip, setInlineZip] = useState('');

  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [monogramNote, setMonogramNote] = useState('');
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [stripeCheckoutUrl, setStripeCheckoutUrl] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (paymentMethods.length > 0) {
      const def = paymentMethods.find((m) => m.isDefault) ?? paymentMethods[0];
      if (!selectedMethodId || !paymentMethods.some((m) => m.id === selectedMethodId)) {
        setSelectedMethodId(def.id);
      }
      setAddingInlineCard(false);
    } else {
      setSelectedMethodId('');
    }
  }, [paymentMethods, selectedMethodId]);

  if (!open) return null;

  const totals = calculateCartTotals(items, appliedVoucher?.discountAmount ?? 0, planId);
  const complimentaryWrap = planId === 'collector' || planId === 'patron';
  const giftWrapFee = giftWrap && !complimentaryWrap ? 12 : 0;
  const grandTotal = Math.round((totals.total + giftWrapFee) * 100) / 100;

  const activeMethod = paymentMethods.find((m) => m.id === selectedMethodId) ?? null;

  const handleClose = () => {
    setError('');
    setStripeCheckoutUrl('');
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  const handleStripeOnlineCheckout = async () => {
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name before launching Stripe Checkout.');
      return;
    }
    if (!isValidEmailFormat(email)) {
      setError('Please enter a valid receipt email address.');
      return;
    }
    setSubmitting(true);
    try {
      const shippingSummary = [street.trim(), city.trim(), stateCode.trim(), zip.trim()]
        .filter(Boolean)
        .join(', ');
      const url = await onStartStripeCheckout({
        customerName: name.trim(),
        customerEmail: email.trim(),
        giftWrap,
        shippingSummary,
      });
      setStripeCheckoutUrl(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to start Stripe Checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name for the order receipt.');
      return;
    }
    if (!isValidEmailFormat(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (street.trim().length < 4 || city.trim().length < 2 || zip.trim().length < 3) {
      setError('Please enter your doorstep shipping street, city, and ZIP code.');
      return;
    }

    setSubmitting(true);
    try {
      let chosenMethod = activeMethod;

      // If no saved method selected or customer chose to add a new card inline, tokenize first
      if (!chosenMethod || addingInlineCard) {
        const digits = inlineCardNumber.replace(/\D/g, '');
        const expM = Number(inlineExpMonth);
        const expY = Number(inlineExpYear);
        const billingZip = (inlineZip.trim() || zip.trim()).slice(0, 12);

        if (!isValidCardLuhn(digits)) {
          setError('Please select a saved payment method or enter a valid card number.');
          setSubmitting(false);
          return;
        }
        if (!isValidExpiry(expM, expY)) {
          setError('Please enter a valid future card expiration date.');
          setSubmitting(false);
          return;
        }
        if (!/^[0-9]{3,4}$/.test(inlineCvc.trim())) {
          setError('Please enter the 3- or 4-digit CVC security code.');
          setSubmitting(false);
          return;
        }

        const resp = await fetch('/api/payments/tokenize-vault', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cardNumber: digits,
            expMonth: expM,
            expYear: expY,
            cvc: inlineCvc.trim(),
            cardholderName: name.trim(),
            billingZip,
          }),
        });
        const tok = (await resp.json()) as {
          provider?: PaymentProvider;
          vaultToken?: string;
          brand?: PaymentBrand;
          last4?: string;
          expMonth?: number;
          expYear?: number;
          cardholderName?: string;
          billingZip?: string;
          verified?: boolean;
          error?: string;
        };

        // Immediately clear raw card details from memory
        setInlineCardNumber('');
        setInlineCvc('');

        if (!resp.ok || !tok.vaultToken || !tok.brand || !tok.last4) {
          setError(tok.error || 'Card validation failed. Please verify your card details.');
          setSubmitting(false);
          return;
        }

        chosenMethod = await onSavePaymentMethod({
          provider: tok.provider ?? 'sandbox_vault',
          vaultToken: tok.vaultToken,
          brand: tok.brand,
          last4: tok.last4,
          expMonth: tok.expMonth ?? expM,
          expYear: tok.expYear ?? expY,
          cardholderName: tok.cardholderName ?? name.trim(),
          billingZip: tok.billingZip ?? billingZip,
          verified: Boolean(tok.verified),
        });
        setSelectedMethodId(chosenMethod.id);
        setAddingInlineCard(false);
      }

      const isWallet =
        chosenMethod.provider === 'apple_pay' || chosenMethod.provider === 'google_pay';
      const paymentLabel = isWallet
        ? chosenMethod.brand
        : `${chosenMethod.brand} •••• ${chosenMethod.last4}`;

      const order = await onCheckout(
        name.trim(),
        email.trim(),
        {
          giftWrap,
          giftMessage: giftMessage.trim(),
          monogramNote: monogramNote.trim(),
        },
        paymentLabel,
        {
          street: street.trim(),
          city: city.trim(),
          state: stateCode.trim().toUpperCase() || 'MO',
          zip: zip.trim(),
        }
      );

      setConfirmedOrder(order);
      setGiftWrap(false);
      setGiftMessage('');
      setMonogramNote('');
      setStep('confirmed');
    } catch {
      setError('Could not complete checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D1829]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#F7F7F9] h-full flex flex-col border-l border-[#D4D8E2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#D4D8E2] flex items-center justify-between">
          <h2 id="bag-title" className="font-display text-xl font-medium text-[#0D1829]">
            {step === 'confirmed'
              ? 'Order Confirmed'
              : step === 'checkout'
              ? 'Secure Online Checkout'
              : 'Shopping Bag'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-5">
              <div className="p-5 bg-white border border-[#D4D8E2] rounded-sm space-y-3">
                <p className="text-xs font-medium text-[#1D5C4B] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Receipt · {confirmedOrder.id}
                </p>
                <h3 className="font-display text-xl font-medium text-[#0D1829]">
                  Thank you, {confirmedOrder.customerName}
                </h3>
                <p className="text-sm text-[#4A576B] leading-relaxed">
                  {confirmedOrder.summary}
                </p>
                <div className="pt-3 border-t border-[#ECEEF2] flex justify-between text-sm tabular-nums">
                  <span className="text-[#4A576B]">
                    {paymentStatus.stripeConfigured ? 'Total paid' : 'Total authorized (Vault)'}
                  </span>
                  <span className="font-mono font-medium text-[#0D1829]">
                    {formatCurrency(confirmedOrder.total)}
                  </span>
                </div>
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[#4A576B]">Rewards points earned</span>
                  <span className="font-medium text-[#846427]">
                    +{confirmedOrder.pointsEarned.toLocaleString()} pts
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
              >
                Continue browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-lg text-[#0D1829] mb-2">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#4A576B] mb-6">
                Explore luxury apparel, home decor, gift sets, heirloom linens, and botanical fragrance.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-sm font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#10233F] hover:text-[#F7F7F9] transition-colors cursor-pointer"
              >
                Explore catalog
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form onSubmit={handlePlaceOrder} noValidate className="space-y-4">
              <div className="p-3 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm text-xs space-y-1">
                <p className="font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  Encrypted PCI-Safe Checkout
                </p>
                <p className="text-[11px] text-[#CBD3DF] leading-relaxed">
                  {paymentStatus.stripeConfigured
                    ? 'Stripe encrypted online checkout is active. Choose Hosted Stripe Checkout or a saved vault payment method below.'
                    : 'Card details are protected with HTTPS/TLS tokenization—raw card numbers and security codes are never stored.'}
                </p>
              </div>

              {/* Customer Details */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#0D1829] mb-1">
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sherese Lynelle Whitmins"
                    className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#0D1829] mb-1">
                    Email for order receipt
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>
              </div>

              {/* Doorstep Shipping Address */}
              <div className="p-4 bg-white border border-[#D4D8E2] rounded-sm space-y-2.5">
                <p className="text-xs font-medium text-[#0D1829]">Insured Shipping Destination</p>
                <input
                  type="text"
                  aria-label="Street address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Street address"
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#0D1829]"
                />
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    aria-label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="col-span-6 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs text-[#0D1829]"
                  />
                  <input
                    type="text"
                    aria-label="State"
                    maxLength={2}
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value.toUpperCase())}
                    placeholder="MO"
                    className="col-span-2 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2 py-1.5 text-xs font-mono text-[#0D1829]"
                  />
                  <input
                    type="text"
                    aria-label="ZIP code"
                    maxLength={10}
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="63101"
                    className="col-span-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs font-mono text-[#0D1829]"
                  />
                </div>
              </div>

              {/* Online Payment Method Selection */}
              <div className="p-4 bg-white border border-[#D4D8E2] rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#0D1829] inline-flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                    Online Payment Method
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onManagePaymentMethods();
                    }}
                    className="text-[11px] font-medium text-[#846427] hover:underline cursor-pointer"
                  >
                    Manage vault →
                  </button>
                </div>

                {paymentStatus.stripeConfigured && (
                  <div className="p-3 bg-[#F7F7F9] border border-[#C9A96E]/60 rounded-sm space-y-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleStripeOnlineCheckout()}
                      className="w-full py-2 px-3 text-xs font-semibold bg-[#080E17] text-[#DFC28B] rounded-sm hover:bg-[#10233F] disabled:opacity-60 cursor-pointer"
                    >
                      Pay Online via Stripe Hosted Checkout · {formatCurrency(grandTotal)}
                    </button>
                    {stripeCheckoutUrl && (
                      <a
                        href={stripeCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10233F] underline"
                      >
                        Open Secure Stripe Checkout Page
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}

                {paymentMethods.length > 0 && !addingInlineCard ? (
                  <div className="space-y-2">
                    {paymentMethods.map((m) => {
                      const isWallet = m.provider === 'apple_pay' || m.provider === 'google_pay';
                      const selected = selectedMethodId === m.id;
                      return (
                        <label
                          key={m.id}
                          className={`flex items-center justify-between gap-2 p-2.5 rounded-sm border text-xs cursor-pointer ${
                            selected
                              ? 'border-[#10233F] bg-[#F7F7F9]'
                              : 'border-[#D4D8E2] bg-white hover:bg-[#F7F7F9]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <input
                              type="radio"
                              name="checkout-payment-method"
                              checked={selected}
                              onChange={() => setSelectedMethodId(m.id)}
                              className="accent-[#10233F]"
                            />
                            <span className="font-medium text-[#0D1829]">
                              {m.brand} {isWallet ? 'Wallet' : `•••• ${m.last4}`}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#4A576B]">
                            {isWallet
                              ? 'Express'
                              : `Exp ${String(m.expMonth).padStart(2, '0')}/${m.expYear}`}
                          </span>
                        </label>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setAddingInlineCard(true)}
                      className="text-[11px] font-medium text-[#10233F] underline cursor-pointer"
                    >
                      + Use a different card
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {paymentMethods.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setAddingInlineCard(false)}
                        className="text-[11px] text-[#4A576B] underline cursor-pointer"
                      >
                        ← Choose from saved vault cards
                      </button>
                    )}
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Card number"
                      autoComplete="cc-number"
                      maxLength={23}
                      value={inlineCardNumber}
                      onChange={(e) => setInlineCardNumber(formatCardNumberDisplay(e.target.value))}
                      placeholder="Card number (e.g. 4242 4242 4242 4242)"
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs font-mono text-[#0D1829]"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        aria-label="Expiration month"
                        value={inlineExpMonth}
                        onChange={(e) => setInlineExpMonth(e.target.value)}
                        className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2 py-1.5 text-xs font-mono"
                      >
                        {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                          <option key={m} value={String(m)}>
                            {String(m).padStart(2, '0')}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Expiration year"
                        value={inlineExpYear}
                        onChange={(e) => setInlineExpYear(e.target.value)}
                        className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2 py-1.5 text-xs font-mono"
                      >
                        {Array.from({ length: 10 }, (_, idx) => 2026 + idx).map((y) => (
                          <option key={y} value={String(y)}>
                            {y}
                          </option>
                        ))}
                      </select>
                      <input
                        type="password"
                        inputMode="numeric"
                        aria-label="CVC security code"
                        autoComplete="cc-csc"
                        maxLength={4}
                        value={inlineCvc}
                        onChange={(e) => setInlineCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="CVC"
                        className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label="Billing ZIP"
                      maxLength={12}
                      value={inlineZip}
                      onChange={(e) => setInlineZip(e.target.value)}
                      placeholder="Billing ZIP (optional if same as shipping)"
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs font-mono text-[#0D1829]"
                    />
                  </div>
                )}
              </div>

              {/* Luxury Boutique Gift Presentation */}
              <div className="p-4 bg-white border border-[#D4D8E2] rounded-sm space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 accent-[#10233F] w-4 h-4"
                  />
                  <span className="text-xs text-[#0D1829] leading-relaxed">
                    <strong className="inline-flex items-center gap-1">
                      <Gift className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                      Signature Midnight Navy & Gold Gift Wrapping
                    </strong>{' '}
                    ({complimentaryWrap ? 'Complimentary with your plan' : '+$12.00'}) — linen ribbon & presentation box.
                  </span>
                </label>

                <input
                  id="gift-card-msg"
                  type="text"
                  aria-label="Handwritten Gift Card Message"
                  maxLength={120}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Handwritten gift card note (optional)"
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#0D1829]"
                />
                <input
                  id="monogram-note"
                  type="text"
                  aria-label="Monogram or delivery note"
                  maxLength={60}
                  value={monogramNote}
                  onChange={(e) => setMonogramNote(e.target.value)}
                  placeholder="Monogram initials or delivery instructions (optional)"
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#0D1829]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#9B2C2C]">
                  {error}
                </p>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-2.5 text-sm font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer tabular-nums"
                >
                  <Lock className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  {submitting ? 'Processing...' : `Pay & Place Order · ${formatCurrency(grandTotal)}`}
                </button>
              </div>
            </form>
          ) : (
            <ul className="divide-y divide-[#D4D8E2]">
              {items.map((item) => (
                <li key={`${item.productId}-${item.variantId}`} className="py-4 flex gap-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover bg-[#ECEEF2] rounded-sm shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-[#0D1829] truncate">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#4A576B] hover:text-[#9B2C2C] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-[#4A576B] mb-2">{item.variantName}</p>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#D4D8E2] bg-white rounded-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, -1)}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#ECEEF2] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="px-2.5 text-xs font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, 1)}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#ECEEF2] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono text-sm text-[#0D1829] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && step === 'bag' && (
          <div className="border-t border-[#D4D8E2] bg-white p-6 space-y-3">
            {appliedVoucher ? (
              <div className="flex items-center justify-between text-xs text-[#1D5C4B] bg-[#ECEEF2] px-3 py-2 rounded-sm">
                <span>Applied: {appliedVoucher.label}</span>
                <button
                  type="button"
                  onClick={onClearVoucher}
                  className="underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToRewards();
                }}
                className="text-xs text-[#846427] hover:underline cursor-pointer"
              >
                Redeem a rewards voucher for this bag →
              </button>
            )}

            <dl className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#4A576B]">
                <dt>Subtotal</dt>
                <dd className="font-mono">{formatCurrency(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#1D5C4B]">
                  <dt>Rewards credit</dt>
                  <dd className="font-mono">-{formatCurrency(totals.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#4A576B]">
                <dt>Shipping</dt>
                <dd className="font-mono">
                  {totals.shipping === 0 ? 'Free' : formatCurrency(totals.shipping)}
                </dd>
              </div>
              <div className="pt-2 border-t border-[#ECEEF2] flex justify-between font-medium text-[#0D1829]">
                <dt>Total</dt>
                <dd className="font-mono">{formatCurrency(totals.total)}</dd>
              </div>
              <p className="text-xs text-[#846427]">
                Earns +{totals.pointsEarned.toLocaleString()} rewards points
              </p>
            </dl>

            <button
              type="button"
              onClick={() => {
                if (!name && defaultName) setName(defaultName);
                if (!email && defaultEmail) setEmail(defaultEmail);
                setStep('checkout');
              }}
              className="w-full py-3 px-5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
            >
              Proceed to secure online checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
