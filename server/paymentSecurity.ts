import crypto from 'node:crypto';
import { SEED_PRODUCTS } from '../src/data/seedData.ts';

export type PaymentCardBrand =
  | 'Visa'
  | 'Mastercard'
  | 'Amex'
  | 'Discover'
  | 'Apple Pay'
  | 'Google Pay'
  | 'Bank';

// ---- Sliding-window in-memory rate limiter for payment routes ----
interface RateBucket {
  timestamps: number[];
}

const paymentRateBuckets = new Map<string, RateBucket>();

export function checkPaymentRateLimit(
  ip: string,
  maxRequests: number = 25,
  windowMs: number = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const key = (ip || 'unknown').slice(0, 64);
  const now = Date.now();
  const cutoff = now - windowMs;
  const bucket = paymentRateBuckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    paymentRateBuckets.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  paymentRateBuckets.set(key, bucket);

  // Prevent unbounded memory growth
  if (paymentRateBuckets.size > 1500) {
    for (const [k, b] of paymentRateBuckets) {
      if (b.timestamps.every((t) => t <= cutoff)) {
        paymentRateBuckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

// ---- PCI-safe card format & Luhn validation (never logs or stores raw PAN/CVC) ----
export function isValidCardLuhn(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function detectCardBrandServer(rawDigits: string): PaymentCardBrand {
  const digits = rawDigits.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'Discover';
  return 'Visa';
}

export function isCardExpiryValid(expMonth: number, expYear: number): boolean {
  if (!Number.isInteger(expMonth) || expMonth < 1 || expMonth > 12) return false;
  if (!Number.isInteger(expYear) || expYear < 2025 || expYear > 2045) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (expYear < currentYear) return false;
  if (expYear === currentYear && expMonth < currentMonth) return false;
  return true;
}

export function createOpaqueVaultToken(): string {
  return `tok_vault_${crypto.randomBytes(14).toString('hex')}`;
}

export function normalizeStripeBrand(raw: string | undefined): PaymentCardBrand {
  const lower = (raw || '').toLowerCase();
  if (lower === 'visa') return 'Visa';
  if (lower === 'mastercard') return 'Mastercard';
  if (lower === 'amex' || lower === 'american express') return 'Amex';
  if (lower === 'discover') return 'Discover';
  return 'Visa';
}

// ---- Server-side Stripe REST API integration ----
export function getStripeSecretKey(): string {
  return (process.env['STRIPE_SECRET_KEY'] || '').trim();
}

export function getStripeMode(): 'live' | 'test' | 'preview' {
  const key = getStripeSecretKey();
  if (key.startsWith('sk_live_')) return 'live';
  if (key.startsWith('sk_test_')) return 'test';
  return 'preview';
}

export function isStripeConfigured(): boolean {
  const key = getStripeSecretKey();
  return key.startsWith('sk_live_') || key.startsWith('sk_test_');
}

export function isStripeWebhookConfigured(): boolean {
  const wh = (process.env['STRIPE_WEBHOOK_SECRET'] || '').trim();
  return wh.startsWith('whsec_');
}

export async function stripeApiRequest<T = Record<string, unknown>>(
  method: 'GET' | 'POST',
  endpoint: string,
  formParams?: URLSearchParams,
  idempotencyKey?: string
): Promise<T> {
  const key = getStripeSecretKey();
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${key}`,
    'Stripe-Version': '2024-06-20',
  };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  const resp = await fetch(`https://api.stripe.com/v1${endpoint}`, {
    method,
    headers,
    body: method === 'POST' && formParams ? formParams.toString() : undefined,
  });

  const data = (await resp.json()) as T & { error?: { message?: string } };
  if (!resp.ok) {
    throw new Error(data.error?.message || `Stripe API error (${resp.status}).`);
  }
  return data;
}

// ---- Cryptographic Stripe Webhook Signature Verification ----
export function verifyStripeWebhookSignature(
  rawBody: Buffer,
  sigHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!sigHeader || !webhookSecret) return false;
  const parts = sigHeader.split(',');
  let timestamp = '';
  const signatures: string[] = [];

  for (const part of parts) {
    const [k, v] = part.trim().split('=');
    if (k === 't' && v) timestamp = v;
    if (k === 'v1' && v) signatures.push(v);
  }

  if (!timestamp || signatures.length === 0) return false;
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;

  // 5-minute replay protection window
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsNum) > 300) return false;

  const signedPayload = `${timestamp}.${rawBody.toString('utf8')}`;
  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  for (const sig of signatures) {
    if (sig.length !== expectedHex.length) continue;
    try {
      const candidateBuf = Buffer.from(sig, 'hex');
      if (
        candidateBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(candidateBuf, expectedBuf)
      ) {
        return true;
      }
    } catch {
      continue;
    }
  }
  return false;
}

// ---- Server-authoritative unit price resolution for checkout ----
const SEED_PRICE_MAP = new Map<string, number>();
for (const prod of SEED_PRODUCTS) {
  for (const v of prod.variants) {
    SEED_PRICE_MAP.set(`${prod.id}::${v.id}`, Math.round((prod.basePrice + v.priceDelta) * 100) / 100);
  }
}

export function resolveAuthoritativeUnitPrice(
  productId: string,
  variantId: string,
  submittedUnitPrice: number
): number {
  const seedKey = `${productId}::${variantId}`;
  const known = SEED_PRICE_MAP.get(seedKey);
  if (typeof known === 'number') {
    return known;
  }
  // E-Gift cards & owner-added custom Firestore products: enforce strict server bounds
  const clamped = Math.min(10_000, Math.max(1, Math.round(submittedUnitPrice * 100) / 100));
  return clamped;
}

export function resolveSafeAppOrigin(reqOrigin: string | undefined, reqHost: string | undefined): string {
  const configured = (process.env['APP_URL'] || '').trim().replace(/\/$/, '');
  if (configured && /^https?:\/\//i.test(configured) && configured !== 'MY_APP_URL') {
    return configured;
  }
  if (reqOrigin && /^https?:\/\//i.test(reqOrigin)) {
    return reqOrigin.replace(/\/$/, '');
  }
  if (reqHost) {
    const proto = reqHost.includes('localhost') ? 'http' : 'https';
    return `${proto}://${reqHost}`;
  }
  return 'http://localhost:3000';
}
