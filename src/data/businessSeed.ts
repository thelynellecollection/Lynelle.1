import type {
  BusinessConfig,
  CommsLogItem,
  JobApplicationRecord,
  JobPostingRecord,
  LedgerEntry,
  LegalLaunchStep,
  NotificationPreferences,
  PayrollEntryRecord,
  SiteContent,
  StaffShiftRecord,
  StoreCommentRecord,
  StoreDocumentRecord,
  StoreNotification,
  StorePolicyRule,
  VoicemailRecord,
  WholesaleCatalogItem,
  WholesaleOrderRecord,
  WholesalerSupplier,
} from '../types';
import { HERO_IMAGE } from './seedData';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  id: 'main',
  brandName: 'The Lynelle Collection',
  heroEyebrow: 'The Lynelle Collection · S.S. Whitmins Company',
  heroHeadline: 'Heirloom objects for calm daily living',
  heroSubtitle:
    'Small-batch botanical fragrance, Belgian flax linens, stoneware tea services, and vegetable-tanned leather—available outright or on interest-free layaway.',
  heroPrimaryCta: 'Explore Catalog',
  heroSecondaryCta: 'Reserve on Layaway',
  dedicationEyebrow: 'S.S. Whitmins Company · Dedication',
  dedicationPoem:
    'Curated in devotion to my beloved wife, Sherese Lynelle Sarrafian — every rare treasure gathered across the miles, forever dedicated to the light of my life.',
  featuredHeading: 'Featured Collection',
  featuredSubtitle: 'Six signature editions crafted for longevity and everyday ritual.',
  catalogEyebrow: 'The Complete Catalog',
  catalogHeading: 'Crafted Editions',
  footerTitle: 'The S.S. Whitmins Dispatch',
  footerSubtitle:
    'Seasonal kiln releases, member giveaway invitations, workshop dates, and care notes from our studio.',
  lifeStoryTitle: 'Our Life Story',
  lifeStorySubtitle:
    'How a promise kept across the miles grew into S.S. Whitmins Company and The Lynelle Collection.',
  lifeStoryChapter1Title: 'Chapter I · Miles Gathered in Devotion',
  lifeStoryChapter1Body:
    'Every enduring house begins with a person worth building for. The Lynelle Collection was conceived in honor of my beloved wife, Sherese Lynelle Sarrafian—a tribute to grace under pressure, steadfast warmth, and the beauty found in rare treasures gathered across the miles.\n\nBefore there was a storefront or a catalog, there was a shared belief that the objects we bring into our homes should carry intention, honesty, and lasting craft.',
  lifeStoryChapter2Title: 'Chapter II · Building S.S. Whitmins Company',
  lifeStoryChapter2Body:
    'S.S. Whitmins Company was founded to unite heirloom quality with gracious, unhurried hospitality. Rather than rushing trends, we partner with top-rated makers, tanneries, kilns, and apothecaries whose work stands the test of years.\n\nWe revived interest-free layaway, built a personal Rewards Card, and opened a 24-hour house guide so every guest feels welcomed like family.',
  lifeStoryChapter3Title: 'Chapter III · A House Built to Last',
  lifeStoryChapter3Body:
    'Today, The Lynelle Collection is more than an online boutique—it is a living family legacy. Every parcel wrapped, every candle poured, and every community workshop hosted carries the spirit of devotion that started it all.\n\nAs the owner, I invite you to edit this story anytime in the Owner Studio to share new milestones, family memories, and upcoming chapters with our community.',
  lifeStoryQuote:
    'Curated in devotion to my beloved wife, Sherese Lynelle Sarrafian — every rare treasure gathered across the miles, forever dedicated to the light of my life.',
  greetingTitle: 'Welcome to Our Store',
  greetingSubtitle:
    'A personal video greeting and message from the founder of The Lynelle Collection by S.S. Whitmins Company.',
  greetingMessage:
    'Welcome into the house of S.S. Whitmins Company. Thank you for taking a quiet moment to explore The Lynelle Collection. Whether you are choosing a meaningful gift, starting an interest-free layaway reservation, or joining our community events, we are honored to serve you with care and integrity.\n\nWhen you are ready, sign in as the Owner to upload your own store welcome video, record a greeting live from your camera, or personalize this welcome note in seconds.',
  greetingHostSignature: 'With gratitude, Founder · S.S. Whitmins Company',
  greetingVideoUrl: '',
  greetingVideoCaption:
    'Owner welcome video — upload an MP4/WebM clip, record a live greeting, or paste a YouTube/Vimeo link from the studio below.',
  assistantName: 'Lynelle (Founder Voice)',
  voiceModelName: 'Kore',
  voiceStylePrompt:
    'Warm, heartfelt, unhurried, refined luxury boutique host speaking with genuine personal care and quiet confidence',
  ownerPersonalityBio:
    'Devoted wife, Founder, and bold Lady Boss of S.S. Whitmins Company. Sassy, fiery, confident executive paired with old-school aristocratic hospitality, proud of honest heirloom craftsmanship, and devoted to building a multi-generational empire with her wife Sherese.',
  signaturePhrases:
    'Welcome into the house of S.S. Whitmins; Every rare treasure is chosen with devotion; Take your time—we are honored to serve you.',
  storeEmailAddress: 'concierge@sswhitmins.com',
  storeEmailSignature:
    'With warmth & gratitude,\nFounder · The Lynelle Collection by S.S. Whitmins Company',
  shippingPolicySummary:
    'Complimentary insured doorstep delivery on orders $150+ (free on every order for Patron members). Orders ship within 2–3 business days in signature navy & champagne-gold presentation packaging.',
  returnsPolicySummary:
    '30-day white-glove online returns & exchanges with prepaid return labels—submit a request anytime from our Client Care & Gift Shop desk.',
  autopilotEnabled: true,
  autopilotAutoApply: true,
};

export const WHOLESALERS: WholesalerSupplier[] = [
  {
    id: 'ws-atelier-verve',
    name: 'Atelier Verve Home Wholesale',
    specialty: 'Luxury Botanical Candles & Vessels',
    location: 'Portland, OR',
    rating: 4.9,
    minOrderUsd: 150,
    leadTime: '3–5 business days',
    phone: '+1 (503) 555-0142',
    email: 'trade@atelierverve.example',
    tradeTerms: 'Net 30 · Free shipping $400+',
  },
  {
    id: 'ws-heritage-flax',
    name: 'Heritage Flax & Mill Direct',
    specialty: 'Belgian Linen & Heirloom Textiles',
    location: 'Savannah, GA',
    rating: 4.9,
    minOrderUsd: 200,
    leadTime: '4–6 business days',
    phone: '+1 (912) 555-0188',
    email: 'wholesale@heritageflax.example',
    tradeTerms: 'Net 15 · Resale cert accepted',
  },
  {
    id: 'ws-saddlecraft',
    name: 'Saddlecraft Tannery Trade',
    specialty: 'Vegetable-Tanned Full-Grain Leather Goods',
    location: 'Austin, TX',
    rating: 4.8,
    minOrderUsd: 250,
    leadTime: '5–7 business days',
    phone: '+1 (512) 555-0164',
    email: 'orders@saddlecrafttrade.example',
    tradeTerms: 'Net 30 · Custom monogramming',
  },
  {
    id: 'ws-kiln-clay',
    name: 'Kiln & Clay Artisan Collective',
    specialty: 'Wheel-Thrown Stoneware & Tableware',
    location: 'Asheville, NC',
    rating: 4.9,
    minOrderUsd: 180,
    leadTime: '4–6 business days',
    phone: '+1 (828) 555-0193',
    email: 'buyers@kilnclaycollective.example',
    tradeTerms: 'Breakage-insured freight',
  },
  {
    id: 'ws-botanical-essence',
    name: 'Botanical Essence Apothecary Trade',
    specialty: 'Fine Fragrance, Oils & Bath Rituals',
    location: 'Santa Barbara, CA',
    rating: 4.8,
    minOrderUsd: 120,
    leadTime: '2–4 business days',
    phone: '+1 (805) 555-0127',
    email: 'wholesale@botanicalessence.example',
    tradeTerms: 'Low MOQ · Private label ready',
  },
];

export const WHOLESALE_CATALOG: WholesaleCatalogItem[] = [
  {
    id: 'witem-midnight-amber-candle',
    supplierId: 'ws-atelier-verve',
    supplierName: 'Atelier Verve Home Wholesale',
    sku: 'AV-CND-204',
    title: 'Midnight Amber & Oud Apothecary Candle',
    subtitle: 'Hand-poured coconut-beeswax blend in cobalt matte vessel',
    category: 'Home Fragrance',
    wholesaleCost: 26,
    suggestedRetail: 74,
    moqUnits: 6,
    image: '/src/assets/images/product_amber_candle_1798266586983.jpg',
    imageAlt: 'Matte stoneware botanical candle on natural travertine surface',
    description:
      'Small-batch 12 oz candle infused with smoked amber resin, warm cedarwood, and dried bergamot peel. Clean 70-hour burn in a reusable kiln-fired jar.',
    careNote: 'Trim cotton wick to 1/4 inch before each burn.',
    dimensions: '3.7 in × 4.2 in · 12 oz',
  },
  {
    id: 'witem-brass-reed-diffuser',
    supplierId: 'ws-atelier-verve',
    supplierName: 'Atelier Verve Home Wholesale',
    sku: 'AV-DIF-118',
    title: 'Brushed Gold Botanical Reed Diffuser',
    subtitle: 'White tea, sandalwood, and crushed fig leaf oil',
    category: 'Home Fragrance',
    wholesaleCost: 22,
    suggestedRetail: 64,
    moqUnits: 6,
    image: '/src/assets/images/product_parfum_bottle_1798266588977.jpg',
    imageAlt: 'Amber botanical glass vessel with warm golden fragrance oil',
    description:
      'Alcohol-free botanical diffuser oil bottled in heavy flint glass with matte rattan reeds for four months of continuous quiet fragrance.',
    careNote: 'Flip reeds weekly to refresh scent throw.',
    dimensions: '6.5 fl oz · 8 rattan reeds included',
  },
  {
    id: 'witem-sapphire-linen-duvet',
    supplierId: 'ws-heritage-flax',
    supplierName: 'Heritage Flax & Mill Direct',
    sku: 'HF-LIN-409',
    title: 'Stonewashed Belgian Linen Table Runner',
    subtitle: 'Heavyweight 210 GSM flax with mitered hemstitch',
    category: 'Textiles',
    wholesaleCost: 34,
    suggestedRetail: 92,
    moqUnits: 4,
    image: '/src/assets/images/product_linen_throw_1798266587497.jpg',
    imageAlt: 'Folded heavyweight Belgian linen textile with soft drape',
    description:
      'Woven from certified European flax and enzyme-washed for heirloom softness. Ideal for holiday hosting and everyday dining tables.',
    careNote: 'Machine wash cold; hang dry or tumble low.',
    dimensions: '18 in × 108 in',
  },
  {
    id: 'witem-woven-napkin-set',
    supplierId: 'ws-heritage-flax',
    supplierName: 'Heritage Flax & Mill Direct',
    sku: 'HF-NAP-112',
    title: 'Heirloom Flax Dinner Napkins (Set of 4)',
    subtitle: 'Botanical-dyed Belgian linen with hand-fringed edge',
    category: 'Textiles',
    wholesaleCost: 19,
    suggestedRetail: 56,
    moqUnits: 6,
    image: '/src/assets/images/product_linen_throw_1798266587497.jpg',
    imageAlt: 'Natural oatmeal woven Belgian linen textile stack',
    description:
      'Generously proportioned 20-inch square dinner napkins that grow softer with every laundering.',
    careNote: 'Wash cool with gentle detergent; press damp if desired.',
    dimensions: '20 in × 20 in · Set of 4',
  },
  {
    id: 'witem-leather-weekender',
    supplierId: 'ws-saddlecraft',
    supplierName: 'Saddlecraft Tannery Trade',
    sku: 'SC-BAG-501',
    title: 'Full-Grain Saddle Leather Weekender',
    subtitle: 'Hand-stitched cabin duffel with solid brass hardware',
    category: 'Leather Goods',
    wholesaleCost: 145,
    suggestedRetail: 385,
    moqUnits: 2,
    image: '/src/assets/images/product_leather_tote_1798266590064.jpg',
    imageAlt: 'Full-grain cognac leather carryall bag with brass fittings',
    description:
      'Crafted from thick vegetable-tanned bridle hide with reinforced rolled handles, interior zip pockets, and detachable shoulder strap.',
    careNote: 'Condition semi-annually with neutral beeswax balm.',
    dimensions: '20 in W × 11 in H × 9.5 in D',
  },
  {
    id: 'witem-leather-journal-folio',
    supplierId: 'ws-saddlecraft',
    supplierName: 'Saddlecraft Tannery Trade',
    sku: 'SC-FOL-219',
    title: 'Bridle Leather Keepsake Journal Folio',
    subtitle: 'Refillable A5 hide cover with stitched pen loop',
    category: 'Leather Goods',
    wholesaleCost: 38,
    suggestedRetail: 108,
    moqUnits: 4,
    image: '/src/assets/images/product_leather_tote_1798266590064.jpg',
    imageAlt: 'Handcrafted vegetable-tanned leather accessory with brass detail',
    description:
      'Designed to patina alongside daily notes, travel sketches, and business ledgers. Includes one archival cream lay-flat notebook.',
    careNote: 'Buff scratches gently with dry cloth.',
    dimensions: '6.2 in × 8.7 in · Fits standard A5 refills',
  },
  {
    id: 'witem-espresso-cup-pair',
    supplierId: 'ws-kiln-clay',
    supplierName: 'Kiln & Clay Artisan Collective',
    sku: 'KC-ESP-305',
    title: 'Speckled Mineral Espresso Cups & Saucers',
    subtitle: 'Wheel-thrown stoneware pair in satin ivory glaze',
    category: 'Tableware',
    wholesaleCost: 24,
    suggestedRetail: 68,
    moqUnits: 6,
    image: '/src/assets/images/product_tea_set_1798266588367.jpg',
    imageAlt: 'Speckled ivory stoneware cups arranged on dark walnut board',
    description:
      'High-fired iron-speckled clay cups shaped for morning espresso or evening herbal tea, retaining warmth gracefully.',
    careNote: 'Dishwasher and microwave safe.',
    dimensions: '4.5 oz cups · 4.75 in saucers · Pair',
  },
  {
    id: 'witem-serving-pitcher',
    supplierId: 'ws-kiln-clay',
    supplierName: 'Kiln & Clay Artisan Collective',
    sku: 'KC-PIT-412',
    title: 'Sculpted Travertine-Glaze Ceramic Pitcher',
    subtitle: 'Hand-pulled handle carafe for water or dried stems',
    category: 'Tableware',
    wholesaleCost: 39,
    suggestedRetail: 112,
    moqUnits: 3,
    image: HERO_IMAGE,
    imageAlt: 'Sculpted cream ceramic vessel on honed stone table',
    description:
      'Architectural stoneware vessel glazed inside for chilled table water and left raw tactile matte outside.',
    careNote: 'Hand wash recommended to preserve matte finish.',
    dimensions: '42 oz · 8.5 in height',
  },
  {
    id: 'witem-botanical-hand-elixir',
    supplierId: 'ws-botanical-essence',
    supplierName: 'Botanical Essence Apothecary Trade',
    sku: 'BE-ELX-109',
    title: 'Bergamot & Cedar Velvet Hand Elixir',
    subtitle: 'Cold-pressed jojoba, shea, and dry amber lotion',
    category: 'Apothecary',
    wholesaleCost: 16,
    suggestedRetail: 46,
    moqUnits: 8,
    image: '/src/assets/images/product_parfum_bottle_1798266588977.jpg',
    imageAlt: 'Amber glass apothecary bottle on sunlit stone surface',
    description:
      'Fast-absorbing botanical hand and cuticle cream housed in refillable heavy amber apothecary glass.',
    careNote: 'Store at room temperature away from direct heat.',
    dimensions: '250 ml amber glass pump bottle',
  },
  {
    id: 'witem-reserve-parfum-oil',
    supplierId: 'ws-botanical-essence',
    supplierName: 'Botanical Essence Apothecary Trade',
    sku: 'BE-OIL-330',
    title: 'No. 07 Royal Neroli Perfume Oil Roll-On',
    subtitle: 'Concentrated alcohol-free botanical extrait',
    category: 'Apothecary',
    wholesaleCost: 21,
    suggestedRetail: 62,
    moqUnits: 6,
    image: '/src/assets/images/product_parfum_bottle_1798266588977.jpg',
    imageAlt: 'Golden amber parfum flacon with wooden cap',
    description:
      'Travel-ready concentrated perfume oil blending orange blossom, warm vanilla bean, and smooth sandalwood.',
    careNote: 'Roll lightly on wrists and collarbones.',
    dimensions: '15 ml heavy glass vial',
  },
  {
    id: 'witem-silk-lounge-set',
    supplierId: 'ws-heritage-flax',
    supplierName: 'Heritage Flax & Mill Direct',
    sku: 'HF-APP-610',
    title: '22-Momme Mulberry Silk Evening Lounge Set',
    subtitle: 'Piped button-down top & relaxed trouser · Luxury Apparel',
    category: 'Luxury Apparel',
    wholesaleCost: 92,
    suggestedRetail: 268,
    moqUnits: 3,
    image: '/src/assets/images/product_linen_throw_1798266587497.jpg',
    imageAlt: 'Folded champagne and navy silk luxury home apparel set',
    description:
      'Lustrous pure mulberry silk loungewear finished with French seams and mother-of-pearl buttons for effortless evenings at home.',
    careNote: 'Hand wash cool or dry clean; steam gently.',
    dimensions: 'Sizes XS–XL · 2-piece luxury lounge set',
  },
  {
    id: 'witem-travertine-bowl',
    supplierId: 'ws-kiln-clay',
    supplierName: 'Kiln & Clay Artisan Collective',
    sku: 'KC-DEC-704',
    title: 'Fluted Travertine Pedestal Centerpiece Bowl',
    subtitle: 'Hand-carved natural limestone vessel · Home Decor',
    category: 'Home Decor',
    wholesaleCost: 58,
    suggestedRetail: 168,
    moqUnits: 3,
    image: HERO_IMAGE,
    imageAlt: 'Carved honed travertine centerpiece bowl on luxury dining table',
    description:
      'Sculptural pedestal bowl carved from solid honed travertine to style entry consoles, dining tables, or kitchen islands.',
    careNote: 'Wipe with damp soft cloth; seal annually for fruit display.',
    dimensions: '11 in diameter × 5.2 in height · 6.4 lbs',
  },
  {
    id: 'witem-hostess-gift-coffret',
    supplierId: 'ws-atelier-verve',
    supplierName: 'Atelier Verve Home Wholesale',
    sku: 'AV-GFT-802',
    title: 'Champagne Evening Hostess Gift Coffret',
    subtitle: 'Votive trio, brass wick trimmer & linen matches · Gift Sets',
    category: 'Gift Sets',
    wholesaleCost: 42,
    suggestedRetail: 124,
    moqUnits: 4,
    image: '/src/assets/images/product_amber_candle_1798266586983.jpg',
    imageAlt: 'Luxury boutique candle gift coffret with gold wick care tools',
    description:
      'Turnkey luxury gift box ready for weddings, anniversaries, and holiday gifting with zero extra packaging needed.',
    careNote: 'Pre-boxed in matte navy ribboned presentation case.',
    dimensions: '9.5 in × 7 in × 3.5 in gift coffret',
  },
];

export const LEGAL_LAUNCH_STEPS: LegalLaunchStep[] = [
  {
    id: 'legal-entity',
    title: 'Register Legal Business Entity (LLC or Sole Proprietorship)',
    category: 'Formation',
    summary:
      'File Articles of Organization with your Secretary of State for S.S. Whitmins Company (and DBA for The Lynelle Collection if operating under a trade name).',
    actionHint: 'Check your state Secretary of State portal and keep your filed certificate number.',
  },
  {
    id: 'legal-ein',
    title: 'Obtain Federal EIN (Employer Identification Number)',
    category: 'Tax & Permits',
    summary:
      'Apply free directly on IRS.gov to receive your federal tax ID needed for business banking, tax filings, employees, and wholesale trade accounts.',
    actionHint: 'Store your official CP 575 letter securely offline; never publish full tax IDs publicly.',
  },
  {
    id: 'legal-resale',
    title: 'State Sales Tax Permit & Resale Certificate',
    category: 'Tax & Permits',
    summary:
      'Register with your state Department of Revenue to collect sales tax legally and present your Resale Certificate to wholesalers for tax-exempt inventory purchasing.',
    actionHint: 'Update your exact local Sales Tax Rate in the Bookkeeping & Taxes panel.',
  },
  {
    id: 'legal-bank',
    title: 'Open Dedicated Business Checking & Tax Reserve Account',
    category: 'Banking & Books',
    summary:
      'Separate personal and S.S. Whitmins Company funds cleanly to protect LLC liability and simplify quarterly estimated taxes.',
    actionHint: 'Transfer your estimated quarterly tax set-aside from the Books tab into savings monthly.',
  },
  {
    id: 'legal-insurance',
    title: 'Secure General & Product Liability Insurance',
    category: 'Policies & Launch',
    summary:
      'Protect your store for candles, fragrance, leather, and artisan home goods before opening public checkout or hosting studio workshops.',
    actionHint: 'Request a Certificate of Insurance (COI) if wholesalers or workshop venues ask.',
  },
  {
    id: 'legal-policies',
    title: 'Finalize Return, Layaway, Privacy & Terms Policies',
    category: 'Policies & Launch',
    summary:
      'Publish clear layaway installment terms, refund windows, shipping timelines, and customer privacy disclosures.',
    actionHint: 'Verify your layaway deposit & installment language matches your local consumer laws.',
  },
  {
    id: 'legal-payments',
    title: 'Connect Live Merchant Processor & Custom Domain',
    category: 'Policies & Launch',
    summary:
      'Activate a live merchant account (Stripe/Square/PayPal Business) and point your official domain to the published storefront.',
    actionHint: 'Run one live $1 test order and confirm tax and receipt delivery before announcing launch.',
  },
  {
    id: 'legal-books',
    title: 'Set Quarterly Tax Calendar & Bookkeeping Review',
    category: 'Banking & Books',
    summary:
      'Schedule April 15, June 15, September 15, and January 15 reminders to export your CSV ledger and file sales/estimated taxes on time.',
    actionHint: 'Use the Export CSV button in the Bookkeeping & Taxes tab each month.',
  },
];

export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = {
  id: 'main',
  legalBusinessName: 'S.S. Whitmins Company (DBA The Lynelle Collection)',
  entityType: 'LLC',
  businessPhone: '+1 (555) 234-8890',
  businessEmail: 'godsgreatness2021@gmail.com',
  salesTaxRate: 8.25,
  incomeTaxReserveRate: 22,
  completedStepIds: ['legal-policies'],
  stepNotesSummary:
    'Keep filing confirmation dates, state permit renewal months, and CPA contact notes here (avoid storing raw SSNs or bank passwords).',
  dailyTasks: [
    'Review incoming orders & update shipping status',
    'Check low-stock items & wholesaler reorder pricing',
    'Respond to customer SMS / phone inquiries',
    'Approve new Lynelle AI Learning Library notes',
    'Reconcile weekly sales & wholesale receipts in Books',
  ],
  completedTaskIds: [],
};

export const SEED_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'led-seed-1',
    ownerId: 'owner-seed',
    entryType: 'wholesale_po',
    category: 'Inventory (COGS)',
    description: 'Initial opening batch — Cedar & Fig Stoneware Candles (12 units)',
    amount: 312,
    taxAmount: 0,
    counterparty: 'Atelier Verve Home Wholesale',
    referenceCode: 'PO-2026-101',
    dateLabel: 'Dec 10, 2026',
    status: 'received',
  },
  {
    id: 'led-seed-2',
    ownerId: 'owner-seed',
    entryType: 'expense',
    category: 'Packaging & Shipping',
    description: 'Branded navy & gold ribboned gift boxes and cotton dust bags',
    amount: 148,
    taxAmount: 12.21,
    counterparty: 'Heritage Box & Wrap Co.',
    referenceCode: 'INV-8841',
    dateLabel: 'Dec 14, 2026',
    status: 'reconciled',
  },
  {
    id: 'led-seed-3',
    ownerId: 'owner-seed',
    entryType: 'sale',
    category: 'Storefront Sales',
    description: 'Opening preview orders (Housekeeping Set & Leather Tote)',
    amount: 750,
    taxAmount: 61.88,
    counterparty: 'Storefront Checkout',
    referenceCode: 'ORD-PREVIEW-01',
    dateLabel: 'Dec 21, 2026',
    status: 'reconciled',
  },
];

export const SEED_COMMS_LOG: CommsLogItem[] = [
  {
    id: 'comm-seed-1',
    ownerId: 'owner-seed',
    channel: 'phone',
    direction: 'outbound',
    contactName: 'Atelier Verve Trade Desk',
    contactHandle: '+1 (503) 555-0142',
    roleTag: 'Wholesaler',
    subject: 'Confirmed Spring Candle Net-30 Terms',
    body: 'Spoke with trade rep regarding resale certificate onboarding and 3-day turnaround for restock POs.',
    durationSec: 245,
    status: 'resolved',
    createdAtLabel: 'Dec 22, 2026',
  },
  {
    id: 'comm-seed-2',
    ownerId: 'owner-seed',
    channel: 'sms',
    direction: 'outbound',
    contactName: 'VIP Preview List',
    contactHandle: '+1 (555) 019-4421',
    roleTag: 'Customer',
    subject: 'Layaway Installment Friendly Reminder',
    body: 'Warm hello from The Lynelle Collection! Your next interest-free layaway installment is ready whenever convenient in your member portal.',
    durationSec: 0,
    status: 'sent',
    createdAtLabel: 'Dec 24, 2026',
  },
];

export const QUICK_DIAL_CONTACTS = [
  { name: 'Atelier Verve Wholesale', handle: '+1 (503) 555-0142', roleTag: 'Wholesaler' as const },
  { name: 'Heritage Flax Mill Direct', handle: '+1 (912) 555-0188', roleTag: 'Wholesaler' as const },
  { name: 'Saddlecraft Tannery Trade', handle: '+1 (512) 555-0164', roleTag: 'Wholesaler' as const },
  { name: 'Kiln & Clay Collective', handle: '+1 (828) 555-0193', roleTag: 'Wholesaler' as const },
  { name: 'Shipping & Freight Support', handle: '+1 (800) 555-0199', roleTag: 'Carrier' as const },
  { name: 'Business CPA / Tax Advisor', handle: '+1 (555) 014-7720', roleTag: 'Advisor' as const },
];

export const SMS_TEMPLATES = [
  {
    label: 'Order Shipped',
    subject: 'Your Lynelle Collection Order Has Shipped',
    body: 'Thank you for shopping with The Lynelle Collection by S.S. Whitmins Company. Your parcel is carefully packed and on its way.',
  },
  {
    label: 'Layaway Reminder',
    subject: 'Friendly Layaway Schedule Note',
    body: 'Warm hello from S.S. Whitmins Company! Your reserved piece is safe in our vault—log in anytime to view or pay your next interest-free installment.',
  },
  {
    label: 'Wholesale Restock',
    subject: 'Wholesale Restock Purchase Order Inquiry',
    body: 'Hello, this is S.S. Whitmins Company (The Lynelle Collection). We would like to place a restock wholesale order and confirm current lead times.',
  },
  {
    label: 'VIP Welcome',
    subject: 'Welcome to S.S. Whitmins Rewards',
    body: 'Welcome to The Lynelle Collection! Your digital Rewards Card is active—enjoy early access, workshops, and member giveaways.',
  },
];

export const SEED_STORE_EMAILS = [
  {
    id: 'mail-seed-1',
    folder: 'inbox' as const,
    category: 'gift_card' as const,
    fromName: 'Evelyn Mercer',
    fromEmail: 'evelyn.mercer@example.com',
    toEmail: 'concierge@sswhitmins.com',
    subject: 'Anniversary Gift Box + Handwritten Card Question',
    body: 'Hello S.S. Whitmins team, I would love to order The Lynelle Grand Gift Suite for our 15th anniversary next week. Can you include a handwritten gold-ink note and let me know if it qualifies for complimentary insured shipping?',
    read: false,
    aiDrafted: false,
    createdAtLabel: 'Today · 10:14 AM',
  },
  {
    id: 'mail-seed-2',
    folder: 'inbox' as const,
    category: 'styling_request' as const,
    fromName: 'Marcus Holloway',
    fromEmail: 'm.holloway@example.com',
    toEmail: 'concierge@sswhitmins.com',
    subject: 'Virtual Home Decor Styling Request — Dining Room & Lounge',
    body: 'Good afternoon! We just moved into a new home and love your midnight-navy and travertine aesthetic. Could we schedule a quick virtual styling session to pair Belgian linen throws, taper holders, and cashmere robes?',
    read: false,
    aiDrafted: false,
    createdAtLabel: 'Yesterday',
  },
  {
    id: 'mail-seed-3',
    folder: 'sent' as const,
    category: 'wholesale' as const,
    fromName: 'The Lynelle Collection',
    fromEmail: 'concierge@sswhitmins.com',
    toEmail: 'trade@atelierverve.example',
    subject: 'Confirmed Resale Certificate & Spring Gift Coffret Allocation',
    body: 'Dear Atelier Verve Trade Team,\n\nThank you for confirming our Net-30 account for S.S. Whitmins Company. Please reserve 12 units of the Champagne Evening Hostess Gift Coffret for our online flagship.\n\nWith warmth & gratitude,\nFounder · The Lynelle Collection by S.S. Whitmins Company',
    read: true,
    aiDrafted: true,
    createdAtLabel: 'Dec 23, 2026',
  },
];

export const SEED_AUTOPILOT_LOGS = [
  {
    id: 'auto-seed-1',
    ownerId: 'owner-seed',
    directive: 'Configure online-only luxury boutique essentials, gift shop policies, and founder voice profile',
    summary:
      'Initialized complimentary insured shipping ($150+), 30-day white-glove returns, Luxury Apparel / Home Decor / Gift Sets merchandising, and synced Founder Voice personality into 24-hour Lynelle Concierge.',
    actionsCount: 4,
    applied: true,
    createdAtLabel: 'Initial Setup',
  },
];

export const SEED_WHOLESALE_ORDERS: WholesaleOrderRecord[] = [
  {
    id: 'wpo-seed-1',
    requestedByUid: 'owner-seed',
    requestedByName: 'S.S. Whitmins Studio',
    supplierName: 'Atelier Verve Home Wholesale',
    sku: 'AV-CND-204',
    productTitle: 'Midnight Amber & Oud Apothecary Candle',
    category: 'Home Fragrance',
    quantity: 12,
    wholesaleUnitCost: 26,
    retailPrice: 74,
    totalWholesaleCost: 312,
    status: 'received',
    createdAtLabel: 'Dec 10, 2026',
  },
  {
    id: 'wpo-seed-2',
    requestedByUid: 'owner-seed',
    requestedByName: 'S.S. Whitmins Studio',
    supplierName: 'Heritage Flax & Mill Direct',
    sku: 'HF-LIN-409',
    productTitle: 'Stonewashed Belgian Linen Table Runner',
    category: 'Textiles',
    quantity: 8,
    wholesaleUnitCost: 34,
    retailPrice: 92,
    totalWholesaleCost: 272,
    status: 'in_transit',
    createdAtLabel: 'Dec 23, 2026',
  },
];

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  browserAlertsEnabled: false,
  soundChimeEnabled: true,
  lowStockThreshold: 8,
  notifyOnOrders: true,
  notifyOnTimeOff: true,
  notifyOnComments: true,
  notifyOnPayroll: true,
};

export const SEED_NOTIFICATIONS: StoreNotification[] = [
  {
    id: 'notif-seed-1',
    recipientRole: 'owner',
    recipientUid: 'owner-seed',
    category: 'stock',
    title: 'Low Stock Alert · Belgian Linen Throw',
    message: 'Inventory is running low. Open Wholesale Sourcing or click +10 Stock to replenish.',
    targetTab: 'wholesale',
    read: false,
    createdAtLabel: 'Today · 9:15 AM',
  },
  {
    id: 'notif-seed-2',
    recipientRole: 'owner',
    recipientUid: 'owner-seed',
    category: 'leave',
    title: 'Time-Off Request Ready for Review',
    message: 'Review upcoming calendar shifts, sick days, and PTO requests under Schedule & Payroll.',
    targetTab: 'schedule_payroll',
    read: false,
    createdAtLabel: 'Today · 8:40 AM',
  },
  {
    id: 'notif-seed-3',
    recipientRole: 'owner',
    recipientUid: 'owner-seed',
    category: 'funding',
    title: 'Missouri Renewal & School Grant Reminder',
    message: 'Check Missouri Statement of No Tax Due and Youth Retail Partnership steps in Missouri Legal & Funding.',
    targetTab: 'missouri',
    read: true,
    createdAtLabel: 'Yesterday',
  },
  {
    id: 'notif-seed-4',
    recipientRole: 'all_staff',
    recipientUid: 'all',
    category: 'staff',
    title: 'Welcome to S.S. Whitmins Employee Shift Portal',
    message: 'Review the Training Video Guide, check your calendar shifts, and keep packing standards verified.',
    targetTab: 'guide',
    read: false,
    createdAtLabel: 'Today',
  },
];

export const SEED_STAFF_SHIFTS: StaffShiftRecord[] = [
  {
    id: 'shift-seed-1',
    employeeUid: 'staff-sample-1',
    employeeName: 'Jordan Vance (Fulfillment Lead)',
    dateIso: '2026-12-28',
    startTime: '09:00',
    endTime: '17:00',
    roleTitle: 'Order Packing & Wholesale Receiving',
    shiftType: 'scheduled',
    approvalStatus: 'scheduled',
    reasonNote: 'Morning packing sweep + receiving Atelier Verve shipment',
    hoursPlanned: 8,
    createdAtLabel: 'Dec 28, 2026',
  },
  {
    id: 'shift-seed-2',
    employeeUid: 'staff-sample-2',
    employeeName: 'Elena Brooks (Client Care)',
    dateIso: '2026-12-29',
    startTime: '10:00',
    endTime: '16:00',
    roleTitle: 'Gift Concierge & VIP Calls',
    shiftType: 'scheduled',
    approvalStatus: 'scheduled',
    reasonNote: 'Customer inquiries & gift note handwriting',
    hoursPlanned: 6,
    createdAtLabel: 'Dec 29, 2026',
  },
  {
    id: 'shift-seed-3',
    employeeUid: 'staff-sample-2',
    employeeName: 'Elena Brooks (Client Care)',
    dateIso: '2027-01-03',
    startTime: '09:00',
    endTime: '17:00',
    roleTitle: 'Requested Day Off (Family Appointment)',
    shiftType: 'pto_day_off',
    approvalStatus: 'pending_request',
    reasonNote: 'Requesting personal day off; willing to trade for Saturday shift.',
    hoursPlanned: 8,
    createdAtLabel: 'Jan 03, 2027',
  },
];

export const SEED_PAYROLL_ENTRIES: PayrollEntryRecord[] = [
  {
    id: 'pay-seed-1',
    employeeUid: 'staff-sample-1',
    employeeName: 'Jordan Vance',
    periodLabel: 'Dec 01 – Dec 15, 2026',
    hoursWorked: 64,
    hourlyRate: 21,
    grossPay: 1344,
    taxWithholding: 196.22,
    employerTaxEstimate: 102.82,
    netPay: 1147.78,
    paymentMethod: 'Direct Deposit',
    status: 'paid',
    payDate: '2026-12-18',
    notes: 'Includes year-end holiday rush fulfillment hours.',
  },
];

export const SEED_STORE_COMMENTS: StoreCommentRecord[] = [
  {
    id: 'cmt-seed-1',
    authorUid: 'cust-seed-1',
    authorName: 'Camille Laurent',
    authorRole: 'customer',
    topic: 'Boutique Experience',
    productTitle: 'Velvet Nightfall Stoneware Candle',
    rating: 5,
    body: 'The navy honeycomb wrapping and handwritten note made our anniversary gift unforgettable. The 24-hour voice concierge helped me pick the perfect scent.',
    ownerReply: 'Thank you so much, Camille! We are honored to wrap every family milestone with care.',
    approved: true,
    createdAtLabel: 'Dec 22, 2026',
  },
  {
    id: 'cmt-seed-2',
    authorUid: 'staff-sample-1',
    authorName: 'Jordan Vance (Fulfillment)',
    authorRole: 'employee',
    topic: 'Team Shift Note',
    productTitle: 'Stonewashed Belgian Linen Table Runner',
    rating: 5,
    body: 'Guests are asking for matching ivory napkin sets with the table runner—placed an 8-unit restock note so our catalog stays ready.',
    ownerReply: 'Great observation Jordan—thank you for keeping the table collection stocked!',
    approved: true,
    createdAtLabel: 'Dec 24, 2026',
  },
];

export const DEFAULT_PHONE_IVR_GREETING =
  'Thank you for calling The Lynelle Collection by S.S. Whitmins Company. Press 1 for Customer Support & Order Status, 2 for Gift Concierge & Layaway Reservations, 3 for Wholesale & Maker Partnerships, 4 for Store Careers & Instant AI Interviews, or 0 to leave a direct voicemail for the Owner.';

export const SEED_JOB_POSTINGS: JobPostingRecord[] = [
  {
    id: 'job-store-manager',
    title: 'Boutique Store Manager',
    department: 'Operations',
    employmentType: 'Full-Time',
    payRange: '$54,000 – $68,000 / yr + quarterly store bonus',
    location: 'Kansas City / Hybrid Studio & Operations',
    summary:
      'Lead daily boutique operations, supervise associate shifts & payroll readiness, oversee catalog inventory, and uphold signature S.S. Whitmins family hospitality.',
    responsibilities:
      'Run morning store checklist, manage associate schedules and time-off coverage, oversee wholesale receiving, resolve VIP client inquiries, and review weekly profit & stock reports.',
    requirements:
      '2+ years retail or studio leadership, organized scheduling habits, warm phone & written guest etiquette, and comfort coordinating inventory.',
    adHeadline: 'NOW HIRING: Boutique Store Manager — Lead The Lynelle Collection (S.S. Whitmins Co.)',
    adSocialCopy:
      'HELP WANTED · Boutique Store Manager ($54K–$68K + Bonus)\nS.S. Whitmins Company is expanding The Lynelle Collection and seeking a warm, organized Store Manager to lead daily operations, scheduling, inventory, and VIP hospitality.\n\nApply & complete your instant 5-minute AI Interview right inside our app today!',
    adJobBoardCopy:
      'Boutique Store Manager — The Lynelle Collection by S.S. Whitmins Company\nPay: $54,000–$68,000/yr + performance bonus\nType: Full-Time | Operations Leadership\n\nResponsibilities:\n• Oversee daily store operations, order fulfillment SLA, and white-glove gift presentation\n• Coordinate staff work schedules, onboarding, and weekly inventory restock orders\n• Lead boutique client concierge phone & email care\n\nApply in 2 minutes and complete your instant guided AI interview directly in our Careers portal.',
    adShortSmsCopy:
      'HELP WANTED: The Lynelle Collection (S.S. Whitmins Co.) is hiring a Boutique Store Manager ($54k-$68k + bonus). Apply & do your quick AI interview in-app now!',
    aiInterviewPrompt:
      'Evaluate leadership maturity, retail inventory discipline, handling employee shift call-outs, calming upset customers, and maintaining heirloom quality standards.',
    status: 'open',
    featured: true,
    createdAtLabel: 'Dec 27, 2026',
  },
  {
    id: 'job-fulfillment-associate',
    title: 'Fulfillment & Gift Packaging Specialist',
    department: 'Fulfillment',
    employmentType: 'Part-Time',
    payRange: '$19 – $23 / hr',
    location: 'Studio Fulfillment Desk (On-Site)',
    summary:
      'Wrap heirloom candles, tableware, and linen gifts with precision, process outgoing parcels, and log restock counts.',
    responsibilities:
      'Verify gift messages and monogram notes, pack fragile stoneware safely, print labels, and update wholesale PO receiving.',
    requirements:
      'Strong attention to detail, ability to lift up to 25 lbs, reliable punctuality, and pride in presentation.',
    adHeadline: 'HELP WANTED: Fulfillment & Gift Packaging Specialist ($19–$23/hr)',
    adSocialCopy:
      'HELP WANTED · Gift Packaging & Fulfillment Specialist ($19–$23/hr)\nLove creating unforgettable unboxing experiences? Join The Lynelle Collection fulfillment desk—apply & interview inside our Careers tab in minutes.',
    adJobBoardCopy:
      'Fulfillment & Gift Packaging Specialist — S.S. Whitmins Company\nPay: $19–$23/hr (Part-Time, flexible morning blocks)\nIdeal for detail-oriented makers and hospitality-minded associates.',
    adShortSmsCopy:
      'S.S. Whitmins Co. is hiring a Fulfillment & Gift Packaging Specialist ($19-$23/hr). Apply & complete your AI interview online today!',
    aiInterviewPrompt:
      'Assess attention to detail, fragile packing judgment, speed under holiday volume, and teamwork reliability.',
    status: 'open',
    featured: true,
    createdAtLabel: 'Dec 27, 2026',
  },
  {
    id: 'job-client-concierge',
    title: 'Client Care & Layaway Concierge',
    department: 'Concierge',
    employmentType: 'Flexible Remote',
    payRange: '$20 – $25 / hr + commission on VIP gifting',
    location: 'Remote / Phone & Store Desk',
    summary:
      'Answer store phone extensions, guide guests with interest-free layaway reservations, follow up on voicemails, and curate personal gift sets.',
    responsibilities:
      'Respond warmly to incoming phone & voicemail inquiries, assist with corporate gifting, and log customer notes.',
    requirements:
      'Clear phone voice, empathetic listening, written polish, and comfort navigating boutique order tools.',
    adHeadline: 'NOW HIRING: Remote Client Care & Layaway Concierge ($20–$25/hr)',
    adSocialCopy:
      'HELP WANTED · Client Care & Gift Concierge ($20–$25/hr)\nFlexible phone & guest hospitality role helping families celebrate milestones with The Lynelle Collection.',
    adJobBoardCopy:
      'Client Care & Layaway Concierge — The Lynelle Collection\nPay: $20–$25/hr + VIP commission\nAnswer incoming extensions, follow up on store voicemails, and guide layaway reservations.',
    adShortSmsCopy:
      'Hiring Client Care & Layaway Concierge ($20-$25/hr, remote-friendly) at The Lynelle Collection. Apply & interview in-app!',
    aiInterviewPrompt:
      'Test phone empathy, upselling without pressure, layaway policy clarity, and handling high-urgency delivery voicemails.',
    status: 'open',
    featured: false,
    createdAtLabel: 'Dec 26, 2026',
  },
];

export const SEED_JOB_APPLICATIONS: JobApplicationRecord[] = [
  {
    id: 'app-seed-mgr-1',
    applicantUid: 'applicant-sample-1',
    jobId: 'job-store-manager',
    jobTitle: 'Boutique Store Manager',
    applicantName: 'Marcus Vance-Hollis',
    applicantEmail: 'marcus.hollis@example.com',
    phone: '(816) 555-0192',
    cityState: 'Kansas City, MO',
    availability: 'Full-Time · Available Immediately (Mon–Sat flexible)',
    desiredPay: '$60,000 / yr',
    yearsExperience: 5,
    experienceSummary:
      'Managed a 9-person home goods & fragrance boutique for 4 years; reduced stockouts by 34% and trained seasonal DECA student interns.',
    whyLynelle:
      'Inspired by the devotion behind S.S. Whitmins Company and want to build a disciplined, joyful boutique operation that scales sustainably.',
    stage: 'ai_interviewed',
    aiScore: 91,
    aiRecommendation: 'Strong Hire — Ready for Owner Call',
    aiSummary:
      'Demonstrated strong command of inventory par levels, calm conflict resolution on missed deliveries, and genuine warmth toward staff scheduling. Minor follow-up: confirm Saturday opening availability during peak Q4 weekends.',
    aiTranscript:
      'Interviewer: Welcome Marcus! Can you share how you handle an employee calling out sick 90 minutes before store opening during a busy gift weekend?\nCandidate: I keep a cross-trained coverage call list ready, step into packing myself for the morning rush, and send calm proactive updates so customers never feel a delay.\nInterviewer: How do you decide when to reorder bestsellers before cash gets tight?\nCandidate: I track 14-day sell-through against lead time and negotiate 30-day Net terms on proven core SKUs while keeping seasonal trials lean.',
    ownerNotes: 'Standout AI interview score. Ready for live phone screen.',
    hiredAccessTier: 'lead_pass',
    createdAtLabel: 'Dec 27, 2026',
  },
];

export const SEED_STORE_DOCUMENTS: StoreDocumentRecord[] = [
  {
    id: 'doc-mo-llc',
    ownerId: 'owner-seed',
    title: 'Missouri LLC Articles of Organization & EIN Confirmation (SS4)',
    folder: 'Formation & Legal',
    fileName: 'SS_Whitmins_MO_LLC_Formation_Packet.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 248000,
    fileUrl: '',
    referenceNumber: 'LC-MO-2026-00419',
    expirationDate: '2027-12-31',
    status: 'active',
    notes: 'Master formation filing for S.S. Whitmins Company LLC. Keep accessible for bank, SBA microloan, and wholesale vendor verification.',
    sharedWithStaff: false,
    createdAtLabel: 'Dec 15, 2026',
  },
  {
    id: 'doc-mo-tax-2643',
    ownerId: 'owner-seed',
    title: 'Missouri Form 2643 Sales & Use Tax Registration + Resale Certificate',
    folder: 'Tax & IRS/MO',
    fileName: 'MO_DOR_2643_Resale_Exemption_Cert.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 184500,
    fileUrl: '',
    referenceNumber: 'MO-TAX-883412',
    expirationDate: '2027-06-30',
    status: 'active',
    notes: 'Required by wholesalers to buy inventory tax-exempt for resale.',
    sharedWithStaff: false,
    createdAtLabel: 'Dec 18, 2026',
  },
  {
    id: 'doc-staff-handbook',
    ownerId: 'owner-seed',
    title: 'S.S. Whitmins Employee Handbook, Gift Packing & Opening SOP',
    folder: 'SOPs & Training',
    fileName: 'Lynelle_Staff_Packing_And_Hospitality_SOP.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 312000,
    fileUrl: '',
    referenceNumber: 'SOP-2026-V2',
    expirationDate: '2027-12-31',
    status: 'active',
    notes: 'Step-by-step associate guide for navy honeycomb wrapping, stoneware cushioning, layaway intake, and phone etiquette.',
    sharedWithStaff: true,
    createdAtLabel: 'Dec 22, 2026',
  },
  {
    id: 'doc-liability-insurance',
    ownerId: 'owner-seed',
    title: 'Commercial General Liability & Inventory Insurance Policy',
    folder: 'Insurance & Leases',
    fileName: 'SS_Whitmins_Commercial_Policy_2026.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 425000,
    fileUrl: '',
    referenceNumber: 'POL-CGL-99201',
    expirationDate: '2027-01-31',
    status: 'needs_renewal',
    notes: 'Annual policy renewal quote review due 14 days before expiration.',
    sharedWithStaff: false,
    createdAtLabel: 'Dec 10, 2026',
  },
];

export const SEED_VOICEMAILS: VoicemailRecord[] = [
  {
    id: 'vm-seed-1',
    callerUid: 'guest-caller-1',
    callerName: 'Claire Montgomery',
    callerPhone: '(816) 555-0148',
    callerEmail: 'claire.montgomery@example.com',
    extension: 'gifting_layaway',
    urgency: 'high',
    subject: 'Custom 18-Box Anniversary Gift Order',
    transcript:
      'Hello S.S. Whitmins Concierge! I am calling from our family reunion committee—we would love to reserve 18 of the Velvet Nightfall Candles and handwritten cards on layaway for January 15th. Please call me back at (816) 555-0148 when your line opens.',
    audioUrl: '',
    durationSec: 34,
    status: 'new',
    ownerNotes: 'High-value custom gifting lead (~$1,224). Call back with wholesale stock check.',
    createdAtLabel: 'Dec 27, 2026 · 10:14 AM',
  },
  {
    id: 'vm-seed-2',
    callerUid: 'guest-caller-2',
    callerName: 'Devon Ortiz',
    callerPhone: '(913) 555-0177',
    callerEmail: 'devon.ortiz@example.com',
    extension: 'hiring_careers',
    urgency: 'normal',
    subject: 'Follow-up on Boutique Store Manager Help Wanted Ad',
    transcript:
      'Hi! I saw your Store Manager Help Wanted posting and just finished my AI interview in the Careers tab. Wanted to introduce myself by voice too and confirm my availability starting next Monday.',
    audioUrl: '',
    durationSec: 22,
    status: 'new',
    ownerNotes: 'Check Hiring Center for Marcus/Devon comparison.',
    createdAtLabel: 'Dec 27, 2026 · 11:40 AM',
  },
];

export const SEED_POLICY_HANDBOOK: StorePolicyRule[] = [
  {
    id: 'pol-safety-lifting',
    category: 'Safety Guidelines',
    code: 'SAF-101',
    title: 'Boutique Packing Station, Ergonomics & Fragile Ware Safety',
    appliesTo: 'All Staff & Public',
    summary:
      'Every associate and seasonal youth intern must follow OSHA safe lifting and stoneware/glass handling standards when unpacking wholesale freight or wrapping parcels.',
    bulletRules: [
      'Never lift cartons over 25 lbs alone; break down wholesale boxes on floor level or request a two-person team lift.',
      'Wear cut-resistant utility gloves only when using safety-retractable box cutters; always cut away from your body.',
      'Keep emergency exit aisles, stairs, and fire extinguishers 100% clear of empty corrugated cartons and honeycomb wrap.',
      'Wrap all stoneware tea services and candle vessels in dual-layer fluted cushioning before sealing.'
    ],
    ownerNote: 'Inspect packing blade guards every Monday morning during the opening checklist.'
  },
  {
    id: 'pol-safety-fragrance',
    category: 'Safety Guidelines',
    code: 'SAF-102',
    title: 'Botanical Candle, Essential Oil & Studio Fire Safety',
    appliesTo: 'All Staff & Public',
    summary:
      'Strict climate control, storage clearance, and open-flame demonstration rules for apothecary and fragrance inventory.',
    bulletRules: [
      'Tester candles may only be lit at attended stone display trays—never leave a flame unattended or within 18 inches of linen textiles.',
      'Keep ABC dry-chemical fire extinguisher inspected monthly and clearly marked behind the packaging counter.',
      'Label any essential-oil skin contact spills cleanly and wash immediately with mild soap & cool water.',
      'In severe weather or tornado warnings, pause deliveries immediately and shelter at interior lowest level.'
    ],
    ownerNote: 'First-aid cabinet & emergency contact sheet posted beside packing station and in Store Files Cabinet.'
  },
  {
    id: 'pol-emp-conduct',
    category: 'Employee Rules & Conduct',
    code: 'EMP-201',
    title: 'Attendance, Shift Scheduling, Sick Days & PTO Notice',
    appliesTo: 'All Employees',
    summary:
      'Clear expectations for clocking in on time, requesting time off via the Work Schedule tab, and notifying management for unexpected illness.',
    bulletRules: [
      'Arrive or log into the Employee Portal at least 10 minutes before your scheduled shift start.',
      'Routine PTO / Days Off must be submitted in the Employee Portal → Schedule tab at least 7 days in advance.',
      'For unexpected sick days, submit a Sick Day notice in-app AND call/leave a voicemail on Extension 0 at least 2 hours before shift opening.',
      'Never share passcodes, owner credentials, customer payment tokens, or private payroll details outside authorized portal tools.'
    ],
    ownerNote: 'Pending sick/PTO requests alert the Owner notification feed automatically.'
  },
  {
    id: 'pol-emp-hospitality',
    category: 'Employee Rules & Conduct',
    code: 'EMP-202',
    title: 'S.S. Whitmins Family Hospitality, Dress & Phone Etiquette',
    appliesTo: 'All Employees',
    summary:
      'How every associate answers the store telephone system, greets visitors, and upholds the devotion of The Lynelle Collection.',
    bulletRules: [
      'Answer every incoming call or callback voicemail with: "Thank you for calling The Lynelle Collection by S.S. Whitmins Company, how may we care for you today?"',
      'Zero tolerance for discrimination, harassment, profanity, or disrespectful speech toward customers, fellow staff, or youth interns.',
      'Attire must remain neat, fragrance-moderate, and closed-toe footwear is required inside fulfillment/packing zones.',
      'All public product feedback or team shift comments must remain constructive and factual.'
    ],
    ownerNote: 'Review Employee Training Guide inside the Portal before first solo shift.'
  },
  {
    id: 'pol-reg-legal',
    category: 'Rules & Regulations',
    code: 'REG-301',
    title: 'Missouri Labor, Youth Intern Safeguards & Tax Compliance',
    appliesTo: 'Management & Youth Interns',
    summary:
      'Binding federal and Missouri retail regulations governing wage/hour accuracy, DECA/FBLA student worker limits, and Form 2643 sales tax handling.',
    bulletRules: [
      'Missouri Youth Labor Compliance: Workers under age 18 never operate box crushers, ladders above 6 ft, or work outside permitted school-week curfews.',
      'Accurate timekeeping is mandatory: every hour worked must be recorded in Payroll before bi-weekly tax withholding runs.',
      'Wholesale tax-exempt purchases require valid MO Form 2643 Resale Certificate attached to the supplier invoice in Store Files.',
      'Personal data, email addresses, and phone voicemails are never sold or shared with outside third-party ad networks.'
    ],
    ownerNote: 'Keep Form 2643, I-9/W-4 packets, and insurance policy updated inside Store Files & Paperwork.'
  },
  {
    id: 'pol-store-customer',
    category: 'Store & Customer Policies',
    code: 'STR-401',
    title: 'Shipping, Returns, Interest-Free Layaway & Rewards Program',
    appliesTo: 'Customers & Staff',
    summary:
      'Official customer-facing and staff-enforced rules for order shipping windows, returns/exchanges, 0%-interest layaway plans, and Rewards points.',
    bulletRules: [
      'Fulfillment & Shipping: Confirmed orders pack within 24–48 business hours with tracking updated by fulfillment staff.',
      'Returns & Exchanges: Unused items in original packaging qualify for exchange or store credit within 30 days (custom monogrammed items final unless damaged).',
      'Interest-Free Layaway: Reservations lock inventory with 25% deposit and 0% interest across scheduled installments; cancellations forfeit restocking fee only if custom.',
      'Rewards Card: Earned points are redeemable toward eligible catalog rewards; non-transferable and non-redeemable for cash.'
    ],
    ownerNote: 'Policy summaries sync automatically with the 24-Hour Lynelle AI Concierge.'
  }
];


