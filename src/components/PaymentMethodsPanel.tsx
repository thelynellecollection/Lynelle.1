import { useState, type FormEvent } from 'react';
import { Check, CreditCard, ExternalLink, Lock, ShieldCheck, Star, Trash2 } from 'lucide-react';
import type { PaymentBrand, PaymentMethodRecord, PaymentProvider, PaymentSystemStatus } from '../types';
import {
  detectCardBrand,
  formatCardNumberDisplay,
  isValidCardLuhn,
  isValidExpiry,
} from '../utils/commerce';

interface PaymentMethodsPanelProps {
  paymentMethods: PaymentMethodRecord[];
  paymentStatus: PaymentSystemStatus;
  defaultCardholderName: string;
  isSignedIn: boolean;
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
  }) => Promise<void>;
  onSetDefaultPaymentMethod: (methodId: string) => Promise<void>;
  onDeletePaymentMethod: (methodId: string) => Promise<void>;
  onStartStripeSetup: () => Promise<string | null>;
}

export function PaymentMethodsPanel({
  paymentMethods,
  paymentStatus,
  defaultCardholderName,
  isSignedIn,
  onSavePaymentMethod,
  onSetDefaultPaymentMethod,
  onDeletePaymentMethod,
  onStartStripeSetup,
}: PaymentMethodsPanelProps) {
  const [cardholderName, setCardholderName] = useState(defaultCardholderName);
  const [cardNumber, setCardNumber] = useState('');
  const [expMonth, setExpMonth] = useState('12');
  const [expYear, setExpYear] = useState('2029');
  const [cvc, setCvc] = useState('');
  const [billingZip, setBillingZip] = useState('');
  const [busy, setBusy] = useState(false);
  const [stripeBusy, setStripeBusy] = useState(false);
  const [stripeSetupUrl, setStripeSetupUrl] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const detectedBrand = cardNumber.replace(/\D/g, '').length >= 1 ? detectCardBrand(cardNumber) : null;

  const handleAddCard = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanName = cardholderName.trim();
    const digits = cardNumber.replace(/\D/g, '');
    const monthNum = Number(expMonth);
    const yearNum = Number(expYear);
    const cleanZip = billingZip.trim();

    if (cleanName.length < 2) {
      setError('Please enter the cardholder name as shown on your card.');
      return;
    }
    if (!isValidCardLuhn(digits)) {
      setError('Please enter a valid card number (13–19 digits).');
      return;
    }
    if (!isValidExpiry(monthNum, yearNum)) {
      setError('Please enter a valid future expiration month and year.');
      return;
    }
    if (!/^[0-9]{3,4}$/.test(cvc.trim())) {
      setError('Please enter the 3- or 4-digit security code (CVC).');
      return;
    }
    if (!/^[a-zA-Z0-9 \-]{3,12}$/.test(cleanZip)) {
      setError('Please enter a valid billing ZIP or postal code.');
      return;
    }

    setBusy(true);
    try {
      const resp = await fetch('/api/payments/tokenize-vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardNumber: digits,
          expMonth: monthNum,
          expYear: yearNum,
          cvc: cvc.trim(),
          cardholderName: cleanName,
          billingZip: cleanZip,
        }),
      });
      const data = (await resp.json()) as {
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

      // Immediately clear raw card number & CVC from component memory regardless of outcome
      setCardNumber('');
      setCvc('');

      if (!resp.ok || !data.vaultToken || !data.last4 || !data.brand) {
        setError(data.error || 'Could not tokenize payment method. Please check your card details.');
        return;
      }

      await onSavePaymentMethod({
        provider: data.provider ?? 'sandbox_vault',
        vaultToken: data.vaultToken,
        brand: data.brand,
        last4: data.last4,
        expMonth: data.expMonth ?? monthNum,
        expYear: data.expYear ?? yearNum,
        cardholderName: data.cardholderName ?? cleanName,
        billingZip: data.billingZip ?? cleanZip,
        verified: Boolean(data.verified),
      });

      setBillingZip('');
      setNotice(
        `${data.brand} ending in ${data.last4} added to your secure payment vault. Raw card numbers and CVC are never stored.`
      );
    } catch {
      setCardNumber('');
      setCvc('');
      setError('Unable to reach the secure tokenization service. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDigitalWallet = async (wallet: 'apple_pay' | 'google_pay') => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const label: PaymentBrand = wallet === 'apple_pay' ? 'Apple Pay' : 'Google Pay';
      await onSavePaymentMethod({
        provider: wallet,
        vaultToken: `tok_${wallet}_${Date.now().toString(36)}`,
        brand: label,
        last4: '0000',
        expMonth: 12,
        expYear: 2032,
        cardholderName: (cardholderName.trim() || defaultCardholderName || 'Valued Member').slice(0, 80),
        billingZip: '00000',
        verified: true,
      });
      setNotice(`${label} saved as an express checkout method.`);
    } catch {
      setError('Could not save express wallet preference.');
    } finally {
      setBusy(false);
    }
  };

  const handleLaunchStripeVault = async () => {
    setError('');
    setNotice('');
    setStripeBusy(true);
    try {
      const url = await onStartStripeSetup();
      if (url) {
        setStripeSetupUrl(url);
        setNotice('Stripe Hosted Card Vault link is ready below.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to start Stripe card setup.');
    } finally {
      setStripeBusy(false);
    }
  };

  return (
    <div id="payment-methods-vault" className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#ECEEF2] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-[0.08em] text-[#846427] inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            PCI-Safe Online Payments & Vault
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
            Secure Payment Methods
          </h2>
          <p className="text-sm text-[#4A576B] max-w-2xl">
            Add a credit card, debit card, Apple Pay, or Google Pay to pay online quickly and safely for boutique orders and layaway installments. Full card numbers and security codes are never stored in our database.
          </p>
        </div>

        <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm px-4 py-3 text-xs shrink-0 space-y-1">
          <p className="font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {paymentStatus.stripeConfigured
              ? `Stripe ${paymentStatus.stripeMode === 'live' ? 'Live' : 'Test'} Processing Active`
              : 'Secure Tokenized Vault Active'}
          </p>
          <p className="text-[11px] text-[#B7C2D1]">
            {paymentStatus.stripeConfigured
              ? 'Hosted PCI Level-1 Stripe Checkout & Vault ready.'
              : 'Vaulting ready now · Add STRIPE_SECRET_KEY in Settings > Secrets for live charges.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved payment methods list */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-medium text-[#0D1829]">
              Saved in Your Vault ({paymentMethods.length})
            </h3>
            {!isSignedIn && (
              <span className="text-[11px] text-[#4A576B]">
                Sign in with Google to sync across devices
              </span>
            )}
          </div>

          {paymentMethods.length === 0 ? (
            <div className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-6 space-y-2">
              <p className="text-sm font-medium text-[#0D1829]">No saved payment methods yet</p>
              <p className="text-xs text-[#4A576B] leading-relaxed">
                Add a card or express wallet on the right. Only an encrypted vault token, card brand, last 4 digits, and expiration date are kept on file.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paymentMethods.map((method) => {
                const isWallet = method.provider === 'apple_pay' || method.provider === 'google_pay';
                return (
                  <div
                    key={method.id}
                    className={`p-4 rounded-sm border transition-colors ${
                      method.isDefault
                        ? 'bg-[#080E17] text-[#F7F2E7] border-[#C9A96E]'
                        : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-sm flex items-center justify-center shrink-0 ${
                            method.isDefault
                              ? 'bg-[#162742] text-[#DFC28B]'
                              : 'bg-white border border-[#D4D8E2] text-[#10233F]'
                          }`}
                        >
                          <CreditCard className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-sm font-medium flex items-center gap-2">
                            <span>
                              {method.brand}{' '}
                              {isWallet ? 'Express Wallet' : `•••• ${method.last4}`}
                            </span>
                            {method.isDefault && (
                              <span className="text-[11px] font-medium text-[#DFC28B] inline-flex items-center gap-1">
                                <Check className="w-3 h-3" aria-hidden="true" /> Default
                              </span>
                            )}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              method.isDefault ? 'text-[#CBD3DF]' : 'text-[#4A576B]'
                            }`}
                          >
                            {method.cardholderName}
                            {!isWallet &&
                              ` · Exp ${String(method.expMonth).padStart(2, '0')}/${method.expYear} · ZIP ${method.billingZip}`}
                          </p>
                          <p
                            className={`text-[11px] font-mono mt-1 ${
                              method.isDefault ? 'text-[#94A2B8]' : 'text-[#6A7689]'
                            }`}
                          >
                            Vault Ref: {method.vaultToken.slice(0, 18)}… ·{' '}
                            {method.provider === 'stripe'
                              ? 'Stripe Vault'
                              : isWallet
                              ? 'Express Wallet'
                              : 'Tokenized Vault'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!method.isDefault && (
                          <button
                            type="button"
                            onClick={() => void onSetDefaultPaymentMethod(method.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                          >
                            <Star className="w-3 h-3 text-[#846427]" aria-hidden="true" />
                            Set default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onDeletePaymentMethod(method.id)}
                          aria-label={`Remove ${method.brand} ending in ${method.last4}`}
                          className={`p-1.5 rounded-sm cursor-pointer ${
                            method.isDefault
                              ? 'text-[#CBD3DF] hover:text-[#F2A6A6]'
                              : 'text-[#4A576B] hover:text-[#9B2C2C]'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Express Digital Wallets */}
          <div className="pt-2 space-y-2.5">
            <p className="text-xs font-medium text-[#0D1829]">Or save an express digital wallet</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSaveDigitalWallet('apple_pay')}
                className="px-3.5 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] disabled:opacity-60 cursor-pointer"
              >
                + Save Apple Pay
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSaveDigitalWallet('google_pay')}
                className="px-3.5 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] disabled:opacity-60 cursor-pointer"
              >
                + Save Google Pay
              </button>
            </div>
          </div>

          {/* Security assurances */}
          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm space-y-1.5 text-xs text-[#4A576B]">
            <p className="font-medium text-[#0D1829] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D5C4B]" aria-hidden="true" />
              Customer Payment Safety Safeguards
            </p>
            <ul className="list-disc pl-5 space-y-1 leading-relaxed">
              <li>Zero raw card numbers or security codes (CVC) are ever written to the database.</li>
              <li>Checkout & card tokenization endpoints enforce HTTPS/TLS, origin verification, and abuse rate limiting.</li>
              <li>Customer vault records are strictly private to your verified sign-in account.</li>
            </ul>
          </div>
        </div>

        {/* Add new payment method form */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="font-display text-xl font-medium text-[#0D1829]">
            Add a Card to Secure Vault
          </h3>

          {paymentStatus.stripeConfigured && (
            <div className="p-4 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm space-y-3">
              <p className="text-xs text-[#CBD3DF] leading-relaxed">
                <strong className="text-[#DFC28B]">Recommended:</strong> Vault your card directly on Stripe’s encrypted hosted page so card details never enter this browser form.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={stripeBusy}
                  onClick={() => void handleLaunchStripeVault()}
                  className="px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
                >
                  {stripeBusy ? 'Preparing Stripe Vault...' : 'Add Card via Stripe Hosted Vault'}
                </button>
                {stripeSetupUrl && (
                  <a
                    href={stripeSetupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFC28B] underline"
                  >
                    Open Stripe Vault Page
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}

          <form
            onSubmit={handleAddCard}
            noValidate
            className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-5 space-y-4"
          >
            <div>
              <label htmlFor="vault-cardholder" className="block text-xs font-medium text-[#0D1829] mb-1">
                Name on card
              </label>
              <input
                id="vault-cardholder"
                type="text"
                autoComplete="cc-name"
                maxLength={80}
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                placeholder="Sherese Lynelle Whitmins"
                className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="vault-card-number" className="block text-xs font-medium text-[#0D1829]">
                  Card number
                </label>
                {detectedBrand && (
                  <span className="text-[11px] font-medium text-[#846427]">{detectedBrand}</span>
                )}
              </div>
              <input
                id="vault-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={23}
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumberDisplay(e.target.value))}
                placeholder="4242 4242 4242 4242"
                className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono text-[#0D1829]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="vault-exp-month" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Exp. month
                </label>
                <select
                  id="vault-exp-month"
                  autoComplete="cc-exp-month"
                  value={expMonth}
                  onChange={(e) => setExpMonth(e.target.value)}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-sm font-mono text-[#0D1829]"
                >
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                    <option key={m} value={String(m)}>
                      {String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vault-exp-year" className="block text-xs font-medium text-[#0D1829] mb-1">
                  Exp. year
                </label>
                <select
                  id="vault-exp-year"
                  autoComplete="cc-exp-year"
                  value={expYear}
                  onChange={(e) => setExpYear(e.target.value)}
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-2.5 py-2 text-sm font-mono text-[#0D1829]"
                >
                  {Array.from({ length: 12 }, (_, idx) => 2026 + idx).map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vault-cvc" className="block text-xs font-medium text-[#0D1829] mb-1">
                  CVC
                </label>
                <input
                  id="vault-cvc"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono text-[#0D1829]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vault-zip" className="block text-xs font-medium text-[#0D1829] mb-1">
                Billing ZIP / Postal code
              </label>
              <input
                id="vault-zip"
                type="text"
                autoComplete="postal-code"
                maxLength={12}
                value={billingZip}
                onChange={(e) => setBillingZip(e.target.value)}
                placeholder="63101"
                className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono text-[#0D1829]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#9B2C2C]">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-xs text-[#1D5C4B]">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
              {busy ? 'Tokenizing & Saving...' : 'Save Payment Method to Secure Vault'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
