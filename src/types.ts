export type ViewRoute =
  | 'home'
  | 'catalog'
  | 'gifts'
  | 'rewards'
  | 'layaway'
  | 'community'
  | 'journal'
  | 'story'
  | 'greeting'
  | 'legal'
  | 'lawyers'
  | 'account'
  | 'customer-auth'
  | 'employee-auth'
  | 'employee-portal'
  | 'owner-auth'
  | 'owner-studio';

export type ProductCategory =
  | 'All'
  | 'Luxury Apparel'
  | 'Home Decor'
  | 'Gift Sets'
  | 'Home Fragrance'
  | 'Textiles'
  | 'Leather Goods'
  | 'Tableware'
  | 'Apothecary';

export type VoiceModelName = 'Kore' | 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr';

export interface ProductVariant {
  id: string;
  name: string;
  swatchHex: string;
  priceDelta: number;
  stock: number;
}

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'All'>;
  basePrice: number;
  wholesaleCost?: number;
  supplierName?: string;
  sku?: string;
  editionNote: string;
  image: string;
  imageAlt: string;
  description: string;
  materials: string[];
  careNote: string;
  dimensions: string;
  variants: ProductVariant[];
  isCustom?: boolean;
  active?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export type MembershipPlanId = 'classic' | 'collector' | 'patron';

export interface MembershipPlan {
  id: MembershipPlanId;
  name: string;
  monthlyPrice: number;
  pointsMultiplier: number;
  summary: string;
  perks: string[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer' | 'employee' | 'admin';
  cardNumber: string;
  points: number;
  planId: MembershipPlanId;
  optInDeals: boolean;
  optInEarlyAccess: boolean;
  optInWorkshops: boolean;
}

export type SocialAppProvider = 'facebook' | 'youtube' | 'instagram' | 'tiktok';

export interface LinkedAppRecord {
  id: string;
  ownerId: string;
  provider: SocialAppProvider;
  handleOrUrl: string;
  membershipNote: string;
  oauthVerified: boolean;
}

export type PaymentProvider = 'stripe' | 'sandbox_vault' | 'apple_pay' | 'google_pay';
export type PaymentBrand =
  | 'Visa'
  | 'Mastercard'
  | 'Amex'
  | 'Discover'
  | 'Apple Pay'
  | 'Google Pay'
  | 'Bank';

export interface PaymentMethodRecord {
  id: string;
  ownerId: string;
  provider: PaymentProvider;
  vaultToken: string;
  brand: PaymentBrand;
  last4: string;
  expMonth: number;
  expYear: number;
  cardholderName: string;
  billingZip: string;
  isDefault: boolean;
  verified: boolean;
}

export interface PaymentSystemStatus {
  stripeConfigured: boolean;
  stripeMode: 'live' | 'test' | 'preview';
  webhookConfigured: boolean;
  acceptedMethods: string[];
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface OrderRecord {
  id: string;
  ownerId: string;
  customerName: string;
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  pointsEarned: number;
  status: 'confirmed' | 'preparing' | 'shipped' | 'completed';
  summary: string;
  createdAtLabel: string;
}

export interface LayawayPlan {
  id: string;
  ownerId: string;
  productId: string;
  productTitle: string;
  variantName: string;
  totalAmount: number;
  depositPaid: number;
  amountPaid: number;
  remainingBalance: number;
  installmentCount: number;
  installmentsPaid: number;
  nextDueDate: string;
  status: 'active' | 'completed' | 'cancelled';
}

export interface BlogPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  publishedAt: string;
  readTime: string;
}

export interface CommunityEvent {
  id: string;
  authorId: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  category: 'Workshop' | 'Salon' | 'Member Preview' | 'Learning Circle';
  capacity: number;
  description: string;
}

export interface GiveawayEntry {
  id: string;
  ownerId: string;
  giveawayId: string;
  displayName: string;
  tickets: number;
  createdAtLabel: string;
}

export interface EventRsvp {
  id: string;
  ownerId: string;
  eventId: string;
  eventTitle: string;
  seats: number;
}

export interface KnowledgeNote {
  id: string;
  ownerId: string;
  audience: 'customer' | 'employee' | 'both';
  topic: string;
  title: string;
  content: string;
  authorName: string;
  approved: boolean;
}

export interface RewardVoucher {
  id: string;
  label: string;
  pointCost: number;
  discountAmount: number;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SiteContent {
  id: string;
  brandName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  dedicationEyebrow: string;
  dedicationPoem: string;
  featuredHeading: string;
  featuredSubtitle: string;
  catalogEyebrow: string;
  catalogHeading: string;
  footerTitle: string;
  footerSubtitle: string;
  lifeStoryTitle: string;
  lifeStorySubtitle: string;
  lifeStoryChapter1Title: string;
  lifeStoryChapter1Body: string;
  lifeStoryChapter2Title: string;
  lifeStoryChapter2Body: string;
  lifeStoryChapter3Title: string;
  lifeStoryChapter3Body: string;
  lifeStoryQuote: string;
  greetingTitle: string;
  greetingSubtitle: string;
  greetingMessage: string;
  greetingHostSignature: string;
  greetingVideoUrl: string;
  greetingVideoCaption: string;
  assistantName: string;
  voiceModelName: VoiceModelName;
  voiceStylePrompt: string;
  ownerPersonalityBio: string;
  signaturePhrases: string;
  storeEmailAddress: string;
  storeEmailSignature: string;
  shippingPolicySummary: string;
  returnsPolicySummary: string;
  autopilotEnabled: boolean;
  autopilotAutoApply: boolean;
}

export interface WholesalerSupplier {
  id: string;
  name: string;
  specialty: string;
  location: string;
  rating: number;
  minOrderUsd: number;
  leadTime: string;
  phone: string;
  email: string;
  tradeTerms: string;
}

export interface WholesaleCatalogItem {
  id: string;
  supplierId: string;
  supplierName: string;
  sku: string;
  title: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'All'>;
  wholesaleCost: number;
  suggestedRetail: number;
  moqUnits: number;
  image: string;
  imageAlt: string;
  description: string;
  careNote: string;
  dimensions: string;
}

export type LedgerEntryType = 'sale' | 'wholesale_po' | 'expense' | 'tax_payment';

export interface LedgerEntry {
  id: string;
  ownerId: string;
  entryType: LedgerEntryType;
  category: string;
  description: string;
  amount: number;
  taxAmount: number;
  counterparty: string;
  referenceCode: string;
  dateLabel: string;
  status: 'recorded' | 'reconciled' | 'ordered' | 'received';
}

export interface LegalLaunchStep {
  id: string;
  title: string;
  category: 'Formation' | 'Tax & Permits' | 'Banking & Books' | 'Policies & Launch';
  summary: string;
  actionHint: string;
}

export interface BusinessConfig {
  id: string;
  legalBusinessName: string;
  entityType: 'Sole Proprietorship' | 'LLC' | 'S-Corp' | 'Partnership';
  businessPhone: string;
  businessEmail: string;
  salesTaxRate: number;
  incomeTaxReserveRate: number;
  completedStepIds: string[];
  stepNotesSummary: string;
  dailyTasks: string[];
  completedTaskIds: string[];
}

export interface CommsLogItem {
  id: string;
  ownerId: string;
  channel: 'phone' | 'sms' | 'email' | 'internal';
  direction: 'outbound' | 'inbound';
  contactName: string;
  contactHandle: string;
  roleTag: 'Customer' | 'Wholesaler' | 'Carrier' | 'Advisor' | 'Team';
  subject: string;
  body: string;
  durationSec: number;
  status: 'sent' | 'logged' | 'follow_up' | 'resolved';
  createdAtLabel?: string;
}

export type StoreEmailFolder = 'inbox' | 'sent' | 'draft' | 'archived';
export type StoreEmailCategory =
  | 'customer_inquiry'
  | 'styling_request'
  | 'return_exchange'
  | 'gift_card'
  | 'wholesale'
  | 'newsletter';

export interface StoreEmail {
  id: string;
  folder: StoreEmailFolder;
  category: StoreEmailCategory;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  body: string;
  read: boolean;
  aiDrafted: boolean;
  createdAtLabel?: string;
}

export interface AutopilotLog {
  id: string;
  ownerId: string;
  directive: string;
  summary: string;
  actionsCount: number;
  applied: boolean;
  createdAtLabel?: string;
}

export interface AutopilotPlan {
  summary: string;
  actionsTaken: string[];
  siteContentPatch?: Partial<
    Pick<
      SiteContent,
      | 'heroHeadline'
      | 'heroSubtitle'
      | 'featuredHeading'
      | 'featuredSubtitle'
      | 'greetingMessage'
      | 'footerSubtitle'
    >
  >;
  newProducts?: Array<{
    title: string;
    subtitle: string;
    category: Exclude<ProductCategory, 'All'>;
    basePrice: number;
    wholesaleCost: number;
    supplierName: string;
    sku: string;
    editionNote: string;
    description: string;
    careNote: string;
    dimensions: string;
    stock: number;
  }>;
  newBlogPost?: {
    title: string;
    category: string;
    excerpt: string;
    body: string;
  };
  newKnowledgeNote?: {
    topic: string;
    title: string;
    content: string;
    audience: 'customer' | 'employee' | 'both';
  };
  emailDrafts?: Array<{
    toEmail: string;
    subject: string;
    body: string;
    category: StoreEmailCategory;
  }>;
}

export interface GiftCheckoutOptions {
  giftWrap: boolean;
  giftMessage: string;
  monogramNote: string;
}

export type CustomerSubscriptionStatus = 'active' | 'paused' | 'cancelled';

export interface CustomerSubscriptionRecord {
  uid: string;
  displayName: string;
  email: string;
  planId: MembershipPlanId;
  status: CustomerSubscriptionStatus;
  marketingOptIn: boolean;
  googleVerified: boolean;
  createdAtLabel?: string;
}

export type EmployeeDepartment =
  | 'Concierge'
  | 'Fulfillment'
  | 'Inventory'
  | 'Editorial'
  | 'Operations';

export type EmployeeAccessTier =
  | 'associate_pass'
  | 'lead_pass'
  | 'training_pass';

export type EmployeeStatus = 'pending' | 'active' | 'suspended';

export interface EmployeeAccountRecord {
  uid: string;
  displayName: string;
  email: string;
  department: EmployeeDepartment;
  requestedRole: string;
  shiftNote: string;
  accessTier: EmployeeAccessTier;
  status: EmployeeStatus;
  ownerNote: string;
  googleVerified: boolean;
  createdAtLabel?: string;
}

