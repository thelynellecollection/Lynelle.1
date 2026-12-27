import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  disconnectProviderSession,
  getRedirectUri,
  getSessionProviders,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveProviderSession,
  type OAuthProvider,
} from './server/oauthHelpers.ts';
import { verifyFirebaseIdToken, verifyOwnerIdToken } from './server/firebaseVerify.ts';
import {
  checkPaymentRateLimit,
  createOpaqueVaultToken,
  detectCardBrandServer,
  getStripeMode,
  isCardExpiryValid,
  isStripeConfigured,
  isStripeWebhookConfigured,
  isValidCardLuhn,
  normalizeStripeBrand,
  resolveAuthoritativeUnitPrice,
  resolveSafeAppOrigin,
  stripeApiRequest,
  verifyStripeWebhookSignature,
} from './server/paymentSecurity.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ai = process.env['GEMINI_API_KEY']
  ? new GoogleGenAI({
      apiKey: process.env['GEMINI_API_KEY'],
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Dedicated v1beta client required for gemini-3.8-flash-lite-tts & gemini-3.5-transcribe
const audioAi = process.env['GEMINI_API_KEY']
  ? new GoogleGenAI({
      apiKey: process.env['GEMINI_API_KEY'],
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const OAUTH_CONFIGS: Record<
  OAuthProvider,
  {
    authorizeUrl: string;
    tokenUrl: string;
    scope: string;
    clientIdEnv: string;
    clientSecretEnv: string;
    profileUrl: string;
  }
> = {
  facebook: {
    authorizeUrl: 'https://www.facebook.com/v20.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v20.0/oauth/access_token',
    scope: 'public_profile',
    clientIdEnv: 'FACEBOOK_CLIENT_ID',
    clientSecretEnv: 'FACEBOOK_CLIENT_SECRET',
    profileUrl: 'https://graph.facebook.com/me?fields=id,name',
  },
  youtube: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/youtube.readonly',
    clientIdEnv: 'YOUTUBE_CLIENT_ID',
    clientSecretEnv: 'YOUTUBE_CLIENT_SECRET',
    profileUrl: 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
  },
};

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

const voicePersonaSchema = z
  .object({
    assistantName: z.string().max(60).optional(),
    voiceStylePrompt: z.string().max(300).optional(),
    ownerPersonalityBio: z.string().max(1000).optional(),
    signaturePhrases: z.string().max(400).optional(),
    storeEmailAddress: z.string().max(160).optional(),
    shippingPolicySummary: z.string().max(500).optional(),
    returnsPolicySummary: z.string().max(500).optional(),
  })
  .optional();

const chatRequestSchema = z.object({
  mode: z.enum(['customer', 'employee']),
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(1500),
      })
    )
    .min(1)
    .max(20),
  knowledge: z
    .array(
      z.object({
        topic: z.string().max(60),
        title: z.string().max(120),
        content: z.string().max(1000),
        audience: z.enum(['customer', 'employee', 'both']),
      })
    )
    .max(30)
    .optional(),
  memberContext: z
    .object({
      name: z.string().max(80).optional(),
      tier: z.string().max(40).optional(),
      points: z.number().min(0).max(10000000).optional(),
      planName: z.string().max(60).optional(),
    })
    .optional(),
  voicePersona: voicePersonaSchema,
});

const speakRequestSchema = z.object({
  text: z.string().trim().min(1).max(700),
  voiceName: z.enum(['Kore', 'Charon', 'Fenrir', 'Puck', 'Zephyr']).default('Kore'),
  voiceStyle: z.string().trim().min(2).max(260).default('Warm, cultured, welcoming luxury boutique founder'),
});

const analyzeVoiceSchema = z.object({
  audioBase64: z.string().min(40).max(4_500_000),
  mimeType: z.enum(['audio/webm', 'audio/mp4', 'audio/wav', 'audio/mpeg', 'audio/ogg']),
});

const draftEmailSchema = z.object({
  fromName: z.string().max(80).optional(),
  subject: z.string().max(140).optional(),
  incomingBody: z.string().max(2500).optional(),
  instruction: z.string().trim().min(2).max(500),
  voicePersona: voicePersonaSchema,
  storeEmailSignature: z.string().max(300).optional(),
});

const autopilotRequestSchema = z.object({
  directive: z.string().trim().min(3).max(600),
  currentSiteContent: z.object({
    heroHeadline: z.string().max(140),
    heroSubtitle: z.string().max(400),
    featuredHeading: z.string().max(80),
    featuredSubtitle: z.string().max(220),
    greetingMessage: z.string().max(2500),
    footerSubtitle: z.string().max(280),
    assistantName: z.string().max(60).optional(),
    ownerPersonalityBio: z.string().max(1000).optional(),
  }),
  catalogTitles: z.array(z.string().max(120)).max(30).optional(),
  pendingEmailsSummary: z.string().max(1000).optional(),
});

const learnRequestSchema = z.object({
  conversationSnippet: z.string().trim().min(10).max(2000),
  audience: z.enum(['customer', 'employee', 'both']),
});

const tokenizeVaultSchema = z.object({
  cardNumber: z.string().min(13).max(24),
  expMonth: z.number().int().min(1).max(12),
  expYear: z.number().int().min(2025).max(2045),
  cvc: z.string().regex(/^[0-9]{3,4}$/),
  cardholderName: z.string().trim().min(2).max(80),
  billingZip: z.string().trim().min(3).max(12).regex(/^[a-zA-Z0-9 \-]+$/),
});

const createCheckoutSessionSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(128),
        variantId: z.string().min(1).max(128),
        title: z.string().trim().min(1).max(120),
        variantName: z.string().trim().min(1).max(80),
        unitPrice: z.number().positive().max(10000),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1)
    .max(25),
  customerName: z.string().trim().min(2).max(80),
  customerEmail: z.string().trim().email().max(160),
  planId: z.enum(['classic', 'collector', 'patron']).default('classic'),
  voucherDiscount: z.number().min(0).max(200).default(0),
  giftWrap: z.boolean().default(false),
  shippingSummary: z.string().trim().max(160).optional(),
});

function buildSystemInstruction(
  mode: 'customer' | 'employee',
  knowledge: Array<{ topic: string; title: string; content: string; audience: string }> = [],
  memberContext?: { name?: string; tier?: string; points?: number; planName?: string },
  voicePersona?: z.infer<typeof voicePersonaSchema>
): string {
  const relevantKnowledge = knowledge
    .filter((k) => k.audience === 'both' || k.audience === mode)
    .map((k) => `- [${k.topic}] ${k.title}: ${k.content}`)
    .join('\n');

  const memberLine = memberContext?.name
    ? `You are assisting ${memberContext.name} (Tier: ${memberContext.tier ?? 'Member'}, Plan: ${memberContext.planName ?? 'Classic'}, Points: ${memberContext.points ?? 0}).`
    : 'You are assisting a visiting guest.';

  const hostName = voicePersona?.assistantName || 'Lynelle';
  const ownerPersonality =
    voicePersona?.ownerPersonalityBio ||
    'Warm, heartfelt, cultured, deeply devoted to family and craftsmanship, gracious and reassuring like a luxury boutique founder welcoming a cherished guest.';
  const phrasesLine = voicePersona?.signaturePhrases
    ? `Owner's signature phrases & vocal warmth to weave in naturally (without overdoing it): ${voicePersona.signaturePhrases}`
    : '';
  const storeEmail = voicePersona?.storeEmailAddress || 'concierge@sswhitmins.com';
  const shippingInfo =
    voicePersona?.shippingPolicySummary ||
    'Complimentary insured doorstep shipping on orders $150+, signature navy-and-gold gift wrapping, and 30-day white-glove returns.';
  const returnsInfo =
    voicePersona?.returnsPolicySummary ||
    'Hassle-free 30-day online returns and exchanges via our Client Care desk.';

  const corePersona = `You are ${hostName}, the gracious 24-hour voice and host of The Lynelle Collection by S.S. Whitmins Company.
The Lynelle Collection is an online luxury boutique, gift shop, and luxury home apparel & decor house curated in loving devotion to the founder's wife, Sherese Lynelle Sarrafian — "every rare treasure gathered across the miles, forever dedicated to the light of my life."
FOUNDER VOICE & PERSONALITY TO EMBODY:
${ownerPersonality}
${phrasesLine}
Write in crisp, natural, spoken-friendly sentences (2–4 sentences or brief bullets) that sound wonderful when read aloud in the founder's voice. Never use robotic filler, hype, or fake telemetry.
Brand facts you know:
- Catalog: Luxury home apparel (cashmere robes, silk loungewear), home decor, heirloom textiles, botanical fragrance, gift hampers, saddle leather goods, stoneware tableware, and apothecary—all shipped directly from our online flagship (no brick-and-mortar visit required).
- Luxury Services: Signature navy-and-gold gift wrapping, handwritten gift notes, digital E-Gift Cards, virtual private styling, free Salon Radio music channel while browsing, and direct store email (${storeEmail}).
- Shipping & Returns: ${shippingInfo} ${returnsInfo}
- Layaway Program: 25% deposit down, remaining balance split into 4 interest-free installments over 8–16 weeks.
- Rewards Card & Points: 10 pts per $1 (1.5x Collector $12/mo, 2x Patron $29/mo); 500 pts = $25 voucher. Members can link Facebook or YouTube Premium in Account.
- Pages: Shoppers can explore Our Life Story, Store Video & Greeting, Boutique Gift Shop & Client Care, Community Events & Giveaway, and The Journal.
${memberLine}`;

  const modeGuidance =
    mode === 'employee'
      ? `MODE: Owner & Staff Operations Assistant. Help the owner run this online-only luxury boutique effortlessly: AI Autopilot site updates, store email replies, wholesale sourcing & margins, bookkeeping/taxes, legal launch readiness, and phone/SMS outreach. When helpful, end with a concise "Coaching tip:".`
      : `MODE: Customer Concierge. Help shoppers pick luxury gifts, home apparel, or decor, customize gift wrapping or E-Gift Cards, understand layaway & shipping, maximize rewards points, or connect with our store email desk.`;

  const knowledgeBlock = relevantKnowledge
    ? `\nHouse Learning Library (apply these learned notes first):\n${relevantKnowledge}`
    : '';

  return `${corePersona}\n\n${modeGuidance}${knowledgeBlock}`;
}

function parseProviderParam(raw: string | string[] | undefined): OAuthProvider | null {
  if (raw === 'facebook' || raw === 'youtube') return raw;
  return null;
}

function detectVideoExtension(contentType: string, buf: Buffer): '.mp4' | '.webm' | '.mov' | null {
  const mime = contentType.split(';')[0]?.trim().toLowerCase() || '';
  if (mime === 'video/webm') {
    // EBML header: 1A 45 DF A3
    if (buf.length >= 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
      return '.webm';
    }
  }
  if (mime === 'video/mp4' || mime === 'video/quicktime') {
    // ISO Base Media File Format: 'ftyp' at offset 4
    if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
      return mime === 'video/quicktime' ? '.mov' : '.mp4';
    }
  }
  return null;
}

const app = express();
app.set('trust proxy', 1);
app.use(cookieParser());
const defaultJsonParser = express.json({ limit: '256kb' });
app.use((req, res, next) => {
  if (
    req.path === '/api/assistant/analyze-voice' ||
    req.path === '/api/payments/stripe-webhook'
  ) {
    next();
    return;
  }
  defaultJsonParser(req, res, next);
});

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), payment=(self)');
  if (isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use('/api/payments', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
});

// ---- Stripe Webhook Endpoint (Raw Body + Cryptographic HMAC-SHA256 Verification) ----
const verifiedStripeSessions = new Map<
  string,
  { paymentStatus: string; amountTotal: number; verifiedAt: number }
>();

app.post(
  '/api/payments/stripe-webhook',
  express.raw({ type: 'application/json', limit: '256kb' }),
  (req: Request, res: Response) => {
    const webhookSecret = (process.env['STRIPE_WEBHOOK_SECRET'] || '').trim();
    if (!webhookSecret) {
      res.status(503).json({ error: 'Stripe webhook secret is not configured.' });
      return;
    }
    const sigHeader = req.headers['stripe-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const valid = verifyStripeWebhookSignature(
      rawBody,
      typeof sigHeader === 'string' ? sigHeader : undefined,
      webhookSecret
    );
    if (!valid) {
      res.status(400).json({ error: 'Invalid Stripe webhook signature.' });
      return;
    }

    try {
      const event = JSON.parse(rawBody.toString('utf8')) as {
        type?: string;
        data?: { object?: { id?: string; payment_status?: string; amount_total?: number } };
      };
      if (event.type === 'checkout.session.completed' && event.data?.object?.id) {
        verifiedStripeSessions.set(event.data.object.id, {
          paymentStatus: event.data.object.payment_status || 'paid',
          amountTotal: (event.data.object.amount_total || 0) / 100,
          verifiedAt: Date.now(),
        });
      }
      res.json({ received: true });
    } catch {
      res.status(400).json({ error: 'Malformed webhook payload.' });
    }
  }
);

// ---- Online Payment Processing & PCI-Safe Vault Endpoints ----
app.get('/api/payments/status', (_req: Request, res: Response) => {
  res.json({
    stripeConfigured: isStripeConfigured(),
    stripeMode: getStripeMode(),
    webhookConfigured: isStripeWebhookConfigured(),
    acceptedMethods: ['Visa', 'Mastercard', 'Amex', 'Discover', 'Apple Pay', 'Google Pay'],
  });
});

app.post('/api/payments/tokenize-vault', async (req: Request, res: Response) => {
  if (!isAllowedRequestOrigin(req.headers.origin, req.get('host'))) {
    res.status(403).json({ error: 'Forbidden origin.' });
    return;
  }
  const rl = checkPaymentRateLimit(req.ip || 'unknown', 18, 60_000);
  if (!rl.allowed) {
    res
      .status(429)
      .setHeader('Retry-After', String(rl.retryAfterSec))
      .json({ error: 'Too many payment attempts. Please wait a moment and try again.' });
    return;
  }

  const parsed = tokenizeVaultSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please check your card number, expiry, CVC, and billing ZIP.' });
    return;
  }

  const { cardNumber, expMonth, expYear, cardholderName, billingZip } = parsed.data;
  const digitsOnly = cardNumber.replace(/\D/g, '');

  if (!isValidCardLuhn(digitsOnly)) {
    res.status(400).json({ error: 'Card number failed validation. Please check the digits.' });
    return;
  }
  if (!isCardExpiryValid(expMonth, expYear)) {
    res.status(400).json({ error: 'This card expiration date is in the past.' });
    return;
  }

  const brand = detectCardBrandServer(digitsOnly);
  const last4 = digitsOnly.slice(-4);
  const vaultToken = createOpaqueVaultToken();

  // Raw card number & CVC are never stored, logged, or echoed back.
  res.json({
    provider: 'sandbox_vault',
    vaultToken,
    brand,
    last4,
    expMonth,
    expYear,
    cardholderName: cardholderName.slice(0, 80),
    billingZip: billingZip.slice(0, 12),
    verified: true,
  });
});

app.post('/api/payments/create-setup-session', async (req: Request, res: Response) => {
  if (!isAllowedRequestOrigin(req.headers.origin, req.get('host'))) {
    res.status(403).json({ error: 'Forbidden origin.' });
    return;
  }
  const rl = checkPaymentRateLimit(req.ip || 'unknown', 15, 60_000);
  if (!rl.allowed) {
    res
      .status(429)
      .setHeader('Retry-After', String(rl.retryAfterSec))
      .json({ error: 'Too many requests. Please try again shortly.' });
    return;
  }
  if (!isStripeConfigured()) {
    res.status(503).json({
      error: 'Live Stripe card vaulting requires STRIPE_SECRET_KEY in Settings > Secrets.',
    });
    return;
  }

  const user = await verifyFirebaseIdToken(req.headers.authorization);
  const origin = resolveSafeAppOrigin(req.headers.origin, req.headers.host);
  const params = new URLSearchParams({
    mode: 'setup',
    currency: 'usd',
    'payment_method_types[0]': 'card',
    success_url: `${origin}/?payment_setup=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?payment_setup=cancelled`,
  });
  if (user?.email) {
    params.set('customer_email', user.email);
    params.set('metadata[firebase_uid]', user.uid);
  }

  try {
    const session = await stripeApiRequest<{ id: string; url?: string }>(
      'POST',
      '/checkout/sessions',
      params,
      `setup_${user?.uid || 'guest'}_${crypto.randomBytes(6).toString('hex')}`
    );
    if (!session.url) {
      res.status(502).json({ error: 'Stripe did not return a setup URL.' });
      return;
    }
    res.json({ sessionId: session.id, url: session.url });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to start Stripe card vault session.';
    res.status(502).json({ error: msg });
  }
});

app.post('/api/payments/create-checkout-session', async (req: Request, res: Response) => {
  if (!isAllowedRequestOrigin(req.headers.origin, req.get('host'))) {
    res.status(403).json({ error: 'Forbidden origin.' });
    return;
  }
  const rl = checkPaymentRateLimit(req.ip || 'unknown', 15, 60_000);
  if (!rl.allowed) {
    res
      .status(429)
      .setHeader('Retry-After', String(rl.retryAfterSec))
      .json({ error: 'Too many checkout requests. Please wait a moment.' });
    return;
  }
  if (!isStripeConfigured()) {
    res.status(503).json({
      error: 'Live Stripe Checkout requires STRIPE_SECRET_KEY in Settings > Secrets.',
    });
    return;
  }

  const parsed = createCheckoutSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please verify your bag items and customer details.' });
    return;
  }

  const { items, customerName, customerEmail, planId, voucherDiscount, giftWrap, shippingSummary } =
    parsed.data;
  const user = await verifyFirebaseIdToken(req.headers.authorization);
  const origin = resolveSafeAppOrigin(req.headers.origin, req.headers.host);

  let subtotalCents = 0;
  const params = new URLSearchParams({
    mode: 'payment',
    customer_email: customerEmail,
    'shipping_address_collection[allowed_countries][0]': 'US',
    'shipping_address_collection[allowed_countries][1]': 'CA',
    'shipping_address_collection[allowed_countries][2]': 'GB',
    success_url: `${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?payment=cancelled`,
    'metadata[customer_name]': customerName.slice(0, 80),
    'metadata[plan_id]': planId,
  });
  if (user?.uid) {
    params.set('metadata[firebase_uid]', user.uid);
  }
  if (shippingSummary) {
    params.set('metadata[shipping_summary]', shippingSummary.slice(0, 160));
  }

  let lineIdx = 0;
  for (const item of items) {
    const unitPrice = resolveAuthoritativeUnitPrice(item.productId, item.variantId, item.unitPrice);
    const unitCents = Math.round(unitPrice * 100);
    subtotalCents += unitCents * item.quantity;

    params.set(`line_items[${lineIdx}][price_data][currency]`, 'usd');
    params.set(`line_items[${lineIdx}][price_data][unit_amount]`, String(unitCents));
    params.set(
      `line_items[${lineIdx}][price_data][product_data][name]`,
      `${item.title} (${item.variantName})`.slice(0, 140)
    );
    params.set(`line_items[${lineIdx}][quantity]`, String(item.quantity));
    lineIdx += 1;
  }

  const complimentaryWrap = planId === 'collector' || planId === 'patron';
  const giftWrapCents = giftWrap && !complimentaryWrap ? 1200 : 0;
  if (giftWrapCents > 0) {
    params.set(`line_items[${lineIdx}][price_data][currency]`, 'usd');
    params.set(`line_items[${lineIdx}][price_data][unit_amount]`, String(giftWrapCents));
    params.set(
      `line_items[${lineIdx}][price_data][product_data][name]`,
      'Signature Midnight Navy & Gold Gift Wrapping'
    );
    params.set(`line_items[${lineIdx}][quantity]`, '1');
    lineIdx += 1;
  }

  const clampedDiscountCents = Math.min(
    Math.max(0, Math.round(voucherDiscount * 100)),
    Math.max(0, subtotalCents - 100)
  );
  const discountedSubtotalDollars = (subtotalCents - clampedDiscountCents) / 100;
  const freeShipping = discountedSubtotalDollars >= 175 || planId === 'patron';
  const shippingCents = freeShipping ? 0 : 1200;
  if (shippingCents > 0) {
    params.set(`line_items[${lineIdx}][price_data][currency]`, 'usd');
    params.set(`line_items[${lineIdx}][price_data][unit_amount]`, String(shippingCents));
    params.set(
      `line_items[${lineIdx}][price_data][product_data][name]`,
      'Insured White-Glove Doorstep Shipping'
    );
    params.set(`line_items[${lineIdx}][quantity]`, '1');
    lineIdx += 1;
  }

  const serverTotalDollars =
    Math.round((subtotalCents - clampedDiscountCents + giftWrapCents + shippingCents)) / 100;

  try {
    if (clampedDiscountCents > 0) {
      const coupon = await stripeApiRequest<{ id: string }>(
        'POST',
        '/coupons',
        new URLSearchParams({
          amount_off: String(clampedDiscountCents),
          currency: 'usd',
          duration: 'once',
          name: 'Lynelle Rewards Credit',
        })
      );
      params.set('discounts[0][coupon]', coupon.id);
    }

    const session = await stripeApiRequest<{ id: string; url?: string }>(
      'POST',
      '/checkout/sessions',
      params,
      `pay_${user?.uid || 'guest'}_${crypto.randomBytes(8).toString('hex')}`
    );

    if (!session.url) {
      res.status(502).json({ error: 'Stripe did not return a checkout URL.' });
      return;
    }

    res.json({
      sessionId: session.id,
      url: session.url,
      serverTotal: serverTotalDollars,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to create Stripe Checkout session.';
    res.status(502).json({ error: msg });
  }
});

app.get('/api/payments/verify-session', async (req: Request, res: Response) => {
  const rl = checkPaymentRateLimit(req.ip || 'unknown', 25, 60_000);
  if (!rl.allowed) {
    res.status(429).json({ error: 'Rate limit exceeded.' });
    return;
  }
  const sessionId = typeof req.query['session_id'] === 'string' ? req.query['session_id'].trim() : '';
  if (!/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId)) {
    res.status(400).json({ error: 'Invalid checkout session reference.' });
    return;
  }
  if (!isStripeConfigured()) {
    res.status(503).json({ error: 'Stripe is not configured.' });
    return;
  }

  try {
    const session = await stripeApiRequest<{
      id: string;
      mode?: string;
      status?: string;
      payment_status?: string;
      amount_total?: number;
      currency?: string;
      customer_email?: string;
      metadata?: Record<string, string>;
      payment_intent?: {
        payment_method?: {
          id?: string;
          card?: { brand?: string; last4?: string; exp_month?: number; exp_year?: number };
          billing_details?: { name?: string; address?: { postal_code?: string } };
        };
      };
      setup_intent?: {
        payment_method?: {
          id?: string;
          card?: { brand?: string; last4?: string; exp_month?: number; exp_year?: number };
          billing_details?: { name?: string; address?: { postal_code?: string } };
        };
      };
    }>(
      'GET',
      `/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent.payment_method&expand[]=setup_intent.payment_method`
    );

    const pm = session.setup_intent?.payment_method || session.payment_intent?.payment_method;
    const cardSummary = pm?.card?.last4
      ? {
          stripePaymentMethodId: pm.id || `pm_${session.id.slice(-12)}`,
          brand: normalizeStripeBrand(pm.card.brand),
          last4: pm.card.last4,
          expMonth: pm.card.exp_month || 12,
          expYear: pm.card.exp_year || 2029,
          cardholderName: pm.billing_details?.name || session.metadata?.['customer_name'] || 'Valued Member',
          billingZip: pm.billing_details?.address?.postal_code || '00000',
        }
      : null;

    const webhookConfirmed = verifiedStripeSessions.has(session.id);

    res.json({
      id: session.id,
      mode: session.mode || 'payment',
      status: session.status || 'open',
      paymentStatus: session.payment_status || 'unpaid',
      amountTotal: typeof session.amount_total === 'number' ? session.amount_total / 100 : 0,
      currency: session.currency || 'usd',
      customerEmail: session.customer_email || '',
      webhookConfirmed,
      cardSummary,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to verify payment session.';
    res.status(502).json({ error: msg });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    assistantConfigured: Boolean(process.env['GEMINI_API_KEY']),
    stripeConfigured: isStripeConfigured(),
  });
});

// ---- Third-Party OAuth (Facebook & YouTube / Google) ----
app.get('/api/oauth/status', (req: Request, res: Response) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const connected = getSessionProviders(sid);
  res.json({
    configured: {
      facebook: Boolean(process.env['FACEBOOK_CLIENT_ID'] && process.env['FACEBOOK_CLIENT_SECRET']),
      youtube: Boolean(process.env['YOUTUBE_CLIENT_ID'] && process.env['YOUTUBE_CLIENT_SECRET']),
    },
    connected,
  });
});

app.get('/api/oauth/:provider/url', (req: Request, res: Response) => {
  const provider = parseProviderParam(req.params['provider']);
  if (!provider) {
    res.status(400).json({ error: 'Unsupported OAuth provider.' });
    return;
  }

  const cfg = OAUTH_CONFIGS[provider];
  const clientId = process.env[cfg.clientIdEnv];
  const clientSecret = process.env[cfg.clientSecretEnv];
  if (!clientId || !clientSecret) {
    res.status(400).json({
      error: `${cfg.clientIdEnv} and ${cfg.clientSecretEnv} are not configured in Settings > Secrets yet.`,
    });
    return;
  }

  const { state, nonce } = createOAuthState(provider);
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(provider),
    response_type: 'code',
    scope: cfg.scope,
    state,
  });
  if (provider === 'youtube') {
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
  }
  res.json({ url: `${cfg.authorizeUrl}?${params.toString()}` });
});

app.get(
  ['/auth/callback/:provider', '/auth/callback/:provider/'],
  async (req: Request, res: Response) => {
    const provider = parseProviderParam(req.params['provider']);
    if (!provider) {
      res.status(400).type('html').send(renderOAuthCallbackHtml('facebook', false, 'Invalid provider'));
      return;
    }

    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

    if (error || !code || !consumeOAuthState(provider, state, stateNonce)) {
      res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(provider, false, error || 'Invalid OAuth state'));
      return;
    }

    const cfg = OAUTH_CONFIGS[provider];
    try {
      const tokenResp = await fetch(cfg.tokenUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: process.env[cfg.clientIdEnv] || '',
          client_secret: process.env[cfg.clientSecretEnv] || '',
          code,
          redirect_uri: getRedirectUri(provider),
        }),
      });

      const tokenData = (await tokenResp.json()) as { access_token?: string; error?: string };
      if (!tokenResp.ok || !tokenData.access_token) {
        throw new Error(tokenData.error || 'Token exchange failed');
      }

      let displayName: string | undefined;
      let handle: string | undefined;
      try {
        const profileResp = await fetch(cfg.profileUrl, {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (profileResp.ok) {
          const pData = (await profileResp.json()) as Record<string, unknown>;
          if (provider === 'facebook' && typeof pData['name'] === 'string') {
            displayName = pData['name'];
            handle = pData['name'];
          } else if (provider === 'youtube' && Array.isArray(pData['items']) && pData['items'][0]) {
            const snippet = (pData['items'][0] as { snippet?: { title?: string; customUrl?: string } }).snippet;
            displayName = snippet?.title;
            handle = snippet?.customUrl || snippet?.title;
          }
        }
      } catch {
        // Profile fetch is optional metadata
      }

      const existingSid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
      const sid = saveProviderSession(existingSid, provider, {
        accessToken: tokenData.access_token,
        displayName,
        handle,
      });

      res.cookie(SESSION_COOKIE_NAME, sid, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.type('html').send(renderOAuthCallbackHtml(provider, true));
    } catch (err) {
      console.error(`OAuth callback error (${provider}):`, err);
      res.status(500).type('html').send(renderOAuthCallbackHtml(provider, false, 'Token exchange failed'));
    }
  }
);

app.post('/api/oauth/:provider/disconnect', (req: Request, res: Response) => {
  if (!isAllowedRequestOrigin(req.headers.origin, req.get('host'))) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const provider = parseProviderParam(req.params['provider']);
  if (!provider) {
    res.status(400).json({ error: 'Unsupported OAuth provider.' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  disconnectProviderSession(sid, provider);
  res.json({ ok: true });
});

// ---- Owner Store Greeting Video Upload (Verified Owner Token + Path Confinement) ----
app.post(
  '/api/media/greeting-video',
  express.raw({
    type: ['video/mp4', 'video/webm', 'video/quicktime'],
    limit: '25mb',
  }),
  async (req: Request, res: Response) => {
    const owner = await verifyOwnerIdToken(req.headers.authorization);
    if (!owner) {
      res.status(403).json({
        error: 'Please sign in with the verified owner Google account to upload a store greeting video.',
      });
      return;
    }

    const bodyBuf = req.body;
    if (!Buffer.isBuffer(bodyBuf) || bodyBuf.length < 64) {
      res.status(400).json({ error: 'Please choose a valid MP4, WebM, or MOV video file (up to 25 MB).' });
      return;
    }

    const contentType = req.headers['content-type'] || '';
    const ext = detectVideoExtension(contentType, bodyBuf);
    if (!ext) {
      res.status(400).json({ error: 'Only authentic MP4, WebM, or MOV video files are supported.' });
      return;
    }

    const fileName = `greeting_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const destPath = path.resolve(UPLOADS_DIR, fileName);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    try {
      await fs.promises.writeFile(destPath, bodyBuf);
      res.json({ url: `/uploads/${fileName}`, sizeBytes: bodyBuf.length });
    } catch (err) {
      console.error('Video upload write failed:', err);
      res.status(500).json({ error: 'Could not save uploaded video.' });
    }
  }
);

app.get('/uploads/:filename', (req: Request, res: Response) => {
  const rawName = req.params['filename'];
  if (typeof rawName !== 'string' || !/^[a-zA-Z0-9_-]+\.(mp4|webm|mov)$/.test(rawName)) {
    res.status(404).end();
    return;
  }
  const fullPath = path.resolve(UPLOADS_DIR, rawName);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(fullPath)) {
    res.status(404).end();
    return;
  }
  res.sendFile(fullPath);
});

// ---- 24-Hour Lynelle AI Concierge ----
app.post('/api/assistant/chat', async (req: Request, res: Response) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please send a valid message payload.' });
    return;
  }

  if (!ai) {
    res.status(503).json({
      error:
        'The Lynelle assistant API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { mode, messages, knowledge, memberContext, voicePersona } = parsed.data;
  const systemInstruction = buildSystemInstruction(mode, knowledge, memberContext, voicePersona);

  const transcript = messages
    .map((m) => `${m.role === 'user' ? 'User' : voicePersona?.assistantName || 'Lynelle'}: ${m.content}`)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: transcript,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach assistant service.';
    console.error('Assistant error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
    res.status(status).json({ error: message });
  }
});

// ---- AI Voice Speech Synthesis (Gemini 3.8 Flash Lite TTS on v1beta) ----
app.post('/api/assistant/speak', async (req: Request, res: Response) => {
  const parsed = speakRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide text (up to 700 characters) to speak aloud.' });
    return;
  }

  if (!audioAi) {
    res.status(503).json({
      error: 'Voice synthesis requires GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { text, voiceName, voiceStyle } = parsed.data;
  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: voiceStyle,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: voiceName,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Voice service did not return audio. Please try again.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: 'audio/wav',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to synthesize speech.';
    console.error('TTS error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
    res.status(status).json({ error: message });
  }
});

// ---- Owner Voice Sample Calibration (Transcribe + Distill Personality & Voice Match) ----
app.post(
  '/api/assistant/analyze-voice',
  express.json({ limit: '6mb' }),
  async (req: Request, res: Response) => {
    const parsed = analyzeVoiceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please record a short voice sample (3–20 seconds) first.' });
      return;
    }

    if (!audioAi || !ai) {
      res.status(503).json({
        error: 'Voice calibration requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const transcribeResp = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: parsed.data.audioBase64,
            mime_type: parsed.data.mimeType,
          },
          {
            type: 'text',
            text: 'Transcribe this founder voice greeting accurately, preserving natural cadence and signature phrases.',
          },
        ],
        store: false,
      });

      const transcript = transcribeResp.output_text?.trim() || '';
      if (!transcript) {
        res.status(502).json({ error: 'Could not hear speech in that sample. Please speak clearly and try again.' });
        return;
      }

      const analysis = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Analyze this founder's spoken greeting transcript and build their luxury boutique AI voice & personality profile:\n\n"${transcript}"`,
        system_instruction:
          'You calibrate an AI boutique assistant to match the store owner’s voice, warmth, personality, and phrasing. Choose the best matching voice from Kore (warm graceful soprano), Charon (deep resonant baritone), Fenrir (rich assured male), Puck (bright friendly energetic), or Zephyr (smooth serene modern). Return concise, authentic guidance.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              recommendedVoice: {
                type: 'string',
                enum: ['Kore', 'Charon', 'Fenrir', 'Puck', 'Zephyr'],
              },
              voiceStylePrompt: { type: 'string' },
              ownerPersonalityBio: { type: 'string' },
              signaturePhrases: { type: 'string' },
            },
            required: ['recommendedVoice', 'voiceStylePrompt', 'ownerPersonalityBio', 'signaturePhrases'],
          },
        },
      });

      const raw = analysis.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Could not build voice profile from transcript.' });
        return;
      }

      const profile = JSON.parse(raw) as {
        recommendedVoice: 'Kore' | 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr';
        voiceStylePrompt: string;
        ownerPersonalityBio: string;
        signaturePhrases: string;
      };

      res.json({
        transcript,
        recommendedVoice: profile.recommendedVoice,
        voiceStylePrompt: profile.voiceStylePrompt.slice(0, 280),
        ownerPersonalityBio: profile.ownerPersonalityBio.slice(0, 950),
        signaturePhrases: profile.signaturePhrases.slice(0, 380),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to analyze voice sample.';
      console.error('Voice calibration error:', message);
      res.status(502).json({ error: message });
    }
  }
);

// ---- AI Store Email Drafter (In Owner's Voice & Personality) ----
app.post('/api/assistant/draft-email', async (req: Request, res: Response) => {
  const parsed = draftEmailSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide an email instruction.' });
    return;
  }
  if (!ai) {
    res.status(503).json({ error: 'Email drafting requires GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }

  const { fromName, subject, incomingBody, instruction, voicePersona, storeEmailSignature } = parsed.data;
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        incomingBody ? `Incoming email from ${fromName || 'Guest'} (Subject: ${subject || 'Inquiry'}):\n${incomingBody}` : '',
        `Owner instruction: ${instruction}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      system_instruction: `You draft gracious luxury boutique emails for The Lynelle Collection by S.S. Whitmins Company.
Embody the owner's personality: ${voicePersona?.ownerPersonalityBio || 'Warm, devoted, refined luxury boutique host.'}
${voicePersona?.signaturePhrases ? `Signature warmth: ${voicePersona.signaturePhrases}` : ''}
Sign off warmly using: ${storeEmailSignature || 'With warmth & gratitude, The Lynelle Collection · S.S. Whitmins Company'}.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            body: { type: 'string' },
          },
          required: ['subject', 'body'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Could not draft email.' });
      return;
    }
    const drafted = JSON.parse(raw) as { subject: string; body: string };
    res.json({
      subject: drafted.subject.slice(0, 140),
      body: drafted.body.slice(0, 2900),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to draft email.';
    res.status(502).json({ error: message });
  }
});

// ---- Self-Managing AI Store Autopilot (Updates Copy, Catalog, Journal, Knowledge & Emails) ----
app.post('/api/autopilot/run', async (req: Request, res: Response) => {
  const parsed = autopilotRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a clear store update directive.' });
    return;
  }
  if (!ai) {
    res.status(503).json({
      error: 'Store Autopilot requires GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const { directive, currentSiteContent, catalogTitles = [], pendingEmailsSummary } = parsed.data;

  try {
    const prompt = `OWNER DIRECTIVE FOR SELF-MANAGING STOREFRONT:
"${directive}"

CURRENT STOREFRONT SNAPSHOT:
- Hero Headline: ${currentSiteContent.heroHeadline}
- Hero Subtitle: ${currentSiteContent.heroSubtitle}
- Featured Heading: ${currentSiteContent.featuredHeading}
- Featured Subtitle: ${currentSiteContent.featuredSubtitle}
- Store Greeting Message: ${currentSiteContent.greetingMessage.slice(0, 500)}
- Footer Dispatch Subtitle: ${currentSiteContent.footerSubtitle}
- Existing Catalog Items: ${catalogTitles.slice(0, 16).join(', ') || 'Standard seed collection'}
${pendingEmailsSummary ? `- Open Store Emails: ${pendingEmailsSummary}` : ''}

Produce concrete, immediately publishable updates for this online-only luxury boutique, gift shop, and luxury home apparel & decor house.
Only include fields in siteContentPatch that genuinely improve or fulfill the directive.
For newProducts, you may propose 0 to 2 new luxury items (e.g., Luxury Apparel, Home Decor, Gift Sets, Home Fragrance, Textiles, Leather Goods, Tableware, Apothecary) with realistic wholesaleCost and basePrice (healthy 2.5x–3x margin).
For newBlogPost, include a crisp editorial Journal post if requested or helpful for seasonal merchandising.
For emailDrafts, include 0 to 2 ready-to-send customer care or VIP campaign drafts.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: `You are the Autonomous Store Manager for The Lynelle Collection by S.S. Whitmins Company — an online-only luxury boutique, gift shop, and luxury home apparel & decor house.
Personality to reflect: ${currentSiteContent.ownerPersonalityBio || 'Warm, refined, devoted, timeless luxury.'}
Always preserve the brand's elegance, midnight-navy & champagne-gold heritage, and honest, clear copy. Never mention AI internals or placeholder tokens.`,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            actionsTaken: {
              type: 'array',
              items: { type: 'string' },
            },
            siteContentPatch: {
              type: 'object',
              properties: {
                heroHeadline: { type: 'string' },
                heroSubtitle: { type: 'string' },
                featuredHeading: { type: 'string' },
                featuredSubtitle: { type: 'string' },
                greetingMessage: { type: 'string' },
                footerSubtitle: { type: 'string' },
              },
            },
            newProducts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  subtitle: { type: 'string' },
                  category: {
                    type: 'string',
                    enum: [
                      'Home Fragrance',
                      'Textiles',
                      'Leather Goods',
                      'Tableware',
                      'Apothecary',
                      'Luxury Apparel',
                      'Home Decor',
                      'Gift Sets',
                    ],
                  },
                  basePrice: { type: 'number' },
                  wholesaleCost: { type: 'number' },
                  supplierName: { type: 'string' },
                  sku: { type: 'string' },
                  editionNote: { type: 'string' },
                  description: { type: 'string' },
                  careNote: { type: 'string' },
                  dimensions: { type: 'string' },
                  stock: { type: 'number' },
                },
                required: [
                  'title',
                  'subtitle',
                  'category',
                  'basePrice',
                  'wholesaleCost',
                  'supplierName',
                  'sku',
                  'editionNote',
                  'description',
                  'careNote',
                  'dimensions',
                  'stock',
                ],
              },
            },
            newBlogPost: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                category: { type: 'string' },
                excerpt: { type: 'string' },
                body: { type: 'string' },
              },
              required: ['title', 'category', 'excerpt', 'body'],
            },
            newKnowledgeNote: {
              type: 'object',
              properties: {
                topic: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                audience: { type: 'string', enum: ['customer', 'employee', 'both'] },
              },
              required: ['topic', 'title', 'content', 'audience'],
            },
            emailDrafts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  toEmail: { type: 'string' },
                  subject: { type: 'string' },
                  body: { type: 'string' },
                  category: {
                    type: 'string',
                    enum: ['customer_inquiry', 'styling_request', 'return_exchange', 'gift_card', 'wholesale', 'newsletter'],
                  },
                },
                required: ['toEmail', 'subject', 'body', 'category'],
              },
            },
          },
          required: ['summary', 'actionsTaken'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Autopilot returned an empty plan. Please try again.' });
      return;
    }

    const plan = JSON.parse(raw) as Record<string, unknown>;
    res.json(plan);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to run Store Autopilot.';
    console.error('Autopilot error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
    res.status(status).json({ error: message });
  }
});

app.post('/api/assistant/distill', async (req: Request, res: Response) => {
  const parsed = learnRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide text to turn into a learning note.' });
    return;
  }

  if (!ai) {
    res.status(503).json({
      error: 'Please configure GEMINI_API_KEY in Settings > Secrets to distill learning notes.',
    });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Distill this boutique note into a crisp reusable entry for our Learning Library:\n\n${parsed.data.conversationSnippet}`,
      system_instruction:
        'You curate the Learning Library for The Lynelle Collection by S.S. Whitmins Company. Produce a concise topic (1-3 words), clear title (max 60 chars), and practical reusable guidance (max 280 chars).',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            title: { type: 'string' },
            content: { type: 'string' },
          },
          required: ['topic', 'title', 'content'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Could not distill note.' });
      return;
    }

    const data = JSON.parse(raw) as { topic: string; title: string; content: string };
    res.json({
      topic: data.topic.slice(0, 60),
      title: data.title.slice(0, 120),
      content: data.content.slice(0, 1000),
      audience: parsed.data.audience,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to distill learning note.';
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Lynelle Collection server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
