import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CalendarClock,
  Crown,
  Edit3,
  Flame,
  Gift,
  HardDrive,
  Heart,
  Mail,
  MessageCircle,
  PhoneCall,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import {
  ACTIVE_GIVEAWAY,
  HERO_IMAGE,
  MEMBERSHIP_PLANS,
  REWARD_VOUCHERS,
  SEED_BLOG_POSTS,
  SEED_EVENTS,
  SEED_KNOWLEDGE_NOTES,
  SEED_PRODUCTS,
} from './data/seedData';
import {
  DEFAULT_BUSINESS_CONFIG,
  DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_PHONE_IVR_GREETING,
  DEFAULT_SITE_CONTENT,
  SEED_AUTOPILOT_LOGS,
  SEED_COMMS_LOG,
  SEED_JOB_APPLICATIONS,
  SEED_JOB_POSTINGS,
  SEED_LEDGER_ENTRIES,
  SEED_NOTIFICATIONS,
  SEED_PAYROLL_ENTRIES,
  SEED_POLICY_HANDBOOK,
  SEED_STAFF_SHIFTS,
  SEED_STORE_COMMENTS,
  SEED_STORE_DOCUMENTS,
  SEED_STORE_EMAILS,
  SEED_VOICEMAILS,
  SEED_WHOLESALE_ORDERS,
} from './data/businessSeed';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from './lib/firebase';
import type {
  AutopilotLog,
  AutopilotPlan,
  BlogPost,
  BusinessConfig,
  CartItem,
  CommsLogItem,
  CommunityEvent,
  CustomerSubscriptionRecord,
  CustomerSubscriptionStatus,
  EmployeeAccessTier,
  EmployeeAccountRecord,
  EmployeeDepartment,
  EventRsvp,
  GiftCheckoutOptions,
  GiveawayEntry,
  JobAdStatus,
  JobApplicationRecord,
  JobPostingRecord,
  KnowledgeNote,
  LayawayPlan,
  LedgerEntry,
  LinkedAppRecord,
  MembershipPlanId,
  NotificationCategory,
  NotificationPreferences,
  OrderRecord,
  PaymentBrand,
  PaymentMethodRecord,
  PaymentProvider,
  PaymentSystemStatus,
  PayrollEntryRecord,
  Product,
  ProductCategory,
  RewardVoucher,
  ShiftApprovalStatus,
  ShippingAddress,
  SiteContent,
  SocialAppProvider,
  StaffShiftRecord,
  StoreCommentRecord,
  StoreDocumentRecord,
  StoreEmail,
  StoreEmailCategory,
  StoreNotification,
  UserProfile,
  ViewRoute,
  VoiceModelName,
  VoicemailRecord,
  WholesaleCatalogItem,
  WholesaleOrderRecord,
  WifeDiaryEntryRecord,
  WifeDiaryEntryType,
} from './types';
import { SEED_WIFE_DIARY } from './data/shereseMedia';
import {
  applyLayawayPayment,
  calculateCartTotals,
  calculateLayawaySchedule,
  generateCardNumber,
  getMemberTier,
  makeSafeDocId,
} from './utils/commerce';
import { Header, type HeaderPortalRole } from './components/Header';
import { Footer } from './components/Footer';
import { ProductCard } from './components/ProductCard';
import { ProductDrawer } from './components/ProductDrawer';
import { BagDrawer } from './components/BagDrawer';
import { AssistantDrawer } from './components/AssistantDrawer';
import { RewardsView } from './components/RewardsView';
import { LayawayView } from './components/LayawayView';
import { CommunityView } from './components/CommunityView';
import { AccountView } from './components/AccountView';
import { LifeStoryView } from './components/LifeStoryView';
import { StoreGreetingView } from './components/StoreGreetingView';
import { GiftShopConciergeView } from './components/GiftShopConciergeView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { MissouriLegalHubView } from './components/MissouriLegalHubView';
import { LawyerLookupView } from './components/LawyerLookupView';
import { CustomerAuthView } from './components/CustomerAuthView';
import { EmployeeAuthView } from './components/EmployeeAuthView';
import { EmployeeWorkspaceView } from './components/EmployeeWorkspaceView';
import { OwnerAuthView } from './components/OwnerAuthView';
import { BoutiqueMatchmakerSection } from './components/BoutiqueMatchmakerSection';
import { OperationsHandOffGuide } from './components/OperationsHandOffGuide';
import { CareersHiringView } from './components/CareersHiringView';
import { StorePhoneKiosk } from './components/StorePhoneKiosk';
import { StorePoliciesAndContactView } from './components/StorePoliciesAndContactView';
import { ShareWebsiteWidget } from './components/ShareWebsiteWidget';
import { FoundingDayCounter } from './components/FoundingDayCounter';
import { WifePresenceOverlay } from './components/WifePresenceOverlay';
import { WifeAuthView } from './components/WifeAuthView';
import { WifeExecutiveSanctuary } from './components/WifeExecutiveSanctuary';
import { WifePublicGalleryAndChat } from './components/WifePublicGalleryAndChat';
import { LadyBossAuthView } from './components/LadyBossAuthView';
import { LadyBossCommandSuite } from './components/LadyBossCommandSuite';
import { downloadFlashDriveKit } from './utils/portableKit';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Luxury Apparel',
  'Home Decor',
  'Gift Sets',
  'Home Fragrance',
  'Textiles',
  'Leather Goods',
  'Tableware',
  'Apothecary',
];

const GUEST_PROFILE: UserProfile = {
  uid: 'guest',
  displayName: 'Guest Member',
  email: '',
  role: 'customer',
  cardNumber: 'SSW · 4021 · 8814',
  points: 620,
  planId: 'classic',
  optInDeals: true,
  optInEarlyAccess: false,
  optInWorkshops: true,
};

function mapRemoteStoreProduct(data: Record<string, unknown>): Product {
  const stock = typeof data.stock === 'number' ? data.stock : 10;
  return {
    id: String(data.id),
    title: String(data.title),
    subtitle: String(data.subtitle),
    category: data.category as Exclude<ProductCategory, 'All'>,
    basePrice: Number(data.basePrice) || 50,
    wholesaleCost: typeof data.wholesaleCost === 'number' ? data.wholesaleCost : undefined,
    supplierName: typeof data.supplierName === 'string' ? data.supplierName : undefined,
    sku: typeof data.sku === 'string' ? data.sku : undefined,
    editionNote: String(data.editionNote || 'Owner Selection'),
    image: String(data.image || HERO_IMAGE),
    imageAlt: String(data.imageAlt || data.title || 'Store product'),
    description: String(data.description || ''),
    materials: [String(data.supplierName || 'S.S. Whitmins Curated')],
    careNote: String(data.careNote || 'Handle with care.'),
    dimensions: String(data.dimensions || 'Standard Edition'),
    variants: [
      {
        id: 'standard',
        name: 'Signature Edition',
        swatchHex: '#10233F',
        priceDelta: 0,
        stock,
      },
    ],
    isCustom: true,
    active: data.active !== false,
  };
}

export function App() {
  const [activeView, setActiveView] = useState<ViewRoute>('home');
  const [authGateNotice, setAuthGateNotice] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('ssw_wishlist_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [inspectedProduct, setInspectedProduct] = useState<{
    product: Product;
    variantId: string;
  } | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Auth, subscription & employee records (strictly separated)
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [firebaseUser, setFirebaseUser] = useState<{
    uid: string;
    displayName: string;
    email: string;
    emailVerified: boolean;
  } | null>(null);
  const [profile, setProfile] = useState<UserProfile>(GUEST_PROFILE);
  const [customerSubscription, setCustomerSubscription] =
    useState<CustomerSubscriptionRecord | null>(null);
  const [employeeRecord, setEmployeeRecord] = useState<EmployeeAccountRecord | null>(null);
  const [allCustomerSubscriptions, setAllCustomerSubscriptions] = useState<
    CustomerSubscriptionRecord[]
  >([]);
  const [allEmployees, setAllEmployees] = useState<EmployeeAccountRecord[]>([]);

  // Storefront CMS & Owner OS state
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(SEED_LEDGER_ENTRIES);
  const [businessConfig, setBusinessConfig] = useState<BusinessConfig>(DEFAULT_BUSINESS_CONFIG);
  const [commsLog, setCommsLog] = useState<CommsLogItem[]>(SEED_COMMS_LOG);
  const [storeEmails, setStoreEmails] = useState<StoreEmail[]>(SEED_STORE_EMAILS);
  const [autopilotLogs, setAutopilotLogs] = useState<AutopilotLog[]>(SEED_AUTOPILOT_LOGS);
  const [wholesaleOrders, setWholesaleOrders] =
    useState<WholesaleOrderRecord[]>(SEED_WHOLESALE_ORDERS);
  const [linkedApps, setLinkedApps] = useState<LinkedAppRecord[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRecord[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentSystemStatus>({
    stripeConfigured: false,
    stripeMode: 'preview',
    webhookConfigured: false,
    acceptedMethods: ['Visa', 'Mastercard', 'Amex', 'Discover', 'Apple Pay', 'Google Pay'],
  });

  // Commerce & Community state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<RewardVoucher | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [layawayPlans, setLayawayPlans] = useState<LayawayPlan[]>([]);
  const [rsvps, setRsvps] = useState<EventRsvp[]>([]);
  const [giveawayEntry, setGiveawayEntry] = useState<GiveawayEntry | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(SEED_BLOG_POSTS);
  const [events, setEvents] = useState<CommunityEvent[]>(SEED_EVENTS);
  const [knowledgeNotes, setKnowledgeNotes] = useState<KnowledgeNote[]>(SEED_KNOWLEDGE_NOTES);
  const [notifications, setNotifications] = useState<StoreNotification[]>(SEED_NOTIFICATIONS);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() => {
    try {
      const raw = window.localStorage.getItem('ssw_owner_notif_prefs_v1');
      if (raw) {
        return { ...DEFAULT_NOTIFICATION_PREFS, ...(JSON.parse(raw) as Partial<NotificationPreferences>) };
      }
    } catch {
      // use default prefs
    }
    return DEFAULT_NOTIFICATION_PREFS;
  });
  const [staffShifts, setStaffShifts] = useState<StaffShiftRecord[]>(SEED_STAFF_SHIFTS);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntryRecord[]>(SEED_PAYROLL_ENTRIES);
  const [storeComments, setStoreComments] = useState<StoreCommentRecord[]>(SEED_STORE_COMMENTS);
  const [jobPostings, setJobPostings] = useState<JobPostingRecord[]>(SEED_JOB_POSTINGS);
  const [jobApplications, setJobApplications] =
    useState<JobApplicationRecord[]>(SEED_JOB_APPLICATIONS);
  const [storeDocuments, setStoreDocuments] =
    useState<StoreDocumentRecord[]>(SEED_STORE_DOCUMENTS);
  const [voicemails, setVoicemails] = useState<VoicemailRecord[]>(SEED_VOICEMAILS);
  const [wifeDiary, setWifeDiary] = useState<WifeDiaryEntryRecord[]>(SEED_WIFE_DIARY);
  const [preselectedJobId, setPreselectedJobId] = useState<string | null>(null);
  const [homeCommercialUrl, setHomeCommercialUrl] = useState('');
  const [buildingHomeVideo, setBuildingHomeVideo] = useState(false);
  const [homeGrandOpeningUrl, setHomeGrandOpeningUrl] = useState('');
  const [buildingOpeningVideo, setBuildingOpeningVideo] = useState(false);
  const [homeVideoError, setHomeVideoError] = useState('');
  const [communityInitialTab, setCommunityInitialTab] = useState<
    'events' | 'giveaway' | 'journal' | 'comments' | 'explore'
  >('events');
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [sectionFeedback, setSectionFeedback] = useState('');

  // Strict 3-tier role computation: employees NEVER inherit owner/admin privileges!
  const isOwnerAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    (firebaseUser?.email?.toLowerCase() === 'godsgreatness2021@gmail.com' ||
      profile.role === 'admin');
  const isActiveEmployee =
    Boolean(firebaseUser?.emailVerified) && employeeRecord?.status === 'active';
  const isSubscribedCustomer =
    Boolean(firebaseUser?.emailVerified) && customerSubscription?.status === 'active';
  const isAdmin = isOwnerAdmin;

  const portalRole: HeaderPortalRole = isOwnerAdmin
    ? 'owner'
    : isActiveEmployee
    ? 'employee'
    : isSubscribedCustomer
    ? 'customer'
    : 'guest';

  const allProducts = useMemo(() => {
    const activeCustom = customProducts.filter((p) => p.active !== false);
    const customSkus = new Set(activeCustom.map((p) => p.sku).filter(Boolean));
    const customIds = new Set(activeCustom.map((p) => p.id));
    const remainingSeeds = SEED_PRODUCTS.filter(
      (p) => !customIds.has(p.id) && !(p.sku && customSkus.has(p.sku))
    );
    return [...activeCustom, ...remainingSeeds];
  }, [customProducts]);

  const savedProducts = useMemo(
    () => allProducts.filter((p) => wishlistIds.includes(p.id)),
    [allProducts, wishlistIds]
  );

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const toggleWishlist = (productId: string) => {
    const alreadySaved = wishlistIds.includes(productId);
    const next = alreadySaved
      ? wishlistIds.filter((id) => id !== productId)
      : [productId, ...wishlistIds];
    setWishlistIds(next);
    try {
      window.localStorage.setItem('ssw_wishlist_v1', JSON.stringify(next));
    } catch {
      // Ignore storage failures
    }
    flashToast(alreadySaved ? 'Removed from Saved Favorites.' : 'Saved to your Favorites.');
  };

  useEffect(() => {
    void testFirestoreConnection();

    // Check online payment processor status & verify Stripe return session if present
    const initPayments = async () => {
      try {
        const res = await fetch('/api/payments/status');
        if (res.ok) {
          const data = (await res.json()) as PaymentSystemStatus;
          setPaymentStatus(data);
        }
      } catch {
        // Keep preview status
      }

      const urlParams = new URLSearchParams(window.location.search);
      const applyParam = urlParams.get('apply');
      const viewParam = urlParams.get('view') as ViewRoute | null;
      if (applyParam) {
        setPreselectedJobId(applyParam);
        setActiveView('careers');
      } else if (
        viewParam &&
        [
          'careers',
          'phone',
          'policies',
          'contact',
          'greeting',
          'story',
          'employee-auth',
          'owner-auth',
          'customer-auth',
          'wife-auth',
          'wife-sanctuary',
          'lady-boss-auth',
        ].includes(viewParam)
      ) {
        setActiveView(viewParam);
      }

      const sessionId = urlParams.get('session_id');
      const paymentFlag = urlParams.get('payment');
      const setupFlag = urlParams.get('payment_setup');
      if (sessionId && (paymentFlag === 'success' || setupFlag === 'success')) {
        try {
          const verifyResp = await fetch(
            `/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`
          );
          if (verifyResp.ok) {
            const verified = (await verifyResp.json()) as {
              mode?: string;
              paymentStatus?: string;
              amountTotal?: number;
              cardSummary?: {
                stripePaymentMethodId: string;
                brand: PaymentBrand;
                last4: string;
                expMonth: number;
                expYear: number;
                cardholderName: string;
                billingZip: string;
              } | null;
            };
            if (setupFlag === 'success' && verified.cardSummary) {
              const cs = verified.cardSummary;
              setPaymentMethods((prev) => [
                {
                  id: makeSafeDocId('pm'),
                  ownerId: auth.currentUser?.uid ?? 'guest',
                  provider: 'stripe',
                  vaultToken: cs.stripePaymentMethodId.replace(/[^a-zA-Z0-9_-]/g, ''),
                  brand: cs.brand,
                  last4: cs.last4,
                  expMonth: cs.expMonth,
                  expYear: cs.expYear,
                  cardholderName: cs.cardholderName,
                  billingZip: cs.billingZip,
                  isDefault: prev.length === 0,
                  verified: true,
                },
                ...prev,
              ]);
              setActiveView('account');
              flashToast(`Verified ${cs.brand} •••• ${cs.last4} saved via Stripe Vault.`);
            } else if (paymentFlag === 'success' && verified.paymentStatus === 'paid') {
              flashToast(
                `Stripe payment confirmed ($${(verified.amountTotal ?? 0).toFixed(2)}). Thank you for your order!`
              );
              setCart([]);
              setActiveView('account');
            }
          }
        } catch {
          // Ignore verification errors on stale return URLs
        } finally {
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
    };
    void initPayments();

    // Load public storefront CMS, custom products, jobs, and editorial data once
    const loadPublic = async () => {
      try {
        const [siteSnap, customProdSnap, postsSnap, eventsSnap, notesSnap, commentsSnap, jobsSnap, wifeDiarySnap] =
          await Promise.all([
            getDoc(doc(db, 'siteContent', 'main')),
            getDocs(query(collection(db, 'storeProducts'), limit(40))),
            getDocs(query(collection(db, 'blogPosts'), limit(20))),
            getDocs(query(collection(db, 'events'), limit(20))),
            getDocs(
              query(collection(db, 'knowledgeNotes'), where('approved', '==', true), limit(25))
            ),
            getDocs(
              query(collection(db, 'storeComments'), where('approved', '==', true), limit(40))
            ),
            getDocs(query(collection(db, 'jobPostings'), limit(30))),
            getDocs(
              query(collection(db, 'wifeDiary'), where('publishedToPublic', '==', true), limit(30))
            ),
          ]);

        if (siteSnap.exists()) {
          const data = siteSnap.data();
          setSiteContent((prev) => ({
            ...prev,
            brandName: String(data.brandName || prev.brandName),
            heroEyebrow: String(data.heroEyebrow || prev.heroEyebrow),
            heroHeadline: String(data.heroHeadline || prev.heroHeadline),
            heroSubtitle: String(data.heroSubtitle || prev.heroSubtitle),
            heroPrimaryCta: String(data.heroPrimaryCta || prev.heroPrimaryCta),
            heroSecondaryCta: String(data.heroSecondaryCta || prev.heroSecondaryCta),
            dedicationEyebrow: String(data.dedicationEyebrow || prev.dedicationEyebrow),
            dedicationPoem: String(data.dedicationPoem || prev.dedicationPoem),
            featuredHeading: String(data.featuredHeading || prev.featuredHeading),
            featuredSubtitle: String(data.featuredSubtitle || prev.featuredSubtitle),
            catalogEyebrow: String(data.catalogEyebrow || prev.catalogEyebrow),
            catalogHeading: String(data.catalogHeading || prev.catalogHeading),
            footerTitle: String(data.footerTitle || prev.footerTitle),
            footerSubtitle: String(data.footerSubtitle || prev.footerSubtitle),
            lifeStoryTitle: String(data.lifeStoryTitle || prev.lifeStoryTitle),
            lifeStorySubtitle: String(data.lifeStorySubtitle || prev.lifeStorySubtitle),
            lifeStoryChapter1Title: String(
              data.lifeStoryChapter1Title || prev.lifeStoryChapter1Title
            ),
            lifeStoryChapter1Body: String(
              data.lifeStoryChapter1Body || prev.lifeStoryChapter1Body
            ),
            lifeStoryChapter2Title: String(
              data.lifeStoryChapter2Title || prev.lifeStoryChapter2Title
            ),
            lifeStoryChapter2Body: String(
              data.lifeStoryChapter2Body || prev.lifeStoryChapter2Body
            ),
            lifeStoryChapter3Title: String(
              data.lifeStoryChapter3Title || prev.lifeStoryChapter3Title
            ),
            lifeStoryChapter3Body: String(
              data.lifeStoryChapter3Body || prev.lifeStoryChapter3Body
            ),
            lifeStoryQuote: String(data.lifeStoryQuote || prev.lifeStoryQuote),
            greetingTitle: String(data.greetingTitle || prev.greetingTitle),
            greetingSubtitle: String(data.greetingSubtitle || prev.greetingSubtitle),
            greetingMessage: String(data.greetingMessage || prev.greetingMessage),
            greetingHostSignature: String(
              data.greetingHostSignature || prev.greetingHostSignature
            ),
            greetingVideoUrl: String(data.greetingVideoUrl ?? prev.greetingVideoUrl),
            greetingVideoCaption: String(
              data.greetingVideoCaption ?? prev.greetingVideoCaption
            ),
            assistantName: String(data.assistantName || prev.assistantName),
            voiceModelName: (['Kore', 'Charon', 'Fenrir', 'Puck', 'Zephyr'].includes(
              String(data.voiceModelName)
            )
              ? data.voiceModelName
              : prev.voiceModelName) as VoiceModelName,
            voiceStylePrompt: String(data.voiceStylePrompt || prev.voiceStylePrompt),
            ownerPersonalityBio: String(data.ownerPersonalityBio || prev.ownerPersonalityBio),
            signaturePhrases: String(data.signaturePhrases || prev.signaturePhrases),
            storeEmailAddress: String(data.storeEmailAddress || prev.storeEmailAddress),
            storeEmailSignature: String(data.storeEmailSignature || prev.storeEmailSignature),
            shippingPolicySummary: String(
              data.shippingPolicySummary || prev.shippingPolicySummary
            ),
            returnsPolicySummary: String(
              data.returnsPolicySummary || prev.returnsPolicySummary
            ),
            autopilotEnabled:
              typeof data.autopilotEnabled === 'boolean'
                ? data.autopilotEnabled
                : prev.autopilotEnabled,
            autopilotAutoApply:
              typeof data.autopilotAutoApply === 'boolean'
                ? data.autopilotAutoApply
                : prev.autopilotAutoApply,
          }));
        }

        if (!customProdSnap.empty) {
          setCustomProducts(
            customProdSnap.docs.map((d) => mapRemoteStoreProduct(d.data() as Record<string, unknown>))
          );
        }

        if (!postsSnap.empty) {
          const remotePosts = postsSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: data.id as string,
              authorId: data.authorId as string,
              authorName: data.authorName as string,
              title: data.title as string,
              category: data.category as string,
              excerpt: data.excerpt as string,
              body: data.body as string,
              publishedAt: data.publishedAt as string,
              readTime: '4 min read',
            };
          });
          setBlogPosts([...remotePosts, ...SEED_BLOG_POSTS]);
        }
        if (!eventsSnap.empty) {
          const remoteEvents = eventsSnap.docs.map((d) => d.data() as CommunityEvent);
          setEvents([...remoteEvents, ...SEED_EVENTS]);
        }
        if (!notesSnap.empty) {
          const remoteNotes = notesSnap.docs.map((d) => d.data() as KnowledgeNote);
          setKnowledgeNotes([...remoteNotes, ...SEED_KNOWLEDGE_NOTES]);
        }
        if (!commentsSnap.empty) {
          const remoteComments = commentsSnap.docs.map((d) => d.data() as StoreCommentRecord);
          setStoreComments([...remoteComments, ...SEED_STORE_COMMENTS]);
        }
        if (!jobsSnap.empty) {
          const remoteJobs = jobsSnap.docs.map((d) => d.data() as JobPostingRecord);
          const remoteIds = new Set(remoteJobs.map((j) => j.id));
          setJobPostings([
            ...remoteJobs,
            ...SEED_JOB_POSTINGS.filter((s) => !remoteIds.has(s.id)),
          ]);
        }
        if (!wifeDiarySnap.empty) {
          const remoteDiary = wifeDiarySnap.docs.map((d) => d.data() as WifeDiaryEntryRecord);
          const remoteDiaryIds = new Set(remoteDiary.map((w) => w.id));
          setWifeDiary([
            ...remoteDiary,
            ...SEED_WIFE_DIARY.filter((s) => !remoteDiaryIds.has(s.id)),
          ]);
        }
      } catch {
        // Keep seeded editorial items available when offline or unseeded
      }
    };
    void loadPublic();

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setProfile(GUEST_PROFILE);
        setCustomerSubscription(null);
        setEmployeeRecord(null);
        setAllCustomerSubscriptions([]);
        setAllEmployees([]);
        setOrders([]);
        setLayawayPlans([]);
        setRsvps([]);
        setGiveawayEntry(null);
        setLinkedApps([]);
        setPaymentMethods([]);
        setLedgerEntries(SEED_LEDGER_ENTRIES);
        setBusinessConfig(DEFAULT_BUSINESS_CONFIG);
        setCommsLog(SEED_COMMS_LOG);
        setStoreEmails(SEED_STORE_EMAILS);
        setAutopilotLogs(SEED_AUTOPILOT_LOGS);
        setWholesaleOrders(SEED_WHOLESALE_ORDERS);
        setNotifications(SEED_NOTIFICATIONS);
        setStaffShifts(SEED_STAFF_SHIFTS);
        setPayrollEntries(SEED_PAYROLL_ENTRIES);
        setJobApplications(SEED_JOB_APPLICATIONS);
        setStoreDocuments(SEED_STORE_DOCUMENTS);
        setVoicemails(SEED_VOICEMAILS);
        setAuthReady(true);
        return;
      }

      setFirebaseUser({
        uid: user.uid,
        displayName: user.displayName || 'Valued Member',
        email: user.email || '',
        emailVerified: user.emailVerified,
      });

      const userIsOwner =
        user.emailVerified && user.email?.toLowerCase() === 'godsgreatness2021@gmail.com';

      try {
        let hasAdminMarker = false;
        if (user.emailVerified) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', user.uid));
            hasAdminMarker = adminSnap.exists() && adminSnap.data().role === 'admin';
          } catch {
            hasAdminMarker = false;
          }
        }

        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        let resolvedRole: UserProfile['role'] =
          userIsOwner || hasAdminMarker ? 'admin' : 'customer';

        if (snap.exists()) {
          const data = snap.data();
          resolvedRole =
            hasAdminMarker || userIsOwner
              ? 'admin'
              : ((data.role as UserProfile['role']) || resolvedRole);
          setProfile({
            uid: user.uid,
            displayName: (data.displayName as string) || user.displayName || 'Valued Member',
            email: (data.email as string) || user.email || '',
            role: resolvedRole,
            cardNumber: (data.cardNumber as string) || generateCardNumber(user.uid),
            points: typeof data.points === 'number' ? data.points : 250,
            planId: (data.planId as MembershipPlanId) || 'classic',
            optInDeals: Boolean(data.optInDeals),
            optInEarlyAccess: Boolean(data.optInEarlyAccess),
            optInWorkshops: Boolean(data.optInWorkshops),
          });
        } else if (user.emailVerified && user.email) {
          const newProfile: UserProfile = {
            uid: user.uid,
            displayName: (user.displayName || 'Valued Member').slice(0, 80),
            email: user.email,
            role: 'customer',
            cardNumber: generateCardNumber(user.uid),
            points: 250,
            planId: 'classic',
            optInDeals: true,
            optInEarlyAccess: false,
            optInWorkshops: true,
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }

        let loadedSub: CustomerSubscriptionRecord | null = null;
        let loadedEmp: EmployeeAccountRecord | null = null;
        try {
          const [subSnap, empSnap] = await Promise.all([
            getDoc(doc(db, 'customerSubscriptions', user.uid)),
            getDoc(doc(db, 'employees', user.uid)),
          ]);
          if (subSnap.exists()) {
            const s = subSnap.data();
            loadedSub = {
              uid: String(s.uid || user.uid),
              email: String(s.email || user.email || ''),
              displayName: String(s.displayName || user.displayName || 'Valued Member'),
              planId: (['classic', 'collector', 'patron'].includes(String(s.planId))
                ? s.planId
                : 'classic') as MembershipPlanId,
              status: (['active', 'paused', 'cancelled'].includes(String(s.status))
                ? s.status
                : 'active') as CustomerSubscriptionStatus,
              marketingOptIn: Boolean(s.marketingOptIn),
              googleVerified: Boolean(s.googleVerified),
              createdAtLabel: 'Google Verified',
            };
          }
          if (empSnap.exists()) {
            const e = empSnap.data();
            loadedEmp = {
              uid: String(e.uid || user.uid),
              email: String(e.email || user.email || ''),
              displayName: String(e.displayName || user.displayName || 'Team Member'),
              department: String(e.department || 'Fulfillment') as EmployeeDepartment,
              requestedRole: String(e.requestedRole || 'Boutique Associate'),
              accessTier: String(e.accessTier || 'associate_pass') as EmployeeAccessTier,
              status: String(e.status || 'pending') as EmployeeAccountRecord['status'],
              shiftNote: String(e.shiftNote || ''),
              ownerNote: String(e.ownerNote || ''),
              googleVerified: Boolean(e.googleVerified),
              createdAtLabel: 'Google Verified',
            };
          }
        } catch {
          // Records do not exist yet for a brand new Google user
        }
        setCustomerSubscription(loadedSub);
        setEmployeeRecord(loadedEmp);

        const effectiveOwner = userIsOwner || (user.emailVerified && resolvedRole === 'admin');
        const effectiveEmployee = Boolean(user.emailVerified && loadedEmp?.status === 'active');

        const ordersQuery =
          effectiveOwner || effectiveEmployee
            ? query(collection(db, 'orders'), limit(40))
            : query(collection(db, 'orders'), where('ownerId', '==', user.uid), limit(25));

        const layawayQuery = effectiveOwner
          ? query(collection(db, 'layaway'), limit(40))
          : query(collection(db, 'layaway'), where('ownerId', '==', user.uid), limit(25));

        const [ordersSnap, layawaySnap, rsvpSnap, giveawaySnap, linkedSnap, paymentSnap] =
          await Promise.all([
            getDocs(ordersQuery),
            getDocs(layawayQuery),
            getDocs(
              query(collection(db, 'eventRsvps'), where('ownerId', '==', user.uid), limit(25))
            ),
            getDocs(
              query(collection(db, 'giveawayEntries'), where('ownerId', '==', user.uid), limit(5))
            ),
            getDocs(
              query(
                collection(db, 'users', user.uid, 'linkedApps'),
                where('ownerId', '==', user.uid),
                limit(10)
              )
            ),
            getDocs(
              query(
                collection(db, 'users', user.uid, 'paymentMethods'),
                where('ownerId', '==', user.uid),
                limit(10)
              )
            ),
          ]);

        setOrders(
          ordersSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: data.id as string,
              ownerId: data.ownerId as string,
              customerName: data.customerName as string,
              itemCount: data.itemCount as number,
              subtotal: data.subtotal as number,
              discount: data.discount as number,
              total: data.total as number,
              pointsEarned: data.pointsEarned as number,
              status: data.status as OrderRecord['status'],
              summary: data.summary as string,
              createdAtLabel: 'Saved order',
            };
          })
        );
        setLayawayPlans(layawaySnap.docs.map((d) => d.data() as LayawayPlan));
        setRsvps(rsvpSnap.docs.map((d) => d.data() as EventRsvp));
        setLinkedApps(
          linkedSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id),
              ownerId: String(data.ownerId),
              provider: data.provider as SocialAppProvider,
              handleOrUrl: String(data.handleOrUrl),
              membershipNote: String(data.membershipNote || ''),
              oauthVerified: Boolean(data.oauthVerified),
            };
          })
        );
        setPaymentMethods(
          paymentSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id),
              ownerId: String(data.ownerId),
              provider: data.provider as PaymentProvider,
              vaultToken: String(data.vaultToken),
              brand: data.brand as PaymentBrand,
              last4: String(data.last4),
              expMonth: Number(data.expMonth) || 12,
              expYear: Number(data.expYear) || 2029,
              cardholderName: String(data.cardholderName || 'Member'),
              billingZip: String(data.billingZip || '00000'),
              isDefault: Boolean(data.isDefault),
              verified: Boolean(data.verified),
            };
          })
        );

        if (!giveawaySnap.empty) {
          const g = giveawaySnap.docs[0].data();
          setGiveawayEntry({
            id: g.id as string,
            ownerId: g.ownerId as string,
            giveawayId: g.giveawayId as string,
            displayName: g.displayName as string,
            tickets: g.tickets as number,
            createdAtLabel: 'Confirmed',
          });
        }

        if (effectiveEmployee || effectiveOwner) {
          try {
            const poSnap = await getDocs(query(collection(db, 'wholesaleOrders'), limit(50)));
            if (!poSnap.empty) {
              setWholesaleOrders(
                poSnap.docs.map((d) => ({
                  ...(d.data() as WholesaleOrderRecord),
                  createdAtLabel: 'Saved PO',
                }))
              );
            }
          } catch {
            // Keep seeded wholesale POs when unseeded
          }
        }

        if (effectiveEmployee && !effectiveOwner) {
          try {
            const [staffNotesSnap, empNotifsSnap, empShiftsSnap, empPaySnap] = await Promise.all([
              getDocs(query(collection(db, 'knowledgeNotes'), limit(35))),
              getDocs(
                query(
                  collection(db, 'storeNotifications'),
                  where('recipientRole', '==', 'all_staff'),
                  limit(30)
                )
              ),
              getDocs(
                query(
                  collection(db, 'staffShifts'),
                  where('employeeUid', '==', user.uid),
                  limit(30)
                )
              ),
              getDocs(
                query(
                  collection(db, 'payrollEntries'),
                  where('employeeUid', '==', user.uid),
                  limit(30)
                )
              ),
            ]);
            if (!staffNotesSnap.empty) {
              setKnowledgeNotes(staffNotesSnap.docs.map((d) => d.data() as KnowledgeNote));
            }
            if (!empNotifsSnap.empty) {
              setNotifications([
                ...empNotifsSnap.docs.map((d) => d.data() as StoreNotification),
                ...SEED_NOTIFICATIONS,
              ]);
            }
            if (!empShiftsSnap.empty) {
              setStaffShifts(empShiftsSnap.docs.map((d) => d.data() as StaffShiftRecord));
            }
            if (!empPaySnap.empty) {
              setPayrollEntries(empPaySnap.docs.map((d) => d.data() as PayrollEntryRecord));
            }
          } catch {
            // Keep existing defaults when unseeded
          }
        }

        if (effectiveOwner) {
          const [
            ledgerSnap,
            configSnap,
            commsSnap,
            emailsSnap,
            autopilotSnap,
            allSubsSnap,
            allEmpsSnap,
            ownerNotifsSnap,
            allShiftsSnap,
            allPayrollSnap,
            allCommentsSnap,
          ] = await Promise.all([
            getDocs(query(collection(db, 'ledgerEntries'), limit(50))),
            getDoc(doc(db, 'businessConfig', 'main')),
            getDocs(query(collection(db, 'commsLog'), limit(40))),
            getDocs(query(collection(db, 'storeEmails'), limit(50))),
            getDocs(query(collection(db, 'autopilotLogs'), limit(30))),
            getDocs(query(collection(db, 'customerSubscriptions'), limit(100))),
            getDocs(query(collection(db, 'employees'), limit(100))),
            getDocs(query(collection(db, 'storeNotifications'), limit(50))),
            getDocs(query(collection(db, 'staffShifts'), limit(50))),
            getDocs(query(collection(db, 'payrollEntries'), limit(50))),
            getDocs(query(collection(db, 'storeComments'), limit(50))),
          ]);

          setAllCustomerSubscriptions(
            allSubsSnap.docs.map((d) => {
              const s = d.data();
              return {
                uid: String(s.uid || d.id),
                email: String(s.email || ''),
                displayName: String(s.displayName || 'Member'),
                planId: (s.planId as MembershipPlanId) || 'classic',
                status: (s.status as CustomerSubscriptionStatus) || 'active',
                marketingOptIn: Boolean(s.marketingOptIn),
                googleVerified: Boolean(s.googleVerified),
                createdAtLabel: 'Google Verified',
              };
            })
          );
          setAllEmployees(
            allEmpsSnap.docs.map((d) => {
              const e = d.data();
              return {
                uid: String(e.uid || d.id),
                email: String(e.email || ''),
                displayName: String(e.displayName || 'Team Member'),
                department: String(e.department || 'Fulfillment') as EmployeeDepartment,
                requestedRole: String(e.requestedRole || 'Boutique Associate'),
                accessTier: String(e.accessTier || 'associate_pass') as EmployeeAccessTier,
                status: String(e.status || 'pending') as EmployeeAccountRecord['status'],
                shiftNote: String(e.shiftNote || ''),
                ownerNote: String(e.ownerNote || ''),
                googleVerified: Boolean(e.googleVerified),
                createdAtLabel: 'Google Verified',
              };
            })
          );

          if (!ledgerSnap.empty) {
            setLedgerEntries(ledgerSnap.docs.map((d) => d.data() as LedgerEntry));
          }
          if (configSnap.exists()) {
            const c = configSnap.data();
            setBusinessConfig({
              id: 'main',
              legalBusinessName: String(
                c.legalBusinessName || DEFAULT_BUSINESS_CONFIG.legalBusinessName
              ),
              entityType:
                (c.entityType as BusinessConfig['entityType']) ||
                DEFAULT_BUSINESS_CONFIG.entityType,
              businessPhone: String(c.businessPhone || DEFAULT_BUSINESS_CONFIG.businessPhone),
              businessEmail: String(c.businessEmail || DEFAULT_BUSINESS_CONFIG.businessEmail),
              salesTaxRate:
                typeof c.salesTaxRate === 'number'
                  ? c.salesTaxRate
                  : DEFAULT_BUSINESS_CONFIG.salesTaxRate,
              incomeTaxReserveRate:
                typeof c.incomeTaxReserveRate === 'number'
                  ? c.incomeTaxReserveRate
                  : DEFAULT_BUSINESS_CONFIG.incomeTaxReserveRate,
              completedStepIds: Array.isArray(c.completedStepIds)
                ? (c.completedStepIds as string[])
                : DEFAULT_BUSINESS_CONFIG.completedStepIds,
              stepNotesSummary: String(
                c.stepNotesSummary ?? DEFAULT_BUSINESS_CONFIG.stepNotesSummary
              ),
              dailyTasks: Array.isArray(c.dailyTasks)
                ? (c.dailyTasks as string[])
                : DEFAULT_BUSINESS_CONFIG.dailyTasks,
              completedTaskIds: Array.isArray(c.completedTaskIds)
                ? (c.completedTaskIds as string[])
                : DEFAULT_BUSINESS_CONFIG.completedTaskIds,
            });
          }
          if (!commsSnap.empty) {
            setCommsLog(
              commsSnap.docs.map((d) => ({
                ...(d.data() as CommsLogItem),
                createdAtLabel: 'Saved',
              }))
            );
          }
          if (!emailsSnap.empty) {
            setStoreEmails(
              emailsSnap.docs.map((d) => ({
                ...(d.data() as StoreEmail),
                createdAtLabel: 'Saved',
              }))
            );
          }
          if (!autopilotSnap.empty) {
            setAutopilotLogs(
              autopilotSnap.docs.map((d) => ({
                ...(d.data() as AutopilotLog),
                createdAtLabel: 'Saved',
              }))
            );
          }
          if (!ownerNotifsSnap.empty) {
            setNotifications([
              ...ownerNotifsSnap.docs.map((d) => d.data() as StoreNotification),
              ...SEED_NOTIFICATIONS,
            ]);
          }
          if (!allShiftsSnap.empty) {
            setStaffShifts([
              ...allShiftsSnap.docs.map((d) => d.data() as StaffShiftRecord),
              ...SEED_STAFF_SHIFTS,
            ]);
          }
          if (!allPayrollSnap.empty) {
            setPayrollEntries([
              ...allPayrollSnap.docs.map((d) => d.data() as PayrollEntryRecord),
              ...SEED_PAYROLL_ENTRIES,
            ]);
          }
          if (!allCommentsSnap.empty) {
            setStoreComments([
              ...allCommentsSnap.docs.map((d) => d.data() as StoreCommentRecord),
              ...SEED_STORE_COMMENTS,
            ]);
          }

          try {
            const [ownerAppsSnap, ownerDocsSnap, ownerVmsSnap, adminDiarySnap] = await Promise.all([
              getDocs(query(collection(db, 'jobApplications'), limit(60))),
              getDocs(query(collection(db, 'storeDocuments'), limit(80))),
              getDocs(query(collection(db, 'voicemails'), limit(60))),
              getDocs(query(collection(db, 'wifeDiary'), limit(50))),
            ]);
            if (!ownerAppsSnap.empty) {
              setJobApplications([
                ...ownerAppsSnap.docs.map((d) => d.data() as JobApplicationRecord),
                ...SEED_JOB_APPLICATIONS,
              ]);
            }
            if (!ownerDocsSnap.empty) {
              setStoreDocuments([
                ...ownerDocsSnap.docs.map((d) => d.data() as StoreDocumentRecord),
                ...SEED_STORE_DOCUMENTS,
              ]);
            }
            if (!ownerVmsSnap.empty) {
              setVoicemails([
                ...ownerVmsSnap.docs.map((d) => d.data() as VoicemailRecord),
                ...SEED_VOICEMAILS,
              ]);
            }
            if (!adminDiarySnap.empty) {
              const allDiary = adminDiarySnap.docs.map((d) => d.data() as WifeDiaryEntryRecord);
              const ids = new Set(allDiary.map((w) => w.id));
              setWifeDiary([...allDiary, ...SEED_WIFE_DIARY.filter((s) => !ids.has(s.id))]);
            }
          } catch {
            // Keep seeded items available if collections are empty
          }
        } else {
          try {
            const [myAppsSnap, myVmsSnap] = await Promise.all([
              getDocs(
                query(
                  collection(db, 'jobApplications'),
                  where('applicantUid', '==', user.uid),
                  limit(25)
                )
              ),
              getDocs(
                query(collection(db, 'voicemails'), where('callerUid', '==', user.uid), limit(25))
              ),
            ]);
            if (!myAppsSnap.empty) {
              setJobApplications(myAppsSnap.docs.map((d) => d.data() as JobApplicationRecord));
            }
            if (!myVmsSnap.empty) {
              setVoicemails(myVmsSnap.docs.map((d) => d.data() as VoicemailRecord));
            }
            if (effectiveEmployee) {
              const staffDocsSnap = await getDocs(
                query(
                  collection(db, 'storeDocuments'),
                  where('sharedWithStaff', '==', true),
                  limit(40)
                )
              );
              if (!staffDocsSnap.empty) {
                setStoreDocuments([
                  ...staffDocsSnap.docs.map((d) => d.data() as StoreDocumentRecord),
                  ...SEED_STORE_DOCUMENTS.filter((d) => d.sharedWithStaff),
                ]);
              }
            }
          } catch {
            // Keep seeded fallback items available
          }
        }
      } catch (err) {
        console.error('Could not load user records:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsub;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = allProducts.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const savedMatch = !showSavedOnly || wishlistIds.includes(p.id);
      const searchMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && savedMatch && searchMatch;
    });
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    return list;
  }, [allProducts, selectedCategory, showSavedOnly, wishlistIds, searchQuery, sortBy]);

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const CUSTOMER_GATED_VIEWS: ViewRoute[] = [
    'catalog',
    'gifts',
    'rewards',
    'layaway',
    'community',
    'journal',
    'account',
  ];

  const OWNER_GATED_VIEWS: ViewRoute[] = ['owner-studio', 'legal', 'lawyers'];

  const navigate = (view: ViewRoute) => {
    setSectionFeedback('');
    setAuthError('');

    if (view === 'wife-portal' && !isOwnerAdmin) {
      setActiveView('wife-auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'lady-boss-portal' && !isOwnerAdmin) {
      setActiveView('lady-boss-auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (OWNER_GATED_VIEWS.includes(view) && !isOwnerAdmin) {
      setActiveView('owner-auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (view === 'employee-portal' && !isActiveEmployee && !isOwnerAdmin) {
      setActiveView('employee-auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      CUSTOMER_GATED_VIEWS.includes(view) &&
      !isSubscribedCustomer &&
      !isOwnerAdmin
    ) {
      setAuthGateNotice(
        'Please sign up and subscribe with your Google account to unlock the member storefront, catalog, layaway, rewards, and account.'
      );
      setActiveView('customer-auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAuthGateNotice('');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOwnerStudio = () => {
    setActiveView(isOwnerAdmin ? 'owner-studio' : 'owner-auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      flashToast('Signed in securely with Google.');
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleCustomerSignUp = async (
    planId: MembershipPlanId,
    marketingOptIn: boolean
  ) => {
    setAuthError('');
    setAuthBusy(true);
    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const cred = await signInWithPopup(auth, googleProvider);
        currentUser = cred.user;
      }
      if (!currentUser.email || !currentUser.emailVerified) {
        setAuthError('A verified Google account email is required to subscribe.');
        return;
      }

      const effectivePlanId: MembershipPlanId = isOwnerAdmin ? planId : 'classic';
      const requestedPaidTier = !isOwnerAdmin && planId !== 'classic';
      const displayName = (currentUser.displayName || 'Valued Member').slice(0, 80);
      const subRecord: CustomerSubscriptionRecord = {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName,
        planId: effectivePlanId,
        status: 'active',
        marketingOptIn,
        googleVerified: true,
        createdAtLabel: 'Google Verified',
      };
      await setDoc(doc(db, 'customerSubscriptions', currentUser.uid), {
        uid: subRecord.uid,
        displayName,
        email: subRecord.email,
        planId: effectivePlanId,
        status: 'active',
        marketingOptIn,
        googleVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCustomerSubscription(subRecord);
      setProfile((prev) => ({ ...prev, planId: effectivePlanId }));
      setAuthGateNotice('');
      flashToast(
        requestedPaidTier
          ? `Subscribed on Classic (Free). Your ${planId.toUpperCase()} upgrade awaits Owner billing approval.`
          : `Subscribed on the ${effectivePlanId.toUpperCase()} tier with Google.`
      );
      setActiveView('account');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setAuthError('Could not complete Google customer subscription. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleCustomerSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const subSnap = await getDoc(doc(db, 'customerSubscriptions', cred.user.uid));
      if (subSnap.exists() && subSnap.data().status === 'active') {
        setAuthGateNotice('');
        setActiveView('account');
        flashToast('Welcome back! Signed in with Google.');
      } else {
        setAuthGateNotice(
          'Your Google account is signed in. Please choose a subscription tier below to unlock the customer storefront.'
        );
        setActiveView('customer-auth');
      }
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateCustomerSubscription = async (
    planId: MembershipPlanId,
    status: CustomerSubscriptionStatus,
    marketingOptIn: boolean
  ) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified || !currentUser.email) return;
    const subRef = doc(db, 'customerSubscriptions', currentUser.uid);
    const existing = await getDoc(subRef);
    const displayName = (currentUser.displayName || 'Valued Member').slice(0, 80);
    const existingPlan = (existing.data()?.planId as MembershipPlanId) || 'classic';
    const existingStatus = (existing.data()?.status as CustomerSubscriptionStatus) || 'active';
    const allowedPlanId: MembershipPlanId =
      isOwnerAdmin || planId === 'classic' || planId === existingPlan
        ? planId
        : existingPlan;
    const allowedStatus: CustomerSubscriptionStatus =
      isOwnerAdmin || existingStatus !== 'cancelled' ? status : 'cancelled';
    const blockedUpgrade = !isOwnerAdmin && allowedPlanId !== planId;
    const blockedReactivate = !isOwnerAdmin && allowedStatus !== status;

    if (existing.exists()) {
      await updateDoc(subRef, {
        displayName,
        planId: allowedPlanId,
        status: allowedStatus,
        marketingOptIn,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(subRef, {
        uid: currentUser.uid,
        displayName,
        email: currentUser.email,
        planId: isOwnerAdmin ? planId : 'classic',
        status: 'active',
        marketingOptIn,
        googleVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    setCustomerSubscription((prev) => ({
      uid: currentUser.uid,
      email: currentUser.email!,
      displayName,
      planId: allowedPlanId,
      status: allowedStatus,
      marketingOptIn,
      googleVerified: true,
      createdAtLabel: prev?.createdAtLabel || 'Google Verified',
    }));
    setProfile((prev) => ({ ...prev, planId: allowedPlanId }));
    if (blockedReactivate) {
      flashToast('Cancelled subscriptions require Owner reactivation.');
    } else if (blockedUpgrade) {
      flashToast(`Preferences saved. Paid ${planId.toUpperCase()} upgrades are approved by the Owner.`);
    } else {
      flashToast(`Subscription updated (${allowedStatus}).`);
    }
  };

  const handleGoogleEmployeeSignUp = async (input: {
    department: EmployeeDepartment;
    requestedRole: string;
    shiftNote: string;
    accessTier: EmployeeAccessTier;
  }) => {
    setAuthError('');
    setAuthBusy(true);
    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const cred = await signInWithPopup(auth, googleProvider);
        currentUser = cred.user;
      }
      if (!currentUser.email || !currentUser.emailVerified) {
        setAuthError('A verified Google account email is required for employee access.');
        return;
      }

      const empRef = doc(db, 'employees', currentUser.uid);
      const existingSnap = await getDoc(empRef);
      if (existingSnap.exists()) {
        await updateDoc(empRef, {
          displayName: (currentUser.displayName || 'Team Member').slice(0, 80),
          shiftNote: input.shiftNote.slice(0, 200),
          updatedAt: serverTimestamp(),
        });
        flashToast('Updated your employee profile note.');
        return;
      }

      const newEmp: EmployeeAccountRecord = {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: (currentUser.displayName || 'Team Member').slice(0, 80),
        department: input.department,
        requestedRole: input.requestedRole.slice(0, 60),
        accessTier: input.accessTier,
        status: 'pending',
        shiftNote: input.shiftNote.slice(0, 200),
        ownerNote: '',
        googleVerified: true,
        createdAtLabel: 'Pending Review',
      };
      await setDoc(empRef, {
        uid: newEmp.uid,
        displayName: newEmp.displayName,
        email: newEmp.email,
        department: newEmp.department,
        requestedRole: newEmp.requestedRole,
        shiftNote: newEmp.shiftNote,
        accessTier: newEmp.accessTier,
        status: 'pending',
        ownerNote: '',
        googleVerified: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEmployeeRecord(newEmp);
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'staff',
        title: `New Employee Access Request · ${newEmp.displayName}`,
        message: `${newEmp.department} candidate waiting in Team & Subscribers for pass approval.`,
        targetTab: 'access',
      });
      flashToast('Employee access request submitted. Waiting for owner approval.');
    } catch {
      setAuthError('Could not submit employee access request. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleEmployeeSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const empSnap = await getDoc(doc(db, 'employees', cred.user.uid));
      if (empSnap.exists() && empSnap.data().status === 'active') {
        setActiveView('employee-portal');
        flashToast('Signed in to Employee Operations Portal.');
      } else {
        setActiveView('employee-auth');
      }
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleOwnerSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const emailLower = (cred.user.email || '').toLowerCase();
      if (cred.user.emailVerified && emailLower === 'godsgreatness2021@gmail.com') {
        setActiveView('owner-studio');
        flashToast('Welcome back, Owner. Private Vault unlocked.');
      } else {
        const [userSnap, adminSnap] = await Promise.all([
          getDoc(doc(db, 'users', cred.user.uid)),
          getDoc(doc(db, 'admins', cred.user.uid)),
        ]);
        if (
          (adminSnap.exists() && adminSnap.data().role === 'admin') ||
          (userSnap.exists() && userSnap.data().role === 'admin')
        ) {
          setActiveView('owner-studio');
          flashToast('Owner Studio unlocked.');
        } else {
          setAuthError('Access denied: This Google account does not have Owner privileges.');
        }
      }
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleWifeSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const emailLower = (cred.user.email || '').toLowerCase();
      if (cred.user.emailVerified && emailLower === 'godsgreatness2021@gmail.com') {
        setActiveView('wife-portal');
        flashToast('Welcome Home, Your Highness — Sherese’s Royal Sanctuary unlocked.');
        return;
      }
      const [userSnap, adminSnap] = await Promise.all([
        getDoc(doc(db, 'users', cred.user.uid)),
        getDoc(doc(db, 'admins', cred.user.uid)),
      ]);
      if (
        (adminSnap.exists() && adminSnap.data().role === 'admin') ||
        (userSnap.exists() && userSnap.data().role === 'admin')
      ) {
        setActiveView('wife-portal');
        flashToast('Welcome Home, Your Highness — Sherese Lynelle Sarrafian.');
      } else {
        flashToast('Signed in! Tap "Ring Your Wife’s Bell" to activate your Queen CEO pass.');
      }
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleBossSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const emailLower = (cred.user.email || '').toLowerCase();
      if (cred.user.emailVerified && emailLower === 'godsgreatness2021@gmail.com') {
        setActiveView('lady-boss-portal');
        flashToast('Welcome, Lady Boss — Master Capital & Floor-Up Empire Suite unlocked.');
        return;
      }
      const [userSnap, adminSnap] = await Promise.all([
        getDoc(doc(db, 'users', cred.user.uid)),
        getDoc(doc(db, 'admins', cred.user.uid)),
      ]);
      if (
        (adminSnap.exists() && adminSnap.data().role === 'admin') ||
        (userSnap.exists() && userSnap.data().role === 'admin')
      ) {
        setActiveView('lady-boss-portal');
        flashToast('Welcome back, Boss — Capital & Strategy Suite unlocked.');
      } else {
        setAuthError(
          'Access restricted: Only the Founder Lady Boss executive account can unlock the Master Portal.'
        );
      }
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGrantAdminAccess = async (
    targetUid: string,
    targetName: string,
    targetEmail: string
  ) => {
    if (!isOwnerAdmin || !targetUid.trim()) return;
    const cleanUid = targetUid.trim();
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      role: 'admin',
      createdAt: serverTimestamp(),
    });
    const targetUserRef = doc(db, 'users', cleanUid);
    const targetUserSnap = await getDoc(targetUserRef);
    if (targetUserSnap.exists()) {
      await updateDoc(targetUserRef, {
        role: 'admin',
        updatedAt: serverTimestamp(),
      });
    }
    await createStoreNotification({
      recipientRole: 'owner',
      recipientUid: 'owner',
      category: 'staff',
      title: `Queen Empress / CEO Key Activated · ${targetName}`,
      message: `${targetName} (${targetEmail}) now holds full 100% Executive Admin access.`,
      targetTab: 'access',
    });
    flashToast(`Full Executive / Queen CEO pass granted to ${targetName}.`);
  };

  const handleRequestWifeUnlock = async (uid: string, email: string, name: string) => {
    await createStoreNotification({
      recipientRole: 'owner',
      recipientUid: 'owner',
      category: 'staff',
      title: `Royal Queen Entrance Bell · ${name}`,
      message: `Sherese signed in (${email}, UID: ${uid}) requesting instant Owner activation of her First Lady CEO Admin key.`,
      targetTab: 'access',
    });
    flashToast('Entrance bell rung for your wife! She can unlock your CEO key in one click.');
  };

  const handleCreateWifeDiaryEntry = async (draft: {
    entryType: WifeDiaryEntryType;
    moodTag: string;
    title: string;
    body: string;
    mediaUrl: string;
    publishedToPublic: boolean;
  }) => {
    if (!firebaseUser) return;
    const entryId = makeSafeDocId('diary');
    const record: WifeDiaryEntryRecord = {
      id: entryId,
      authorId: firebaseUser.uid,
      authorName: 'Sherese Lynelle Sarrafian',
      entryType: draft.entryType,
      moodTag: draft.moodTag.slice(0, 60),
      title: draft.title.slice(0, 140),
      body: draft.body.slice(0, 3000),
      mediaUrl: draft.mediaUrl.slice(0, 500),
      publishedToPublic: draft.publishedToPublic,
      createdAtLabel: 'Just now',
    };
    if (isOwnerAdmin) {
      try {
        await setDoc(doc(db, 'wifeDiary', entryId), {
          id: record.id,
          authorId: firebaseUser.uid,
          authorName: record.authorName,
          entryType: record.entryType,
          moodTag: record.moodTag,
          title: record.title,
          body: record.body,
          mediaUrl: record.mediaUrl,
          publishedToPublic: record.publishedToPublic,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `wifeDiary/${entryId}`);
      }
    }
    setWifeDiary((prev) => [record, ...prev]);
    flashToast('Saved note to Sherese’s Parlor Diary.');
  };

  const handleDeleteWifeDiaryEntry = async (entryId: string) => {
    if (isOwnerAdmin && !entryId.startsWith('diary-seed-')) {
      try {
        await deleteDoc(doc(db, 'wifeDiary', entryId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `wifeDiary/${entryId}`);
      }
    }
    setWifeDiary((prev) => prev.filter((item) => item.id !== entryId));
    flashToast('Diary entry removed.');
  };

  const handleUpdateEmployeeProfile = async (displayName: string, shiftNote: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !employeeRecord) return;
    const cleanName = displayName.slice(0, 80);
    const cleanNote = shiftNote.slice(0, 200);
    await updateDoc(doc(db, 'employees', currentUser.uid), {
      displayName: cleanName,
      shiftNote: cleanNote,
      updatedAt: serverTimestamp(),
    });
    setEmployeeRecord((prev) =>
      prev ? { ...prev, displayName: cleanName, shiftNote: cleanNote } : prev
    );
    flashToast('Employee profile updated.');
  };

  const handleUpdateCustomerSubStatus = async (
    uid: string,
    status: CustomerSubscriptionStatus
  ) => {
    if (!isOwnerAdmin) return;
    await updateDoc(doc(db, 'customerSubscriptions', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
    setAllCustomerSubscriptions((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, status } : c))
    );
    flashToast(`Customer subscription set to ${status}.`);
  };

  const handleUpdateCustomerSubPlan = async (
    uid: string,
    planId: MembershipPlanId
  ) => {
    if (!isOwnerAdmin) return;
    await updateDoc(doc(db, 'customerSubscriptions', uid), {
      planId,
      updatedAt: serverTimestamp(),
    });
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      await updateDoc(userRef, {
        planId,
        updatedAt: serverTimestamp(),
      });
    }
    setAllCustomerSubscriptions((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, planId } : c))
    );
    flashToast(`Customer tier updated to ${planId.toUpperCase()}.`);
  };

  const handleDeleteCustomerSub = async (uid: string) => {
    if (!isOwnerAdmin) return;
    await deleteDoc(doc(db, 'customerSubscriptions', uid));
    setAllCustomerSubscriptions((prev) => prev.filter((c) => c.uid !== uid));
    flashToast('Customer subscription removed.');
  };

  const handleUpdateEmployeeAccess = async (
    uid: string,
    patch: Partial<Pick<EmployeeAccountRecord, 'status' | 'accessTier' | 'ownerNote'>>
  ) => {
    if (!isOwnerAdmin) return;
    await updateDoc(doc(db, 'employees', uid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    setAllEmployees((prev) => prev.map((e) => (e.uid === uid ? { ...e, ...patch } : e)));
    flashToast('Employee access pass updated.');
  };

  const handleDeleteEmployee = async (uid: string) => {
    if (!isOwnerAdmin) return;
    await deleteDoc(doc(db, 'employees', uid));
    setAllEmployees((prev) => prev.filter((e) => e.uid !== uid));
    flashToast('Employee record removed.');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveView('home');
    flashToast('Signed out.');
  };

  // ---- Owner CMS & Media Upload Handlers ----
  const handleSaveSiteContent = async (next: SiteContent) => {
    const payload: SiteContent = { ...next, id: 'main' };
    if (isAdmin) {
      try {
        await setDoc(doc(db, 'siteContent', 'main'), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteContent/main');
      }
    }
    setSiteContent(payload);
    flashToast('Website content updated.');
  };

  const handleSaveGreetingPatch = async (patch: Partial<SiteContent>) => {
    await handleSaveSiteContent({ ...siteContent, ...patch });
  };

  const handleUploadGreetingVideo = async (
    file: Blob,
    mimeType: string
  ): Promise<string | null> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Please sign in with the Owner Google account to upload videos.');
    }
    const idToken = await currentUser.getIdToken();
    const resp = await fetch('/api/media/greeting-video', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': mimeType,
      },
      body: file,
    });
    const data = (await resp.json()) as { url?: string; error?: string };
    if (!resp.ok || !data.url) {
      throw new Error(data.error || 'Video upload failed.');
    }
    return data.url;
  };

  // ---- Store Product & Wholesale Sourcing Handlers ----
  const handleAddStoreProduct = async (input: {
    title: string;
    subtitle: string;
    category: Exclude<ProductCategory, 'All'>;
    basePrice: number;
    wholesaleCost: number;
    supplierName: string;
    sku: string;
    editionNote: string;
    image: string;
    imageAlt: string;
    description: string;
    careNote: string;
    dimensions: string;
    stock: number;
  }) => {
    const productId = makeSafeDocId('prod');
    const safeSku = (input.sku || `SSW-${Date.now().toString().slice(-4)}`).slice(0, 48);
    const docData = {
      id: productId,
      title: input.title.slice(0, 120),
      subtitle: (input.subtitle || input.title).slice(0, 180),
      category: input.category,
      basePrice: Math.max(1, Number(input.basePrice) || 50),
      wholesaleCost: Math.max(0, Number(input.wholesaleCost) || 0),
      supplierName: (input.supplierName || 'S.S. Whitmins House').slice(0, 100),
      sku: safeSku.length >= 2 ? safeSku : `SKU-${safeSku}`,
      editionNote: (input.editionNote || 'Boutique Edition').slice(0, 48),
      image: input.image || HERO_IMAGE,
      imageAlt: (input.imageAlt || input.title).slice(0, 220),
      description: (
        input.description && input.description.length >= 10
          ? input.description
          : `${input.title} crafted for The Lynelle Collection.`
      ).slice(0, 1200),
      careNote: (input.careNote || 'Handle with care.').slice(0, 300),
      dimensions: (input.dimensions || 'Standard Edition').slice(0, 120),
      stock: Math.max(0, Math.round(Number(input.stock) || 10)),
      active: true,
    };
    if ((isOwnerAdmin || isActiveEmployee) && firebaseUser) {
      try {
        await setDoc(doc(db, 'storeProducts', productId), {
          ...docData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeProducts/${productId}`);
      }
    }
    setCustomProducts((prev) => [mapRemoteStoreProduct(docData), ...prev]);
    flashToast(`Added "${docData.title}" to your store catalog.`);
  };

  const handleRestockProduct = async (productId: string, addUnits: number) => {
    const units = Math.max(1, Math.min(5000, Math.round(addUnits)));
    const existingCustom = customProducts.find((p) => p.id === productId);
    if (existingCustom) {
      const currentStock = existingCustom.variants.reduce((sum, v) => sum + v.stock, 0);
      const nextStock = Math.min(100000, currentStock + units);
      if ((isOwnerAdmin || isActiveEmployee) && firebaseUser) {
        try {
          await updateDoc(doc(db, 'storeProducts', existingCustom.id), {
            stock: nextStock,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `storeProducts/${existingCustom.id}`);
        }
      }
      setCustomProducts((prev) =>
        prev.map((p) =>
          p.id === existingCustom.id
            ? {
                ...p,
                variants: p.variants.map((v, idx) =>
                  idx === 0 ? { ...v, stock: Math.min(100000, v.stock + units) } : v
                ),
              }
            : p
        )
      );
      flashToast(`Restocked "${existingCustom.title}" (+${units} units).`);
      return;
    }

    const seedMatch = SEED_PRODUCTS.find((p) => p.id === productId);
    if (seedMatch) {
      const currentStock = seedMatch.variants.reduce((sum, v) => sum + v.stock, 0);
      await handleAddStoreProduct({
        title: seedMatch.title,
        subtitle: seedMatch.subtitle,
        category: seedMatch.category,
        basePrice: seedMatch.basePrice,
        wholesaleCost: seedMatch.wholesaleCost ?? Math.round(seedMatch.basePrice * 0.42),
        supplierName: seedMatch.supplierName || 'S.S. Whitmins Heritage Workshop',
        sku: seedMatch.sku || seedMatch.id.toUpperCase(),
        editionNote: seedMatch.editionNote || 'Signature Edition',
        image: seedMatch.image,
        imageAlt: seedMatch.imageAlt,
        description: seedMatch.description,
        careNote: seedMatch.careNote,
        dimensions: seedMatch.dimensions,
        stock: currentStock + units,
      });
    }
  };

  const handleDeleteStoreProduct = async (productId: string) => {
    if (isAdmin) {
      try {
        await deleteDoc(doc(db, 'storeProducts', productId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeProducts/${productId}`);
      }
    }
    setCustomProducts((prev) => prev.filter((p) => p.id !== productId));
    flashToast('Product removed from catalog.');
  };

  const handleImportWholesaleItem = async (
    item: WholesaleCatalogItem,
    retailPrice: number,
    initialStock: number
  ) => {
    await handleAddStoreProduct({
      title: item.title,
      subtitle: item.subtitle,
      category: item.category,
      basePrice: retailPrice,
      wholesaleCost: item.wholesaleCost,
      supplierName: item.supplierName,
      sku: item.sku,
      editionNote: 'Curated Trade Edition',
      image: item.image,
      imageAlt: item.imageAlt,
      description: item.description,
      careNote: item.careNote,
      dimensions: item.dimensions,
      stock: initialStock,
    });
  };

  const handleAddLedgerEntry = async (entry: Omit<LedgerEntry, 'id' | 'ownerId'>) => {
    const entryId = makeSafeDocId('led');
    const newEntry: LedgerEntry = {
      ...entry,
      id: entryId,
      ownerId: firebaseUser?.uid ?? 'owner-preview',
    };
    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'ledgerEntries', entryId), {
          ...newEntry,
          ownerId: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `ledgerEntries/${entryId}`);
      }
    }
    setLedgerEntries((prev) => [newEntry, ...prev]);
  };

  const handlePlaceWholesalePo = async (
    item: WholesaleCatalogItem,
    quantity: number,
    retailPrice: number
  ) => {
    const alreadyImported = allProducts.some(
      (p) => p.sku?.toUpperCase() === item.sku.toUpperCase()
    );
    if (!alreadyImported) {
      await handleImportWholesaleItem(item, retailPrice, quantity);
    }
    const poTotal = Math.round(quantity * item.wholesaleCost * 100) / 100;
    const poId = makeSafeDocId('po');
    const requesterName = (
      employeeRecord?.displayName ||
      profile.displayName ||
      'Operations Staff'
    ).slice(0, 80);

    const newPo: WholesaleOrderRecord = {
      id: poId,
      requestedByUid: firebaseUser?.uid ?? 'staff-preview',
      requestedByName: requesterName,
      supplierName: item.supplierName.slice(0, 100),
      sku: item.sku.slice(0, 48),
      productTitle: item.title.slice(0, 120),
      category: item.category,
      quantity,
      wholesaleUnitCost: item.wholesaleCost,
      retailPrice,
      totalWholesaleCost: poTotal,
      status: 'ordered',
      createdAtLabel: 'Just now',
    };

    if ((isOwnerAdmin || isActiveEmployee) && firebaseUser) {
      try {
        await setDoc(doc(db, 'wholesaleOrders', poId), {
          id: newPo.id,
          requestedByUid: firebaseUser.uid,
          requestedByName: newPo.requestedByName,
          supplierName: newPo.supplierName,
          sku: newPo.sku,
          productTitle: newPo.productTitle,
          category: newPo.category,
          quantity: newPo.quantity,
          wholesaleUnitCost: newPo.wholesaleUnitCost,
          retailPrice: newPo.retailPrice,
          totalWholesaleCost: newPo.totalWholesaleCost,
          status: 'ordered',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `wholesaleOrders/${poId}`);
      }
    }
    setWholesaleOrders((prev) => [newPo, ...prev]);

    if (isOwnerAdmin) {
      const todayLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
      await handleAddLedgerEntry({
        entryType: 'wholesale_po',
        category: 'Inventory (COGS)',
        description: `Wholesale PO: ${quantity}× ${item.title} (${item.sku})`,
        amount: poTotal,
        taxAmount: 0,
        counterparty: item.supplierName,
        referenceCode: `PO-${Date.now().toString().slice(-5)}`,
        dateLabel: todayLabel,
        status: 'ordered',
      });
    }
    flashToast(`Wholesale PO created for ${quantity}× ${item.title}.`);
  };

  const handleUpdateWholesaleOrderStatus = async (
    poId: string,
    status: WholesaleOrderRecord['status']
  ) => {
    const target = wholesaleOrders.find((po) => po.id === poId);
    if ((isOwnerAdmin || isActiveEmployee) && firebaseUser && !poId.startsWith('po-seed-')) {
      try {
        await updateDoc(doc(db, 'wholesaleOrders', poId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `wholesaleOrders/${poId}`);
      }
    }
    setWholesaleOrders((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, status } : po))
    );

    if (target && target.status !== 'received' && status === 'received') {
      const match = allProducts.find(
        (p) =>
          (p.sku && p.sku.toUpperCase() === target.sku.toUpperCase()) ||
          p.title.toLowerCase() === target.productTitle.toLowerCase()
      );
      if (match) {
        await handleRestockProduct(match.id, target.quantity);
      } else {
        await handleAddStoreProduct({
          title: target.productTitle,
          subtitle: `${target.supplierName} Trade Edition`,
          category: target.category,
          basePrice: target.retailPrice,
          wholesaleCost: target.wholesaleUnitCost,
          supplierName: target.supplierName,
          sku: target.sku,
          editionNote: 'Restocked Shipment',
          image: HERO_IMAGE,
          imageAlt: target.productTitle,
          description: `${target.productTitle} replenished from ${target.supplierName}.`,
          careNote: 'Handle with care.',
          dimensions: 'Boutique Edition',
          stock: target.quantity,
        });
      }
      flashToast(`PO received and added +${target.quantity} units of ${target.productTitle} to stock.`);
    } else {
      flashToast(`Wholesale order ${poId} marked ${status.replace('_', ' ')}.`);
    }
  };

  const handleToggleLedgerStatus = async (entry: LedgerEntry) => {
    const nextStatus: LedgerEntry['status'] =
      entry.entryType === 'wholesale_po'
        ? entry.status === 'received'
          ? 'ordered'
          : 'received'
        : entry.status === 'reconciled'
        ? 'recorded'
        : 'reconciled';
    if (isAdmin && !entry.id.startsWith('led-seed-')) {
      try {
        await updateDoc(doc(db, 'ledgerEntries', entry.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `ledgerEntries/${entry.id}`);
      }
    }
    setLedgerEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? { ...e, status: nextStatus } : e))
    );
  };

  const handleSaveBusinessConfig = async (next: BusinessConfig) => {
    const payload: BusinessConfig = { ...next, id: 'main' };
    if (isAdmin) {
      try {
        await setDoc(doc(db, 'businessConfig', 'main'), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'businessConfig/main');
      }
    }
    setBusinessConfig(payload);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderRecord['status']) => {
    if (isOwnerAdmin || isActiveEmployee) {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    flashToast(`Order ${orderId} marked ${status}.`);
  };

  // ---- Phone & Messaging OS Handlers ----
  const handleLogComm = async (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => {
    const logId = makeSafeDocId('comm');
    const record: CommsLogItem = {
      ...item,
      id: logId,
      ownerId: firebaseUser?.uid ?? 'owner-preview',
      createdAtLabel: 'Just now',
    };
    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'commsLog', logId), {
          id: record.id,
          ownerId: firebaseUser.uid,
          channel: record.channel,
          direction: record.direction,
          contactName: record.contactName,
          contactHandle: record.contactHandle,
          roleTag: record.roleTag,
          subject: record.subject,
          body: record.body,
          durationSec: record.durationSec,
          status: record.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `commsLog/${logId}`);
      }
    }
    setCommsLog((prev) => [record, ...prev]);
  };

  const handleToggleCommStatus = async (item: CommsLogItem) => {
    const nextStatus: CommsLogItem['status'] =
      item.status === 'resolved' ? 'follow_up' : 'resolved';
    if (isAdmin && !item.id.startsWith('comm-seed-')) {
      try {
        await updateDoc(doc(db, 'commsLog', item.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `commsLog/${item.id}`);
      }
    }
    setCommsLog((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c))
    );
  };

  // ---- Built-In Store Email Account Handlers ----
  const handleCreateStoreEmail = async (emailInput: Omit<StoreEmail, 'id'>) => {
    const emailId = makeSafeDocId('mail');
    const record: StoreEmail = {
      ...emailInput,
      id: emailId,
      createdAtLabel: emailInput.createdAtLabel || 'Just now',
    };
    if (isAdmin) {
      try {
        await setDoc(doc(db, 'storeEmails', emailId), {
          id: record.id,
          folder: record.folder,
          category: record.category,
          fromName: record.fromName.slice(0, 120),
          fromEmail: record.fromEmail.slice(0, 120),
          toEmail: record.toEmail.slice(0, 120),
          subject: record.subject.slice(0, 160),
          body: record.body.slice(0, 3000),
          read: record.read,
          aiDrafted: record.aiDrafted,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeEmails/${emailId}`);
      }
    }
    setStoreEmails((prev) => [record, ...prev]);
  };

  const handleSubmitCustomerEmail = async (input: {
    category: StoreEmailCategory;
    fromName: string;
    fromEmail: string;
    subject: string;
    body: string;
  }) => {
    const emailId = makeSafeDocId('mail');
    const record: StoreEmail = {
      id: emailId,
      folder: 'inbox',
      category: input.category,
      fromName: input.fromName.slice(0, 120),
      fromEmail: input.fromEmail.slice(0, 120),
      toEmail: siteContent.storeEmailAddress.slice(0, 120),
      subject: input.subject.slice(0, 160),
      body: input.body.slice(0, 3000),
      read: false,
      aiDrafted: false,
      createdAtLabel: 'Just now',
    };
    try {
      await setDoc(doc(db, 'storeEmails', emailId), {
        id: record.id,
        folder: 'inbox',
        category: record.category,
        fromName: record.fromName,
        fromEmail: record.fromEmail,
        toEmail: record.toEmail,
        subject: record.subject,
        body: record.body,
        read: false,
        aiDrafted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Keep local inbox record available in preview
    }
    setStoreEmails((prev) => [record, ...prev]);
  };

  const handleUpdateStoreEmail = async (
    emailId: string,
    patch: Partial<Pick<StoreEmail, 'folder' | 'read'>>
  ) => {
    if (isAdmin && !emailId.startsWith('mail-seed-')) {
      try {
        await updateDoc(doc(db, 'storeEmails', emailId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeEmails/${emailId}`);
      }
    }
    setStoreEmails((prev) =>
      prev.map((m) => (m.id === emailId ? { ...m, ...patch } : m))
    );
  };

  const handleDeleteStoreEmail = async (emailId: string) => {
    if (isAdmin && !emailId.startsWith('mail-seed-')) {
      try {
        await deleteDoc(doc(db, 'storeEmails', emailId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeEmails/${emailId}`);
      }
    }
    setStoreEmails((prev) => prev.filter((m) => m.id !== emailId));
  };

  // ---- Self-Managing AI Store Autopilot Apply Handler ----
  const handleApplyAutopilotPlan = async (
    directive: string,
    plan: AutopilotPlan,
    applied: boolean
  ) => {
    let actionsCount = 0;

    if (applied && plan.siteContentPatch && Object.keys(plan.siteContentPatch).length > 0) {
      const nextSite: SiteContent = {
        ...siteContent,
        heroHeadline: plan.siteContentPatch.heroHeadline || siteContent.heroHeadline,
        heroSubtitle: plan.siteContentPatch.heroSubtitle || siteContent.heroSubtitle,
        featuredHeading: plan.siteContentPatch.featuredHeading || siteContent.featuredHeading,
        featuredSubtitle: plan.siteContentPatch.featuredSubtitle || siteContent.featuredSubtitle,
        greetingMessage: plan.siteContentPatch.greetingMessage || siteContent.greetingMessage,
        footerSubtitle: plan.siteContentPatch.footerSubtitle || siteContent.footerSubtitle,
      };
      await handleSaveSiteContent(nextSite);
      actionsCount += 1;
    }

    if (applied && Array.isArray(plan.newProducts)) {
      for (const np of plan.newProducts.slice(0, 2)) {
        await handleAddStoreProduct({
          title: np.title,
          subtitle: np.subtitle,
          category: np.category,
          basePrice: Math.max(10, Number(np.basePrice) || 95),
          wholesaleCost: Math.max(0, Number(np.wholesaleCost) || 34),
          supplierName: np.supplierName || 'S.S. Whitmins Autopilot Curated',
          sku: np.sku || `AUTO-${Date.now().toString().slice(-4)}`,
          editionNote: np.editionNote || 'Autopilot Drop',
          image: HERO_IMAGE,
          imageAlt: np.title,
          description: np.description,
          careNote: np.careNote || 'Curated by The Lynelle Collection.',
          dimensions: np.dimensions || 'House Edition',
          stock: Math.max(1, Math.round(Number(np.stock) || 12)),
        });
        actionsCount += 1;
      }
    }

    if (applied && plan.newBlogPost?.title && plan.newBlogPost?.body) {
      await handlePublishPost({
        title: plan.newBlogPost.title,
        category: plan.newBlogPost.category || 'House Notes',
        excerpt: plan.newBlogPost.excerpt || plan.newBlogPost.body.slice(0, 120),
        body: plan.newBlogPost.body,
      });
      actionsCount += 1;
    }

    if (applied && plan.newKnowledgeNote?.title && plan.newKnowledgeNote?.content) {
      await handleAddKnowledgeNote({
        topic: plan.newKnowledgeNote.topic || 'House Craft',
        title: plan.newKnowledgeNote.title,
        content: plan.newKnowledgeNote.content,
        audience: plan.newKnowledgeNote.audience || 'both',
      });
      actionsCount += 1;
    }

    if (applied && Array.isArray(plan.emailDrafts)) {
      for (const draftMail of plan.emailDrafts.slice(0, 2)) {
        await handleCreateStoreEmail({
          folder: 'draft',
          category: draftMail.category || 'newsletter',
          fromName: 'The Lynelle Collection · S.S. Whitmins',
          fromEmail: siteContent.storeEmailAddress,
          toEmail: draftMail.toEmail || 'vip-members@sswhitmins.com',
          subject: draftMail.subject,
          body: draftMail.body,
          read: true,
          aiDrafted: true,
          createdAtLabel: 'Just now',
        });
        actionsCount += 1;
      }
    }

    const logId = makeSafeDocId('auto');
    const logRecord: AutopilotLog = {
      id: logId,
      ownerId: firebaseUser?.uid ?? 'owner-preview',
      directive: directive.slice(0, 400),
      summary: plan.summary.slice(0, 500),
      actionsCount: Math.max(actionsCount, plan.actionsTaken?.length || 1),
      applied,
      createdAtLabel: 'Just now',
    };

    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'autopilotLogs', logId), {
          id: logRecord.id,
          ownerId: firebaseUser.uid,
          directive: logRecord.directive,
          summary: logRecord.summary,
          actionsCount: logRecord.actionsCount,
          applied: logRecord.applied,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `autopilotLogs/${logId}`);
      }
    }
    setAutopilotLogs((prev) => [logRecord, ...prev]);
    flashToast('AI Store Autopilot published your store updates.');
  };

  // ---- Customer Connected Apps Handlers ----
  const handleSaveLinkedApp = async (input: {
    provider: SocialAppProvider;
    handleOrUrl: string;
    membershipNote: string;
    oauthVerified: boolean;
  }) => {
    const record: LinkedAppRecord = {
      id: input.provider,
      ownerId: firebaseUser?.uid ?? 'guest',
      ...input,
    };
    if (firebaseUser?.emailVerified) {
      try {
        const ref = doc(db, 'users', firebaseUser.uid, 'linkedApps', input.provider);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            handleOrUrl: record.handleOrUrl,
            membershipNote: record.membershipNote,
            oauthVerified: record.oauthVerified,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: record.id,
            ownerId: firebaseUser.uid,
            provider: record.provider,
            handleOrUrl: record.handleOrUrl,
            membershipNote: record.membershipNote,
            oauthVerified: record.oauthVerified,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `users/${firebaseUser.uid}/linkedApps/${input.provider}`
        );
      }
    }
    setLinkedApps((prev) => [record, ...prev.filter((a) => a.provider !== input.provider)]);
  };

  const handleRemoveLinkedApp = async (provider: SocialAppProvider) => {
    if (firebaseUser?.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'linkedApps', provider));
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${firebaseUser.uid}/linkedApps/${provider}`
        );
      }
    }
    setLinkedApps((prev) => prev.filter((a) => a.provider !== provider));
  };

  // ---- Customer PCI-Safe Vaulted Payment Methods & Stripe Checkout Handlers ----
  const handleSavePaymentMethod = async (input: {
    provider: PaymentProvider;
    vaultToken: string;
    brand: PaymentBrand;
    last4: string;
    expMonth: number;
    expYear: number;
    cardholderName: string;
    billingZip: string;
    verified: boolean;
  }): Promise<PaymentMethodRecord> => {
    const methodId = makeSafeDocId('pm');
    const isFirst = paymentMethods.length === 0;
    const record: PaymentMethodRecord = {
      id: methodId,
      ownerId: firebaseUser?.uid ?? 'guest',
      provider: input.provider,
      vaultToken: input.vaultToken.replace(/[^a-zA-Z0-9_-]/g, ''),
      brand: input.brand,
      last4: input.last4.replace(/\D/g, '').slice(-4).padStart(4, '0'),
      expMonth: input.expMonth,
      expYear: input.expYear,
      cardholderName: input.cardholderName.slice(0, 80),
      billingZip: input.billingZip.slice(0, 12),
      isDefault: isFirst,
      verified: input.verified,
    };

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'paymentMethods', methodId), {
          ...record,
          ownerId: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `users/${firebaseUser.uid}/paymentMethods/${methodId}`
        );
      }
    }
    setPaymentMethods((prev) => [record, ...prev]);
    return record;
  };

  const handleSetDefaultPaymentMethod = async (methodId: string) => {
    if (firebaseUser?.emailVerified) {
      try {
        await Promise.all(
          paymentMethods.map((m) =>
            updateDoc(doc(db, 'users', firebaseUser.uid, 'paymentMethods', m.id), {
              isDefault: m.id === methodId,
              updatedAt: serverTimestamp(),
            })
          )
        );
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${firebaseUser.uid}/paymentMethods/${methodId}`
        );
      }
    }
    setPaymentMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === methodId })));
    flashToast('Default online payment method updated.');
  };

  const handleDeletePaymentMethod = async (methodId: string) => {
    if (firebaseUser?.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'paymentMethods', methodId));
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${firebaseUser.uid}/paymentMethods/${methodId}`
        );
      }
    }
    setPaymentMethods((prev) => {
      const remaining = prev.filter((m) => m.id !== methodId);
      if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    flashToast('Payment method removed from your vault.');
  };

  const handleStartStripeSetup = async (): Promise<string | null> => {
    const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    const resp = await fetch('/api/payments/create-setup-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({}),
    });
    const data = (await resp.json()) as { url?: string; error?: string };
    if (!resp.ok || !data.url) {
      throw new Error(data.error || 'Could not start Stripe Hosted Vault session.');
    }
    return data.url;
  };

  const handleStartStripeCheckout = async (input: {
    customerName: string;
    customerEmail: string;
    giftWrap: boolean;
    shippingSummary: string;
  }): Promise<string> => {
    const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    const resp = await fetch('/api/payments/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({
        items: cart.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          title: i.title,
          variantName: i.variantName,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
        })),
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        planId: profile.planId,
        voucherDiscount: appliedVoucher?.discountAmount ?? 0,
        giftWrap: input.giftWrap,
        shippingSummary: input.shippingSummary,
      }),
    });
    const data = (await resp.json()) as { url?: string; error?: string };
    if (!resp.ok || !data.url) {
      throw new Error(data.error || 'Could not start Stripe Hosted Checkout.');
    }
    return data.url;
  };

  // ---- Shopping Bag, Layaway, Rewards & Community Handlers ----
  const handleAddToBag = (product: Product, variantId: string) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const unitPrice = product.basePrice + variant.priceDelta;
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === variant.id
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          variantName: variant.name,
          unitPrice,
          quantity: 1,
          image: product.image,
        },
      ];
    });
    flashToast(`Added ${product.title} to your bag.`);
  };

  const handleUpdateQty = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleAddGiftCardToBag = (
    amount: number,
    recipientName: string,
    message: string
  ) => {
    const cleanRecipient = recipientName.slice(0, 40);
    setCart((prev) => [
      ...prev,
      {
        productId: `egift-${amount}-${Date.now()}`,
        variantId: `to-${cleanRecipient.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}`,
        title: `Lynelle Digital E-Gift Card (${cleanRecipient})`,
        variantName: message ? `Note: ${message.slice(0, 36)}` : 'Instant Digital Certificate',
        unitPrice: amount,
        quantity: 1,
        image: HERO_IMAGE,
      },
    ]);
    flashToast(`Added $${amount} Digital E-Gift Card to your bag.`);
  };

  const handleCheckout = async (
    customerName: string,
    _email: string,
    giftOptions: GiftCheckoutOptions,
    paymentLabel: string,
    shippingAddress: ShippingAddress
  ): Promise<OrderRecord> => {
    const totals = calculateCartTotals(
      cart,
      appliedVoucher?.discountAmount ?? 0,
      profile.planId
    );
    const complimentaryWrap = profile.planId === 'collector' || profile.planId === 'patron';
    const giftWrapFee = giftOptions.giftWrap && !complimentaryWrap ? 12 : 0;
    const finalTotal = Math.round((totals.total + giftWrapFee) * 100) / 100;
    const orderId = makeSafeDocId('ord');
    const giftNotes = [
      giftOptions.giftWrap ? 'Signature Navy & Gold Gift Wrap' : '',
      giftOptions.giftMessage ? `Card: "${giftOptions.giftMessage}"` : '',
      giftOptions.monogramNote ? `Note: ${giftOptions.monogramNote}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    const baseSummary = cart
      .map((i) => `${i.quantity}× ${i.title} (${i.variantName})`)
      .join(', ');
    const shipStr = `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zip}`;
    const fullMeta = [`Paid via ${paymentLabel}`, `Ship to: ${shipStr}`, giftNotes]
      .filter(Boolean)
      .join(' · ');
    const summary = `${baseSummary} — [${fullMeta}]`.slice(0, 390);

    const record: OrderRecord = {
      id: orderId,
      ownerId: firebaseUser?.uid ?? 'guest',
      customerName,
      itemCount: cart.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: finalTotal,
      pointsEarned: totals.pointsEarned,
      status: 'confirmed',
      summary,
      createdAtLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'orders', orderId), {
          id: record.id,
          ownerId: firebaseUser.uid,
          customerName: record.customerName,
          itemCount: record.itemCount,
          subtotal: record.subtotal,
          discount: record.discount,
          total: record.total,
          pointsEarned: record.pointsEarned,
          status: record.status,
          summary: record.summary,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      }
    } else {
      setProfile((prev) => ({ ...prev, points: prev.points + totals.pointsEarned }));
    }

    setOrders((prev) => [record, ...prev]);
    setCart([]);
    setAppliedVoucher(null);
    if (notificationPrefs.notifyOnOrders) {
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'order',
        title: `New Storefront Order · $${finalTotal.toFixed(2)}`,
        message: `${customerName} ordered ${record.itemCount} item(s): ${baseSummary.slice(0, 120)}`,
        targetTab: 'books',
      });
    }
    return record;
  };

  const handleStartLayaway = async (
    product: Product,
    variantId: string,
    installmentCount: number
  ) => {
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const totalAmount = product.basePrice + variant.priceDelta;
    const sched = calculateLayawaySchedule(totalAmount, installmentCount, 0.25);
    const planId = makeSafeDocId('lay');
    const due = new Date();
    due.setDate(due.getDate() + 14);
    const nextDueDate = due.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const newPlan: LayawayPlan = {
      id: planId,
      ownerId: firebaseUser?.uid ?? 'guest',
      productId: product.id,
      productTitle: product.title,
      variantName: variant.name,
      totalAmount,
      depositPaid: sched.deposit,
      amountPaid: sched.deposit,
      remainingBalance: sched.remainingAfterDeposit,
      installmentCount,
      installmentsPaid: 0,
      nextDueDate,
      status: 'active',
    };

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'layaway', planId), {
          ...newPlan,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'layaway');
      }
    }

    setLayawayPlans((prev) => [newPlan, ...prev]);
    setActiveView('layaway');
    setSectionFeedback(
      `Reserved ${product.title} with a $${sched.deposit.toFixed(2)} deposit. First installment due ${nextDueDate}.`
    );
  };

  const handlePayInstallment = async (planId: string) => {
    const existing = layawayPlans.find((p) => p.id === planId);
    if (!existing || existing.status !== 'active') return;
    const stepPayment = Math.min(
      existing.remainingBalance,
      Math.round(((existing.totalAmount - existing.depositPaid) / existing.installmentCount) * 100) /
        100
    );
    const updated = applyLayawayPayment(existing, stepPayment);

    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'layaway', planId), {
          amountPaid: updated.amountPaid,
          remainingBalance: updated.remainingBalance,
          installmentsPaid: updated.installmentsPaid,
          nextDueDate: updated.nextDueDate,
          status: updated.status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `layaway/${planId}`);
      }
    }

    setLayawayPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
    setSectionFeedback(
      updated.status === 'completed'
        ? `${updated.productTitle} is now paid in full!`
        : `Installment recorded. Remaining balance: $${updated.remainingBalance.toFixed(2)}.`
    );
  };

  const handleSelectPlan = async (planId: MembershipPlanId) => {
    if (!isOwnerAdmin && planId !== 'classic' && planId !== profile.planId) {
      setSectionFeedback(
        `Paid ${planId.toUpperCase()} upgrades require Owner billing approval in Team & Subscribers.`
      );
      return;
    }
    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          planId,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
    setProfile((prev) => ({ ...prev, planId }));
    setSectionFeedback(`Membership plan updated to ${planId}.`);
  };

  const handleTogglePref = async (
    key: 'optInDeals' | 'optInEarlyAccess' | 'optInWorkshops'
  ) => {
    const nextValue = !profile[key];
    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          [key]: nextValue,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
    setProfile((prev) => ({ ...prev, [key]: nextValue }));
    setSectionFeedback('Rewards card communication preferences updated.');
  };

  const handleRedeemVoucher = async (voucher: RewardVoucher): Promise<boolean> => {
    if (profile.points < voucher.pointCost) return false;
    const nextPoints = profile.points - voucher.pointCost;
    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          points: nextPoints,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
    setProfile((prev) => ({ ...prev, points: nextPoints }));
    setAppliedVoucher(voucher);
    setSectionFeedback(`${voucher.label} applied to your shopping bag.`);
    return true;
  };

  const handleRsvpEvent = async (event: CommunityEvent) => {
    const rsvpId = makeSafeDocId('rsvp');
    const newRsvp: EventRsvp = {
      id: rsvpId,
      ownerId: firebaseUser?.uid ?? 'guest',
      eventId: event.id,
      eventTitle: event.title,
      seats: 1,
    };
    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'eventRsvps', rsvpId), {
          ...newRsvp,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'eventRsvps');
      }
    }
    setRsvps((prev) => [newRsvp, ...prev]);
    setSectionFeedback(`Seat reserved for ${event.title}.`);
  };

  const handleEnterGiveaway = async () => {
    const entryId = makeSafeDocId('giv');
    const tickets = profile.planId === 'patron' ? 5 : profile.planId === 'collector' ? 3 : 1;
    const entry: GiveawayEntry = {
      id: entryId,
      ownerId: firebaseUser?.uid ?? 'guest',
      giveawayId: ACTIVE_GIVEAWAY.id,
      displayName: profile.displayName,
      tickets,
      createdAtLabel: 'Confirmed',
    };
    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'giveawayEntries', entryId), {
          id: entry.id,
          ownerId: entry.ownerId,
          giveawayId: entry.giveawayId,
          displayName: entry.displayName,
          tickets: entry.tickets,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'giveawayEntries');
      }
    }
    setGiveawayEntry(entry);
    setSectionFeedback(`Entered in the ${ACTIVE_GIVEAWAY.title} with ${tickets} tickets.`);
  };

  const handleSubscribe = async (
    email: string,
    frequency: 'weekly' | 'monthly'
  ): Promise<{ savedToCloud: boolean }> => {
    if (firebaseUser?.emailVerified) {
      const subId = makeSafeDocId('sub');
      await setDoc(doc(db, 'newsletter', subId), {
        id: subId,
        ownerId: firebaseUser.uid,
        email,
        frequency,
        createdAt: serverTimestamp(),
      });
      return { savedToCloud: true };
    }
    return { savedToCloud: false };
  };

  const handleAddKnowledgeNote = async (note: {
    topic: string;
    title: string;
    content: string;
    audience: 'customer' | 'employee' | 'both';
  }) => {
    const noteId = makeSafeDocId('kn');
    const newNote: KnowledgeNote = {
      id: noteId,
      ownerId: firebaseUser?.uid ?? 'guest',
      audience: note.audience,
      topic: note.topic,
      title: note.title,
      content: note.content,
      authorName: profile.displayName,
      approved: isAdmin || !firebaseUser,
    };

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'knowledgeNotes', noteId), {
          ...newNote,
          approved: isAdmin,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'knowledgeNotes');
      }
    }
    setKnowledgeNotes((prev) => [newNote, ...prev]);
  };

  const handlePublishPost = async (
    post: Omit<BlogPost, 'id' | 'authorId' | 'authorName' | 'publishedAt' | 'readTime'>
  ) => {
    const postId = makeSafeDocId('post');
    const newPost: BlogPost = {
      ...post,
      id: postId,
      authorId: firebaseUser?.uid ?? 'staff-preview',
      authorName: profile.displayName,
      publishedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: '3 min read',
    };
    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'blogPosts', postId), {
          id: newPost.id,
          authorId: firebaseUser.uid,
          authorName: newPost.authorName,
          title: newPost.title,
          category: newPost.category,
          excerpt: newPost.excerpt,
          body: newPost.body,
          publishedAt: newPost.publishedAt,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'blogPosts');
      }
    }
    setBlogPosts((prev) => [newPost, ...prev]);
    setSectionFeedback(`Published "${newPost.title}" to The Journal.`);
  };

  const handleCreateEvent = async (event: Omit<CommunityEvent, 'id' | 'authorId'>) => {
    const eventId = makeSafeDocId('evt');
    const newEvent: CommunityEvent = {
      ...event,
      id: eventId,
      authorId: firebaseUser?.uid ?? 'staff-preview',
    };
    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'events', eventId), {
          ...newEvent,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'events');
      }
    }
    setEvents((prev) => [newEvent, ...prev]);
    setSectionFeedback(`Added "${newEvent.title}" to the Community Calendar.`);
  };

  const handleApproveNote = async (noteId: string) => {
    if (isAdmin) {
      try {
        await updateDoc(doc(db, 'knowledgeNotes', noteId), {
          approved: true,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `knowledgeNotes/${noteId}`);
      }
    }
    setKnowledgeNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, approved: true } : n))
    );
    setSectionFeedback('Learning note approved for Lynelle.');
  };

  const handleDeleteNote = async (noteId: string) => {
    if (isAdmin) {
      try {
        await deleteDoc(doc(db, 'knowledgeNotes', noteId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `knowledgeNotes/${noteId}`);
      }
    }
    setKnowledgeNotes((prev) => prev.filter((n) => n.id !== noteId));
    setSectionFeedback('Learning note removed.');
  };

  // ---- Notifications, Staff Schedule/Leave, Payroll & Store Comments Handlers ----
  const createStoreNotification = async (input: {
    recipientRole: 'owner' | 'all_staff';
    recipientUid?: string;
    category: NotificationCategory;
    title: string;
    message: string;
    targetTab: string;
  }) => {
    const notifId = makeSafeDocId('notif');
    const record: StoreNotification = {
      id: notifId,
      recipientRole: input.recipientRole,
      recipientUid: (input.recipientUid || (input.recipientRole === 'all_staff' ? 'all' : 'owner')).slice(0, 80),
      category: input.category,
      title: input.title.slice(0, 120),
      message: input.message.slice(0, 300),
      targetTab: input.targetTab.slice(0, 40),
      read: false,
      createdAtLabel: 'Just now',
    };

    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'storeNotifications', notifId), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Keep local store notification active cleanly
      }
    }
    setNotifications((prev) => [record, ...prev]);

    if (
      notificationPrefs.browserAlertsEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted'
    ) {
      try {
        new window.Notification(record.title, { body: record.message });
      } catch {
        // Ignore browser notification blocked errors
      }
    }
  };

  const handleSaveNotificationPrefs = (next: NotificationPreferences) => {
    setNotificationPrefs(next);
    try {
      window.localStorage.setItem('ssw_owner_notif_prefs_v1', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    if (firebaseUser?.emailVerified && !notifId.startsWith('notif-seed-')) {
      try {
        await updateDoc(doc(db, 'storeNotifications', notifId), {
          read: true,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeNotifications/${notifId}`);
      }
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (firebaseUser?.emailVerified && isOwnerAdmin) {
      await Promise.all(
        unread
          .filter((n) => !n.id.startsWith('notif-seed-'))
          .map((n) =>
            updateDoc(doc(db, 'storeNotifications', n.id), {
              read: true,
              updatedAt: serverTimestamp(),
            }).catch(() => undefined)
          )
      );
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    flashToast('All alerts marked read.');
  };

  const handleDeleteNotification = async (notifId: string) => {
    if (isOwnerAdmin && !notifId.startsWith('notif-seed-')) {
      try {
        await deleteDoc(doc(db, 'storeNotifications', notifId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeNotifications/${notifId}`);
      }
    }
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  const handleCreateShift = async (shift: Omit<StaffShiftRecord, 'id' | 'createdAtLabel'>) => {
    const shiftId = makeSafeDocId('shf');
    const record: StaffShiftRecord = {
      ...shift,
      id: shiftId,
      createdAtLabel: 'Just now',
    };
    if (isOwnerAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'staffShifts', shiftId), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `staffShifts/${shiftId}`);
      }
    }
    setStaffShifts((prev) => [record, ...prev]);
    await createStoreNotification({
      recipientRole: 'all_staff',
      recipientUid: shift.employeeUid,
      category: 'staff',
      title: `Shift Added · ${shift.dateIso} (${shift.startTime}–${shift.endTime})`,
      message: `${shift.employeeName}: ${shift.roleTitle}`,
      targetTab: 'schedule_pay',
    });
    flashToast(`Saved ${shift.dateIso} calendar entry for ${shift.employeeName}.`);
  };

  const handleRequestEmployeeTimeOff = async (input: {
    dateIso: string;
    startTime: string;
    endTime: string;
    shiftType: 'sick_day' | 'pto_day_off';
    reasonNote: string;
    hoursPlanned: number;
  }) => {
    if (!firebaseUser || !employeeRecord) return;
    const shiftId = makeSafeDocId('shf');
    const record: StaffShiftRecord = {
      id: shiftId,
      employeeUid: firebaseUser.uid,
      employeeName: employeeRecord.displayName.slice(0, 80),
      dateIso: input.dateIso.slice(0, 20),
      startTime: input.startTime.slice(0, 12),
      endTime: input.endTime.slice(0, 12),
      roleTitle:
        input.shiftType === 'sick_day'
          ? 'Sick / Medical Coverage Needed'
          : 'Requested Personal Day Off',
      shiftType: input.shiftType,
      approvalStatus: 'pending_request',
      reasonNote: input.reasonNote.slice(0, 240),
      hoursPlanned: Math.max(0, Math.min(24, Number(input.hoursPlanned) || 8)),
      createdAtLabel: 'Just now',
    };
    try {
      await setDoc(doc(db, 'staffShifts', shiftId), {
        ...record,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `staffShifts/${shiftId}`);
    }
    setStaffShifts((prev) => [record, ...prev]);
    if (notificationPrefs.notifyOnTimeOff) {
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'leave',
        title: `${input.shiftType === 'sick_day' ? 'Sick Day' : 'Day Off'} Request · ${record.employeeName}`,
        message: `${record.dateIso} (${record.hoursPlanned}h) — ${record.reasonNote}`,
        targetTab: 'schedule_payroll',
      });
    }
    flashToast('Leave request sent to Owner.');
  };

  const handleUpdateShiftStatus = async (
    shiftId: string,
    approvalStatus: ShiftApprovalStatus
  ) => {
    if (isOwnerAdmin && !shiftId.startsWith('shift-seed-')) {
      try {
        await updateDoc(doc(db, 'staffShifts', shiftId), {
          approvalStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `staffShifts/${shiftId}`);
      }
    }
    const target = staffShifts.find((s) => s.id === shiftId);
    setStaffShifts((prev) =>
      prev.map((s) => (s.id === shiftId ? { ...s, approvalStatus } : s))
    );
    if (target) {
      await createStoreNotification({
        recipientRole: 'all_staff',
        recipientUid: target.employeeUid,
        category: 'leave',
        title: `Time-Off Request ${approvalStatus === 'approved' ? 'Approved' : 'Updated'}`,
        message: `${target.employeeName} (${target.dateIso}) is now marked ${approvalStatus}.`,
        targetTab: 'schedule_pay',
      });
    }
    flashToast(`Schedule status updated to ${approvalStatus}.`);
  };

  const handleDeleteShift = async (shiftId: string) => {
    if (isOwnerAdmin && !shiftId.startsWith('shift-seed-')) {
      try {
        await deleteDoc(doc(db, 'staffShifts', shiftId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `staffShifts/${shiftId}`);
      }
    }
    setStaffShifts((prev) => prev.filter((s) => s.id !== shiftId));
  };

  const handleCreatePayrollEntry = async (entry: Omit<PayrollEntryRecord, 'id'>) => {
    const payId = makeSafeDocId('pay');
    const record: PayrollEntryRecord = { ...entry, id: payId };
    if (isOwnerAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'payrollEntries', payId), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `payrollEntries/${payId}`);
      }
      await handleAddLedgerEntry({
        entryType: 'expense',
        category: 'Payroll & Employer Taxes',
        description: `Payroll: ${entry.employeeName} (${entry.periodLabel}) · Gross $${entry.grossPay.toFixed(2)} + Employer Tax $${entry.employerTaxEstimate.toFixed(2)}`,
        amount: Math.round((entry.grossPay + entry.employerTaxEstimate) * 100) / 100,
        taxAmount: entry.taxWithholding,
        counterparty: entry.employeeName,
        referenceCode: payId.toUpperCase().slice(0, 10),
        dateLabel: entry.payDate,
        status: entry.status === 'paid' ? 'reconciled' : 'recorded',
      });
    }
    setPayrollEntries((prev) => [record, ...prev]);
    if (notificationPrefs.notifyOnPayroll) {
      await createStoreNotification({
        recipientRole: 'all_staff',
        recipientUid: entry.employeeUid,
        category: 'payroll',
        title: `Pay Stub Posted · ${entry.periodLabel}`,
        message: `Net Pay $${entry.netPay.toFixed(2)} (${entry.paymentMethod}) recorded for ${entry.employeeName}.`,
        targetTab: 'schedule_pay',
      });
    }
    flashToast(`Saved pay stub for ${entry.employeeName} & logged expense to Business Books.`);
  };

  const handleMarkPayrollPaid = async (payId: string) => {
    if (isOwnerAdmin && !payId.startsWith('pay-seed-')) {
      try {
        await updateDoc(doc(db, 'payrollEntries', payId), {
          status: 'paid',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `payrollEntries/${payId}`);
      }
    }
    setPayrollEntries((prev) =>
      prev.map((p) => (p.id === payId ? { ...p, status: 'paid' } : p))
    );
    flashToast('Payroll entry marked Paid.');
  };

  const handleSubmitStoreComment = async (input: {
    authorRole: 'customer' | 'employee';
    authorName: string;
    topic: StoreCommentRecord['topic'];
    productTitle: string;
    rating: number;
    body: string;
  }) => {
    if (!firebaseUser) return;
    const commentId = makeSafeDocId('cmt');
    const isStaff = input.authorRole === 'employee' && isActiveEmployee;
    const record: StoreCommentRecord = {
      id: commentId,
      authorUid: firebaseUser.uid,
      authorName: input.authorName.slice(0, 60),
      authorRole: isStaff ? 'employee' : 'customer',
      topic: input.topic,
      productTitle: input.productTitle.slice(0, 80),
      rating: Math.max(1, Math.min(5, Math.round(input.rating))),
      body: input.body.slice(0, 600),
      ownerReply: '',
      approved: isStaff,
      createdAtLabel: 'Just now',
    };
    try {
      await setDoc(doc(db, 'storeComments', commentId), {
        ...record,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `storeComments/${commentId}`);
    }
    setStoreComments((prev) => [record, ...prev]);
    if (notificationPrefs.notifyOnComments) {
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'comment',
        title: `New ${isStaff ? 'Employee Shift Comment' : 'Customer Review'} · ${record.authorName}`,
        message: record.body.slice(0, 140),
        targetTab: 'editorial',
      });
    }
    flashToast(isStaff ? 'Team comment posted.' : 'Comment sent for Owner review.');
  };

  const handleApproveStoreComment = async (commentId: string, approved: boolean) => {
    if (isOwnerAdmin && !commentId.startsWith('cmt-seed-')) {
      try {
        await updateDoc(doc(db, 'storeComments', commentId), {
          approved,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeComments/${commentId}`);
      }
    }
    setStoreComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, approved } : c))
    );
    flashToast(approved ? 'Comment published to storefront.' : 'Comment hidden from storefront.');
  };

  const handleReplyStoreComment = async (commentId: string, reply: string) => {
    if (isOwnerAdmin && !commentId.startsWith('cmt-seed-')) {
      try {
        await updateDoc(doc(db, 'storeComments', commentId), {
          ownerReply: reply.slice(0, 400),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeComments/${commentId}`);
      }
    }
    setStoreComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, ownerReply: reply } : c))
    );
    flashToast('Official Owner reply saved.');
  };

  const handleDeleteStoreComment = async (commentId: string) => {
    if (isOwnerAdmin && !commentId.startsWith('cmt-seed-')) {
      try {
        await deleteDoc(doc(db, 'storeComments', commentId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeComments/${commentId}`);
      }
    }
    setStoreComments((prev) => prev.filter((c) => c.id !== commentId));
    flashToast('Comment removed.');
  };

  // ---- Hiring, Phone/Voicemail, Files Cabinet, Contact, Owner Video & Manager Kits ----
  const handleSaveJobPosting = async (job: Omit<JobPostingRecord, 'createdAtLabel'>) => {
    const cleanId = makeSafeDocId(job.id.startsWith('job-') ? 'job' : 'job');
    const record: JobPostingRecord = {
      ...job,
      id: job.id.startsWith('job-seed-') ? job.id : cleanId,
      createdAtLabel: 'Published',
    };
    if (isAdmin) {
      try {
        await setDoc(doc(db, 'jobPostings', record.id), {
          id: record.id,
          title: record.title.slice(0, 100),
          department: record.department,
          employmentType: record.employmentType,
          payRange: record.payRange.slice(0, 100),
          location: record.location.slice(0, 120),
          summary: record.summary.slice(0, 600),
          responsibilities: record.responsibilities.slice(0, 1200),
          requirements: record.requirements.slice(0, 1200),
          adHeadline: record.adHeadline.slice(0, 160),
          adSocialCopy: record.adSocialCopy.slice(0, 1500),
          adJobBoardCopy: record.adJobBoardCopy.slice(0, 2000),
          adShortSmsCopy: record.adShortSmsCopy.slice(0, 320),
          aiInterviewPrompt: record.aiInterviewPrompt.slice(0, 800),
          status: record.status,
          featured: record.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `jobPostings/${record.id}`);
      }
    }
    setJobPostings((prev) => [record, ...prev.filter((j) => j.id !== record.id)]);
    flashToast(`Help-wanted opening "${record.title}" published.`);
  };

  const handleUpdateJobStatus = async (job: JobPostingRecord, status: JobAdStatus) => {
    if (isAdmin) {
      try {
        await setDoc(doc(db, 'jobPostings', job.id), {
          id: job.id,
          title: job.title.slice(0, 100),
          department: job.department,
          employmentType: job.employmentType,
          payRange: job.payRange.slice(0, 100),
          location: job.location.slice(0, 120),
          summary: job.summary.slice(0, 600),
          responsibilities: job.responsibilities.slice(0, 1200),
          requirements: job.requirements.slice(0, 1200),
          adHeadline: job.adHeadline.slice(0, 160),
          adSocialCopy: job.adSocialCopy.slice(0, 1500),
          adJobBoardCopy: job.adJobBoardCopy.slice(0, 2000),
          adShortSmsCopy: job.adShortSmsCopy.slice(0, 320),
          aiInterviewPrompt: job.aiInterviewPrompt.slice(0, 800),
          status,
          featured: job.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `jobPostings/${job.id}`);
      }
    }
    setJobPostings((prev) => prev.map((j) => (j.id === job.id ? { ...j, status } : j)));
    flashToast(`Job ad "${job.title}" marked ${status}.`);
  };

  const handleSubmitJobApplication = async (
    draft: Omit<JobApplicationRecord, 'id' | 'createdAtLabel'>
  ): Promise<{ savedToCloud: boolean; applicationId: string }> => {
    const appId = makeSafeDocId('app');
    const record: JobApplicationRecord = {
      ...draft,
      id: appId,
      applicantUid: firebaseUser?.uid ?? draft.applicantUid ?? 'guest',
      ownerNotes: '',
      hiredAccessTier: 'associate_pass',
      createdAtLabel: 'Just now',
    };
    let savedToCloud = false;
    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'jobApplications', appId), {
          id: record.id,
          applicantUid: firebaseUser.uid,
          jobId: record.jobId,
          jobTitle: record.jobTitle.slice(0, 100),
          applicantName: record.applicantName.slice(0, 80),
          applicantEmail: record.applicantEmail.slice(0, 160),
          phone: record.phone.slice(0, 40),
          cityState: record.cityState.slice(0, 80),
          availability: record.availability.slice(0, 120),
          desiredPay: record.desiredPay.slice(0, 60),
          yearsExperience: Math.max(0, Math.min(65, Number(record.yearsExperience) || 0)),
          experienceSummary: record.experienceSummary.slice(0, 1500),
          whyLynelle: record.whyLynelle.slice(0, 1000),
          stage: record.stage === 'ai_interviewed' ? 'ai_interviewed' : 'new_applied',
          aiScore: Math.max(0, Math.min(100, Number(record.aiScore) || 0)),
          aiRecommendation: record.aiRecommendation.slice(0, 140),
          aiSummary: record.aiSummary.slice(0, 1500),
          aiTranscript: record.aiTranscript.slice(0, 6000),
          ownerNotes: '',
          hiredAccessTier: 'associate_pass',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        savedToCloud = true;
      } catch {
        // Keep local candidate application active
      }
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'staff',
        title: `New Job Application · ${record.applicantName}`,
        message: `Applied for ${record.jobTitle} (AI Score: ${record.aiScore}/100).`,
        targetTab: 'hiring',
      });
    }
    setJobApplications((prev) => [record, ...prev]);
    flashToast('Application & AI interview received by S.S. Whitmins.');
    return { savedToCloud, applicationId: appId };
  };

  const handleUpdateJobApplication = async (
    appId: string,
    patch: Partial<Pick<JobApplicationRecord, 'stage' | 'ownerNotes' | 'hiredAccessTier'>>
  ) => {
    if (isAdmin && !appId.startsWith('app-seed-')) {
      try {
        await updateDoc(doc(db, 'jobApplications', appId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `jobApplications/${appId}`);
      }
    }
    setJobApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, ...patch } : a)));
    flashToast('Candidate stage updated.');
  };

  const handleSubmitVoicemail = async (
    vm: Omit<VoicemailRecord, 'id' | 'createdAtLabel'>
  ): Promise<{ savedToCloud: boolean }> => {
    const vmId = makeSafeDocId('vm');
    const safeAudio =
      vm.audioUrl && (vm.audioUrl.startsWith('/') || vm.audioUrl.startsWith('https://'))
        ? vm.audioUrl.slice(0, 500)
        : '';
    const record: VoicemailRecord = {
      ...vm,
      id: vmId,
      callerUid: firebaseUser?.uid ?? vm.callerUid ?? 'guest',
      audioUrl: safeAudio,
      status: 'new',
      ownerNotes: '',
      createdAtLabel: 'Just now',
    };
    let savedToCloud = false;
    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'voicemails', vmId), {
          id: record.id,
          callerUid: firebaseUser.uid,
          callerName: record.callerName.slice(0, 80),
          callerPhone: record.callerPhone.slice(0, 40),
          callerEmail: record.callerEmail.slice(0, 160),
          extension: record.extension,
          urgency: record.urgency,
          subject: record.subject.slice(0, 140),
          transcript: record.transcript.slice(0, 2500),
          audioUrl: safeAudio,
          durationSec: Math.max(0, Math.min(600, Number(record.durationSec) || 0)),
          status: 'new',
          ownerNotes: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        savedToCloud = true;
      } catch {
        // Keep local voicemail available
      }
    }
    setVoicemails((prev) => [record, ...prev]);
    flashToast('Voicemail delivered to S.S. Whitmins Telephone System.');
    return { savedToCloud };
  };

  const handleUpdateVoicemail = async (
    vmId: string,
    patch: Partial<Pick<VoicemailRecord, 'status' | 'ownerNotes' | 'urgency'>>
  ) => {
    if (isAdmin && !vmId.startsWith('vm-seed-')) {
      try {
        await updateDoc(doc(db, 'voicemails', vmId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `voicemails/${vmId}`);
      }
    }
    setVoicemails((prev) => prev.map((v) => (v.id === vmId ? { ...v, ...patch } : v)));
    flashToast('Voicemail log updated.');
  };

  const handleCreateStoreDocument = async (
    docData: Omit<StoreDocumentRecord, 'id' | 'ownerId' | 'createdAtLabel'>
  ) => {
    const docId = makeSafeDocId('doc');
    const safeUrl =
      docData.fileUrl &&
      (docData.fileUrl.startsWith('/') || docData.fileUrl.startsWith('https://'))
        ? docData.fileUrl.slice(0, 500)
        : '';
    const record: StoreDocumentRecord = {
      ...docData,
      id: docId,
      ownerId: firebaseUser?.uid ?? 'owner-preview',
      fileUrl: safeUrl,
      createdAtLabel: 'Just now',
    };
    if (isAdmin && firebaseUser) {
      try {
        await setDoc(doc(db, 'storeDocuments', docId), {
          id: record.id,
          ownerId: firebaseUser.uid,
          title: record.title.slice(0, 160),
          folder: record.folder,
          fileName: record.fileName.slice(0, 180),
          mimeType: record.mimeType.slice(0, 100),
          fileSizeBytes: Math.max(0, Math.min(20000000, Number(record.fileSizeBytes) || 0)),
          fileUrl: safeUrl,
          referenceNumber: record.referenceNumber.slice(0, 80),
          expirationDate: record.expirationDate.slice(0, 32),
          status: record.status,
          notes: record.notes.slice(0, 1000),
          sharedWithStaff: record.sharedWithStaff,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeDocuments/${docId}`);
      }
    }
    setStoreDocuments((prev) => [record, ...prev]);
    flashToast(`Filed "${record.title}" in ${record.folder}.`);
  };

  const handleUpdateStoreDocument = async (
    docId: string,
    patch: Partial<
      Pick<
        StoreDocumentRecord,
        | 'title'
        | 'folder'
        | 'referenceNumber'
        | 'expirationDate'
        | 'status'
        | 'notes'
        | 'sharedWithStaff'
      >
    >
  ) => {
    if (isAdmin && !docId.startsWith('doc-seed-')) {
      try {
        await updateDoc(doc(db, 'storeDocuments', docId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeDocuments/${docId}`);
      }
    }
    setStoreDocuments((prev) => prev.map((d) => (d.id === docId ? { ...d, ...patch } : d)));
    flashToast('Document filing updated.');
  };

  const handleDeleteStoreDocument = async (docId: string) => {
    if (isAdmin && !docId.startsWith('doc-seed-')) {
      try {
        await deleteDoc(doc(db, 'storeDocuments', docId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeDocuments/${docId}`);
      }
    }
    setStoreDocuments((prev) => prev.filter((d) => d.id !== docId));
    flashToast('Document removed from cabinet.');
  };

  const handleSendContactInquiry = async (payload: {
    senderName: string;
    senderEmail: string;
    senderPhone: string;
    roleTag: 'Customer' | 'Employee' | 'Applicant' | 'School / Community' | 'Wholesale';
    category: StoreEmailCategory;
    subject: string;
    body: string;
  }): Promise<{ savedToCloud: boolean }> => {
    const emailId = makeSafeDocId('mail');
    const cleanSubject = `[${payload.roleTag}] ${payload.subject}`.slice(0, 140);
    const cleanBody = `From: ${payload.senderName} (${payload.senderEmail}${payload.senderPhone ? ` · Tel: ${payload.senderPhone}` : ''})\nInquiry Role: ${payload.roleTag}\n\n${payload.body}`.slice(
      0,
      3000
    );
    const record: StoreEmail = {
      id: emailId,
      folder: 'inbox',
      category: payload.category,
      fromName: payload.senderName.slice(0, 80),
      fromEmail: payload.senderEmail.slice(0, 120),
      toEmail: siteContent.storeEmailAddress.slice(0, 120),
      subject: cleanSubject,
      body: cleanBody,
      read: false,
      aiDrafted: false,
      createdAtLabel: 'Just now',
    };
    let savedToCloud = false;
    if (firebaseUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'storeEmails', emailId), {
          id: record.id,
          folder: 'inbox',
          category: record.category,
          fromName: record.fromName,
          fromEmail: record.fromEmail,
          toEmail: record.toEmail,
          subject: record.subject,
          body: record.body,
          read: false,
          aiDrafted: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        savedToCloud = true;
      } catch {
        // Keep local inbox record
      }
      await createStoreNotification({
        recipientRole: 'owner',
        recipientUid: 'owner',
        category: 'comment',
        title: `New Contact Message · ${record.fromName}`,
        message: cleanSubject.slice(0, 120),
        targetTab: 'email',
      });
    }
    setStoreEmails((prev) => [record, ...prev]);
    flashToast('Message received by S.S. Whitmins Store Desk.');
    return { savedToCloud };
  };

  const handleEmailOwnerVideo = async (input: {
    recipientEmail: string;
    videoUrl: string;
    topicTitle: string;
    note: string;
  }) => {
    const recipient = (input.recipientEmail || 'godsgreatness2021@gmail.com').trim().slice(0, 120);
    const absoluteVideoUrl =
      input.videoUrl && input.videoUrl.startsWith('/')
        ? `${window.location.origin}${input.videoUrl}`
        : input.videoUrl || `${window.location.origin}/?view=greeting`;
    await handleCreateStoreEmail({
      folder: isAdmin ? 'sent' : 'inbox',
      category: 'newsletter',
      fromName: 'S.S. Whitmins Video Desk',
      fromEmail: siteContent.storeEmailAddress,
      toEmail: recipient,
      subject: `Owner Video Copy: ${input.topicTitle}`.slice(0, 140),
      body: `Hello Owner,\n\nHere is your copy of "${input.topicTitle}" from The Lynelle Collection by S.S. Whitmins Company:\n\nDirect Video Link: ${absoluteVideoUrl}\nInteractive Theater Page: ${window.location.origin}/?view=greeting\n\nNotes: ${input.note || 'Real-people AI store briefing and operations copy.'}`.slice(
        0,
        3000
      ),
      read: !isAdmin ? false : true,
      aiDrafted: false,
      createdAtLabel: 'Just now',
    });
    flashToast(`Saved Owner Video email copy for ${recipient}.`);
  };

  const handleDispatchManagerKit = async (input: {
    managerName: string;
    storeLocation: string;
    partnerCompany: string;
    shippingAddress: string;
    includeUsb: boolean;
  }) => {
    await handleLogComm({
      channel: 'internal',
      direction: 'outbound',
      contactName: input.managerName.slice(0, 80),
      contactHandle: `${input.partnerCompany} · ${input.storeLocation}`.slice(0, 100),
      roleTag: 'Carrier',
      subject: `Manager Startup Kit Box -> ${input.storeLocation}`.slice(0, 120),
      body: `Dispatched Store Manager Welcome & Startup Box (${input.includeUsb ? 'Pre-loaded USB Flash Drive Included + ' : ''}Printed SOPs & Grand Opening Packet) via ${input.partnerCompany} to ${input.shippingAddress}.`.slice(
        0,
        1200
      ),
      durationSec: 0,
      status: 'sent',
    });
    flashToast(`Logged Manager Startup Box dispatch to ${input.managerName}.`);
  };

  const handleGenerateHomepageFilm = async (topic: 'business_story' | 'grand_opening') => {
    setHomeVideoError('');
    if (topic === 'business_story') setBuildingHomeVideo(true);
    else setBuildingOpeningVideo(true);
    try {
      const res = await fetch('/api/ai/generate-presenter-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          brandName: siteContent.brandName,
          greetingMessage: siteContent.greetingMessage,
          lifeStoryExcerpt: siteContent.lifeStoryChapter1Body,
        }),
      });
      const data = (await res.json()) as { videoUrl?: string; error?: string };
      if (!res.ok || !data.videoUrl) {
        setHomeVideoError(
          data.error ||
            'Could not render video right now. Check Settings > Secrets or open Store Video Theater.'
        );
        return;
      }
      if (topic === 'business_story') {
        setHomeCommercialUrl(data.videoUrl);
        flashToast('Aristocratic Heritage Real-People Commercial is ready.');
      } else {
        setHomeGrandOpeningUrl(data.videoUrl);
        flashToast('Grand Opening Real-People AI Video is ready.');
      }
    } catch {
      setHomeVideoError('Network interruption while rendering AI video.');
    } finally {
      if (topic === 'business_story') setBuildingHomeVideo(false);
      else setBuildingOpeningVideo(false);
    }
  };

  const memberTier = getMemberTier(profile.points);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F6] text-[#11192A]">
      <WifePresenceOverlay activeView={activeView} onNavigate={navigate} />
      <Header
        brandName={siteContent.brandName}
        activeView={activeView}
        onNavigate={navigate}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
        assistantLabel={`Ask ${siteContent.assistantName.split(' ')[0] || 'Lynelle'}`}
        onOpenAssistant={() => setAssistantOpen(true)}
        portalRole={portalRole}
        isStaffWorkspace={activeView === 'employee-portal'}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            {/* Hero Split */}
            <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-8 md:pt-12 pb-16 md:pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-5 flex flex-col justify-center py-4 lg:py-10">
                  <p className="text-xs font-medium tracking-[0.08em] text-[#846427] mb-4">
                    {siteContent.heroEyebrow}
                  </p>
                  <h1 className="font-display text-5xl md:text-6xl lg:text-[4.15rem] font-medium text-[#0D1829] leading-[1.04] tracking-tight mb-5">
                    {siteContent.heroHeadline}
                  </h1>
                  <p className="text-base text-[#4A576B] max-w-md leading-relaxed mb-8">
                    {siteContent.heroSubtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigate('catalog')}
                      className="px-6 py-3 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
                    >
                      {siteContent.heroPrimaryCta}
                    </button>
                    {!isSubscribedCustomer && !isOwnerAdmin && (
                      <button
                        type="button"
                        onClick={() => navigate('customer-auth')}
                        className="px-5 py-3 text-sm font-medium border border-[#C9A96E] bg-[#080E17] text-[#DFC28B] rounded-sm hover:bg-[#10233F] transition-colors cursor-pointer"
                      >
                        Subscribe with Google
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setBrochureModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4 text-[#846427]" aria-hidden="true" />
                      Website Brochure Video
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('layaway')}
                      className="text-sm font-medium text-[#0D1829] border-b border-[#0D1829] pb-0.5 hover:opacity-75 transition-opacity cursor-pointer"
                    >
                      {siteContent.heroSecondaryCta}
                    </button>
                    {isOwnerAdmin && (
                      <button
                        type="button"
                        onClick={openOwnerStudio}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#846427] hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit page text
                      </button>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#ECEEF2] rounded-sm overflow-hidden border border-[#D4D8E2]">
                  <img
                    src={HERO_IMAGE}
                    alt="Sculptural ceramic vessel, amber parfum bottle, folded Belgian linen throw, and brass taper candlestick on honed travertine"
                    referrerPolicy="no-referrer"
                    className="w-full h-full min-h-[340px] max-h-[560px] object-cover"
                  />
                </div>
              </div>
            </section>

            {/* Opening House Dedication */}
            <section
              aria-label="House dedication"
              className="max-w-[1280px] mx-auto px-5 md:px-8 pb-14 md:pb-20"
            >
              <div className="bg-[#080E17] text-[#F5EFE2] border border-[#C9A96E]/35 rounded-sm px-6 py-10 md:px-12 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-3 flex justify-center">
                  <img
                    src="/assets/aistudio/ssw-crest.jpg"
                    alt="S.S. Whitmins royal crest logo"
                    referrerPolicy="no-referrer"
                    className="w-36 h-36 md:w-44 md:h-44 object-contain rounded-sm"
                  />
                </div>

                <div className="lg:col-span-6 text-center space-y-4">
                  <p className="text-xs font-medium tracking-[0.16em] text-[#D4B883]">
                    {siteContent.dedicationEyebrow}
                  </p>
                  <div
                    aria-hidden="true"
                    className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#C9AA71] to-transparent"
                  />
                  <blockquote className="font-display italic text-xl md:text-[1.65rem] font-normal text-[#F7F2E7] leading-relaxed max-w-2xl mx-auto">
                    {siteContent.dedicationPoem}
                  </blockquote>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-5 text-xs">
                    <button
                      type="button"
                      onClick={() => navigate('story')}
                      className="text-[#DFC28B] border-b border-[#C9A96E]/60 pb-0.5 hover:text-[#F7F2E7] cursor-pointer"
                    >
                      Read Our Life Story
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('greeting')}
                      className="text-[#CBD3DF] border-b border-[#CBD3DF]/40 pb-0.5 hover:text-[#F7F2E7] cursor-pointer"
                    >
                      Watch Store Video & Greeting
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3 flex justify-center">
                  <img
                    src="/assets/aistudio/lynelle-emblem.jpg"
                    alt="S.S. Whitmins The Lynelle Collection emblem"
                    referrerPolicy="no-referrer"
                    className="w-36 h-36 md:w-44 md:h-44 object-contain rounded-sm"
                  />
                </div>
              </div>
            </section>

            {/* Public Heritage Flip-Calendar Founding Counter & Live Digital Clock */}
            <FoundingDayCounter
              foundingDateIso="2026-01-01T00:00:00"
              onOpenSanctuary={() => navigate('wife-sanctuary')}
            />

            {/* First Lady Showcase: Family Photos, Trips, Secret Diary, Poetry & Interactive Salon */}
            <WifePublicGalleryAndChat
              diaryEntries={wifeDiary}
              isHomepageTeaser
              onNavigate={navigate}
            />

            {/* Aristocratic Heritage Store Commercial & Coming Soon Grand Opening */}
            <section
              aria-label="Flagship Store Commercial and Grand Opening"
              className="max-w-[1280px] mx-auto px-5 md:px-8 pb-14 md:pb-20"
            >
              <div className="bg-white border border-[#C9A96E]/60 rounded-sm overflow-hidden">
                <div className="bg-[#080E17] text-[#F7F2E7] px-6 py-6 md:px-10 md:py-8 border-b border-[#C9A96E]/40 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="space-y-2 max-w-3xl">
                    <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC28B]">
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      Coming Soon · Grand Opening & Old-School Aristocratic Heritage
                    </p>
                    <h2 className="font-display text-3xl md:text-4xl font-medium text-[#F7F2E7]">
                      The Lynelle Collection by S.S. Whitmins Company
                    </h2>
                    <p className="text-sm text-[#CBD3DF] leading-relaxed">
                      Rooted in old-school aristocratic heritage — bespoke leather trunks, English & Belgian fine linens, rare ambergris parfum, gilded heirloom vessels, and private-salon concierge care crafted for high-society estates and discerning collectors.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('greeting')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] cursor-pointer"
                    >
                      <Video className="w-4 h-4" aria-hidden="true" />
                      Open Full Video Theater
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('contact')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C9A96E]/60 text-[#F7F2E7] rounded-sm hover:bg-[#10233F] cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                      RSVP Grand Opening
                    </button>
                  </div>
                </div>

                {homeVideoError && (
                  <div className="mx-6 mt-5 px-4 py-3 bg-[#FFF8F6] border border-[#DC2626]/30 text-xs text-[#7F1D1D] rounded-sm">
                    {homeVideoError}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D4D8E2]">
                  {/* Luxury Heritage Store Commercial */}
                  <div className="p-6 md:p-8 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#846427]">
                        AI Real-People Flagship Commercial
                      </span>
                      <span className="text-[11px] font-medium text-[#4A576B]">
                        Aristocratic Heritage Film
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                      Inside the Aristocratic House of S.S. Whitmins
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Experience a cinema-grade commercial featuring real-looking house hosts welcoming you through marble foyers, crystal decanters, and bespoke trunk fittings explaining what The Lynelle Collection stands for.
                    </p>
                    {homeCommercialUrl ? (
                      <div className="rounded-sm overflow-hidden border border-[#C9A96E]/50 bg-[#080E17]">
                        <video
                          src={homeCommercialUrl}
                          controls
                          playsInline
                          className="w-full max-h-[260px] object-contain"
                        />
                      </div>
                    ) : (
                      <div className="rounded-sm border border-[#D4D8E2] bg-[#F7F7F9] p-5 flex items-center justify-between gap-4">
                        <p className="text-xs text-[#4A576B]">
                          Render the live-host AI Commercial in seconds or email the Owner summary copy directly from Theater.
                        </p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleGenerateHomepageFilm('business_story')}
                        disabled={buildingHomeVideo}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                        {buildingHomeVideo
                          ? 'Directing Real-People Commercial...'
                          : homeCommercialUrl
                          ? 'Re-Render Heritage Commercial'
                          : 'Watch / Build Real-People Commercial'}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('greeting')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] cursor-pointer"
                      >
                        Email Owner Video Copy
                      </button>
                    </div>
                  </div>

                  {/* Coming Soon Grand Opening Real-People Video */}
                  <div className="p-6 md:p-8 space-y-4 bg-[#FAF9F5]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#846427]">
                        Coming Soon · Flagship Ribbon Cutting
                      </span>
                      <span className="text-[11px] font-semibold text-[#10233F]">
                        Store Opening Celebration
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                      Grand Opening Preview &amp; Private Salon Announcement
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Our physical aristocratic salon flagship is preparing for ribbon cutting — complete with champagne toast receptions, bespoke gift wrapping suites, and a Grand Opening AI host video featuring real people celebrating the doors opening.
                    </p>
                    {homeGrandOpeningUrl ? (
                      <div className="rounded-sm overflow-hidden border border-[#C9A96E]/50 bg-[#080E17]">
                        <video
                          src={homeGrandOpeningUrl}
                          controls
                          playsInline
                          className="w-full max-h-[260px] object-contain"
                        />
                      </div>
                    ) : (
                      <div className="rounded-sm border border-[#C9A96E]/40 bg-white p-5">
                        <p className="text-xs text-[#4A576B]">
                          Press below to generate the Coming Soon Grand Opening announcement film with real-looking presenters welcoming guests, employees, and store managers.
                        </p>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleGenerateHomepageFilm('grand_opening')}
                        disabled={buildingOpeningVideo}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#080E17] text-[#DFC28B] border border-[#C9A96E] rounded-sm hover:bg-[#10233F] disabled:opacity-60 cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        {buildingOpeningVideo
                          ? 'Filming Grand Opening Celebration...'
                          : homeGrandOpeningUrl
                          ? 'Re-Render Grand Opening Film'
                          : 'Watch Coming Soon Grand Opening Video'}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('careers')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                      >
                        Apply for Grand Opening Staff →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Built From the Floor Up · Lady Boss Documentary & Master Portal Preview */}
            <section
              aria-label="Built From the Floor Up — The Lady Boss Documentary"
              className="max-w-[1280px] mx-auto px-5 md:px-8 pb-14 md:pb-20"
            >
              <div className="bg-gradient-to-br from-[#1A0B0F] via-[#0F1728] to-[#080E17] text-[#FFFDFC] border-2 border-[#C9A96E]/65 rounded-sm p-6 md:p-10 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2.5 max-w-3xl">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC28B]">
                      <Flame className="w-4 h-4 text-[#D9A7B3]" aria-hidden="true" />
                      Built From the Floor Up · The Lady Boss Chronicle
                    </p>
                    <h2 className="font-display text-2xl md:text-4xl font-medium text-[#FFFDFC]">
                      How This Aristocratic House Was Forged — Google AI Studio to Full-Scale Luxury Empire
                    </h2>
                    <p className="text-sm sm:text-base text-[#EADDE2] leading-relaxed">
                      Born without outside corporate backers: one bold Lady Boss subscribed to Google AI Studio, built enterprise commerce, live Stripe vaults, hardened database rules, real-people AI cinema, and USB manager kits for our hired team—all grounded in old-school heritage and devotion to her wife, Sherese Lynelle Sarrafian.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('lady-boss-auth')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#DFC28B] cursor-pointer"
                    >
                      <TrendingUp className="w-4 h-4" aria-hidden="true" />
                      Lady Boss Master Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('story')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-[#C9A96E]/60 text-[#F7F2E7] rounded-sm hover:bg-[#10233F] cursor-pointer"
                    >
                      Read Full House Story
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#C9A96E]/25">
                  <div className="bg-[#121B2E]/90 border border-[#C9A96E]/35 rounded-sm p-4 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B]">
                      01 · The AI Studio Spark
                    </p>
                    <p className="text-sm text-[#EADDE2]">
                      Started from one visionary subscription—writing heritage copy, dedication poetry, and luxury architecture without middleman bloat.
                    </p>
                  </div>
                  <div className="bg-[#121B2E]/90 border border-[#C9A96E]/35 rounded-sm p-4 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B]">
                      02 · Enterprise &amp; Cloud Launch
                    </p>
                    <p className="text-sm text-[#EADDE2]">
                      Deployed to live Cloud Run with real-people Omni commercials, 0% layaway math, mailed coupon books, and locked Firestore vaults.
                    </p>
                  </div>
                  <div className="bg-[#121B2E]/90 border border-[#C9A96E]/35 rounded-sm p-4 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B]">
                      03 · Employees &amp; Expansion
                    </p>
                    <p className="text-sm text-[#EADDE2]">
                      Added AI hiring interviews, healthcare benefits, payroll taxes, and plug-and-play USB manager kits to scale across cities.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Boutique Interactive Directory */}
            <section
              aria-label="Explore the boutique"
              className="max-w-[1280px] mx-auto px-5 md:px-8 pb-14 md:pb-18"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <p className="text-xs font-medium tracking-[0.08em] text-[#846427]">
                    Everything In One House
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829] mt-1">
                    Explore Every Experience
                  </h2>
                </div>
                <p className="text-xs text-[#4A576B]">
                  Choose a destination below or speak directly with {siteContent.assistantName}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => navigate('catalog')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Full Collection & Swatches
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Browse luxury apparel, stoneware, fragrances, leather goods, and small-batch home textiles.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Open Catalog →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('gifts')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <Gift className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Gift Shop, E-Cards & Styling
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Send instant digital E-Gift Cards, request white-glove wrapping, or schedule virtual styling.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Visit Gift Shop →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('layaway')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <CalendarClock className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Interest-Free Layaway Plans
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Reserve heirloom pieces with 25% down and track bi-weekly installment payments online.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Calculate a Plan →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('rewards')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Rewards Card & Member Tiers
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Earn points per dollar, redeem bag vouchers, and compare Classic, Collector, and Patron tiers.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">View Rewards →</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAssistantOpen(true)}
                  className="text-left bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-5 hover:bg-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#DFC28B]">
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#F7F2E7]">
                      24-Hour Voice & Chat Concierge
                    </h3>
                    <p className="text-xs text-[#CBD3DF] leading-relaxed">
                      Ask {siteContent.assistantName} about scents, care guides, gift pairings, or order help anytime.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#DFC28B]">
                    Speak with {siteContent.assistantName.split(' ')[0]} →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCommunityInitialTab('explore');
                    navigate('community');
                  }}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Programs, Event Planner & Guest Reviews
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Explore partner places & stores, plan store events, enter giveaways, or read & leave customer comments.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Explore & Plan →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('careers')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <Briefcase className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Help Wanted, Careers & AI Interview
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Apply for boutique associates, youth interns, remote AI hosts, or store managers and complete an instant voice interview.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">View Open Roles →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('phone')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Store Phone Line & Voicemail Box
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Dial boutique extensions (0–5), record a voice message right from your browser, or connect with store leadership.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Call Store Desk →</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('policies')}
                  className="text-left bg-white border border-[#D4D8E2] rounded-sm p-5 hover:border-[#10233F] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[#846427]">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#0D1829]">
                      Safety Rules, Partners & Employee Benefits
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Review store regulations, employee handbook & health coverage standards, shipping terms, and fulfillment partners.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#10233F]">Open Handbook →</span>
                </button>
              </div>
            </section>

            {/* Manager Startup Kit, Old-School Mailed Coupon Book & Social Share */}
            <section
              aria-label="Manager Kits, Mailed Coupon Books and Social Sharing"
              className="max-w-[1280px] mx-auto px-5 md:px-8 pb-14 space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#C9A96E]/60 rounded-sm p-6 md:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#846427]">
                      <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                      Old-School Heritage Direct Mail
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                      Request Our Classic Mailed Coupon Book
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Receive an embossed heritage tear-out savings booklet by postal mail—featuring VIP heirloom credits, parlor fragrance gifts, and early salon invitations—or let the Owner print &amp; mail batches from Studio.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('contact')}
                      className="px-4 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      Request Mailed Coupon Book →
                    </button>
                    <button
                      type="button"
                      onClick={openOwnerStudio}
                      className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] cursor-pointer"
                    >
                      Owner Mailer Studio
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#846427]">
                      <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                      Plug-and-Play Store Manager Startup Box
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                      USB Flash-Drive Launcher &amp; Mailing Partners
                    </h3>
                    <p className="text-xs text-[#4A576B] leading-relaxed">
                      Opening a new location? Download our portable USB launcher HTML suite or link with fulfillment box companies (Packhelp, ShipBob, Staples USB, UPS Store) so any new Store Manager opens their box, plugs in the drive, and operates day one.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        downloadFlashDriveKit({
                          brandName: siteContent.brandName,
                          liveAppUrl: window.location.origin,
                          storeEmail: siteContent.storeEmailAddress,
                          shippingPolicySummary: siteContent.shippingPolicySummary,
                          returnsPolicySummary: siteContent.returnsPolicySummary,
                        })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#080E17] text-[#DFC28B] border border-[#C9A96E] rounded-sm hover:bg-[#10233F] cursor-pointer"
                    >
                      <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                      Download Manager USB Kit
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('policies')}
                      className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] cursor-pointer"
                    >
                      View Box &amp; Mailing Partners →
                    </button>
                  </div>
                </div>
              </div>

              <ShareWebsiteWidget compact brandName={siteContent.brandName} />
            </section>

            {/* AI Personal Gift & Room Stylist Matchmaker */}
            <BoutiqueMatchmakerSection
              products={allProducts}
              onInspectProduct={(p, vId) => setInspectedProduct({ product: p, variantId: vId })}
              onQuickAdd={handleAddToBag}
            />

            {/* Featured Collection */}
            <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#D4D8E2]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-[#0D1829]">
                    {siteContent.featuredHeading}
                  </h2>
                  <p className="text-sm text-[#4A576B] mt-1">{siteContent.featuredSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('catalog')}
                  className="self-start sm:self-auto text-sm font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                >
                  Filter full catalog
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allProducts.slice(0, 6).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onInspect={(p, vId) => setInspectedProduct({ product: p, variantId: vId })}
                    onQuickAdd={handleAddToBag}
                    isSaved={wishlistIds.includes(product.id)}
                    onToggleSave={toggleWishlist}
                  />
                ))}
              </div>
            </section>

            {/* Live House Highlights: Giveaway, Event, Journal */}
            <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#D4D8E2]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                <div>
                  <p className="text-xs font-medium tracking-[0.08em] text-[#846427]">
                    Happening Inside The House
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829] mt-1">
                    Live Giveaway, Next Salon & Journal
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('story')}
                  className="self-start sm:self-auto text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                >
                  Read Founder&apos;s Life Story →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Active Giveaway · Draw {ACTIVE_GIVEAWAY.drawDate}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                      {ACTIVE_GIVEAWAY.title}
                    </h3>
                    <p className="text-sm text-[#4A576B] leading-relaxed">
                      ${ACTIVE_GIVEAWAY.prizeValue} Prize Suite · {ACTIVE_GIVEAWAY.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('community')}
                    className="self-start px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                  >
                    Enter Seasonal Giveaway
                  </button>
                </div>

                {events[0] && (
                  <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {events[0].dateLabel} · {events[0].location}
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                        {events[0].title}
                      </h3>
                      <p className="text-sm text-[#4A576B] leading-relaxed">
                        {events[0].description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('community')}
                      className="self-start px-4 py-2 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                    >
                      RSVP for Seat
                    </button>
                  </div>
                )}

                {blogPosts[0] && (
                  <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        {blogPosts[0].category} · {blogPosts[0].readTime}
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                        {blogPosts[0].title}
                      </h3>
                      <p className="text-sm text-[#4A576B] leading-relaxed">
                        {blogPosts[0].excerpt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('journal')}
                      className="self-start px-4 py-2 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                    >
                      Read The Journal
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Instant E-Gift Cards & Installable Boutique App */}
            <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-10">
              <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="space-y-2 max-w-xl">
                  <p className="text-xs font-medium tracking-[0.08em] text-[#DFC28B]">
                    Instant Digital Gifting & Mobile App
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7]">
                    Send a Lynelle E-Gift Card or Install the Boutique App
                  </h2>
                  <p className="text-sm text-[#CBD3DF] leading-relaxed">
                    Choose an instant gift amount below, request white-glove wrapping in the Gift Shop, or add S.S. Whitmins directly to your phone home screen.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {[50, 100, 250].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => {
                        if (!isSubscribedCustomer && !isOwnerAdmin) {
                          navigate('gifts');
                          return;
                        }
                        handleAddGiftCardToBag(
                          amount,
                          'Valued Recipient',
                          'With warm wishes from The Lynelle Collection'
                        );
                        setBagOpen(true);
                      }}
                      className="px-4 py-2.5 text-xs font-semibold bg-[#101C2E] border border-[#C9A96E]/55 text-[#F7F2E7] rounded-sm hover:bg-[#1A2B45] cursor-pointer"
                    >
                      ${amount} E-Gift Card
                    </button>
                  ))}
                  <PWAInstallButton variant="banner" />
                  <button
                    type="button"
                    onClick={() =>
                      downloadFlashDriveKit({
                        brandName: siteContent.brandName,
                        liveAppUrl: window.location.origin,
                        storeEmail: siteContent.storeEmailAddress,
                        shippingPolicySummary: siteContent.shippingPolicySummary,
                        returnsPolicySummary: siteContent.returnsPolicySummary,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#C9A96E]/60 text-[#F7F2E7] bg-[#101C2E] rounded-sm hover:bg-[#1A2B45] transition-colors cursor-pointer"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                    <span>Save USB Kit (.html)</span>
                  </button>
                </div>
              </div>
            </section>

            {/* House Programs / Craftsmanship */}
            <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-20 border-t border-[#D4D8E2]">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#846427]">01. Flexible Collecting</p>
                  <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                    Interest-Free Layaway
                  </h3>
                  <p className="text-sm text-[#4A576B] leading-relaxed">
                    Hold small-batch leather totes, stoneware sets, or linens with 25% down and split the balance across four scheduled installments.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('layaway')}
                    className="text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                  >
                    Calculate a plan
                  </button>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#846427]">02. Member Privileges</p>
                  <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                    Rewards Card & Linked Apps
                  </h3>
                  <p className="text-sm text-[#4A576B] leading-relaxed">
                    Earn points on every purchase, choose opt-in deals and early kiln previews, link Facebook or YouTube Premium, and redeem bag credits anytime.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('rewards')}
                    className="text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                  >
                    View your card
                  </button>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#846427]">03. Online Boutique & Gifting</p>
                  <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                    Gift Shop, E-Gift Cards & Care
                  </h3>
                  <p className="text-sm text-[#4A576B] leading-relaxed">
                    Order luxury apparel, home decor, and gift suites with signature wrapping, instant e-gift cards, virtual styling, insured doorstep shipping, and 30-day exchanges.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('gifts')}
                    className="text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                  >
                    Visit Gift Shop & Client Care
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'catalog' && (
          <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
              <div>
                <p className="text-xs font-medium text-[#846427] mb-2">
                  {siteContent.catalogEyebrow}
                </p>
                <h1 className="font-display text-3xl md:text-5xl font-medium text-[#0D1829]">
                  {siteContent.catalogHeading}
                </h1>
                <button
                  type="button"
                  onClick={() => navigate('gifts')}
                  className="mt-2 text-xs font-medium text-[#846427] border-b border-[#846427]/60 pb-0.5 hover:text-[#10233F] cursor-pointer"
                >
                  Looking for E-Gift Cards, Virtual Styling, or Returns? Visit Gift Shop & Client Care →
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="w-4 h-4 text-[#4A576B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="catalog-search" className="sr-only">
                    Search products
                  </label>
                  <input
                    id="catalog-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search candles, linen, totes..."
                    className="w-full bg-white border border-[#D4D8E2] rounded-sm pl-9 pr-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  className="bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                >
                  <option value="featured">Featured order</option>
                  <option value="price-asc">Price: Low to high</option>
                  <option value="price-desc">Price: High to low</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category && !showSavedOnly;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setShowSavedOnly(false);
                      setSelectedCategory(category);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                        : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={showSavedOnly}
                onClick={() => setShowSavedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                  showSavedOnly
                    ? 'bg-[#080E17] text-[#DFC28B] border-[#C9A96E]'
                    : 'bg-white text-[#846427] border-[#C9A96E]/60 hover:bg-[#080E17] hover:text-[#DFC28B]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-[#DFC28B]' : ''}`}
                  aria-hidden="true"
                />
                Saved Favorites ({wishlistIds.length})
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-[#ECEEF2] border border-[#D4D8E2] rounded-sm p-12 text-center">
                <p className="font-display text-xl text-[#0D1829] mb-2">
                  No pieces matched your search
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setShowSavedOnly(false);
                    setSearchQuery('');
                  }}
                  className="mt-2 px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onInspect={(p, vId) => setInspectedProduct({ product: p, variantId: vId })}
                    onQuickAdd={handleAddToBag}
                    isSaved={wishlistIds.includes(product.id)}
                    onToggleSave={toggleWishlist}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'gifts' && (
          <GiftShopConciergeView
            siteContent={siteContent}
            products={allProducts}
            defaultName={firebaseUser?.displayName || ''}
            defaultEmail={firebaseUser?.email || ''}
            onInspectProduct={(p, vId) => setInspectedProduct({ product: p, variantId: vId })}
            onQuickAdd={handleAddToBag}
            onAddGiftCardToBag={handleAddGiftCardToBag}
            onSubmitCustomerEmail={handleSubmitCustomerEmail}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        )}

        {activeView === 'story' && (
          <LifeStoryView
            content={siteContent}
            isAdmin={isAdmin}
            onNavigate={navigate}
            onOpenOwnerEditor={openOwnerStudio}
          />
        )}

        {activeView === 'greeting' && (
          <StoreGreetingView
            content={siteContent}
            isAdmin={isAdmin}
            onSaveGreeting={handleSaveGreetingPatch}
            onUploadVideoFile={handleUploadGreetingVideo}
            onEmailVideoCopy={handleEmailOwnerVideo}
            feedback={sectionFeedback}
          />
        )}

        {activeView === 'careers' && (
          <CareersHiringView
            jobPostings={jobPostings}
            myApplications={jobApplications}
            preselectedJobId={preselectedJobId}
            user={firebaseUser ? auth.currentUser : null}
            brandName={siteContent.brandName}
            onSubmitApplication={handleSubmitJobApplication}
            onSignInGoogle={() => void handleGoogleSignIn()}
            onNavigate={navigate}
          />
        )}

        {activeView === 'phone' && (
          <StorePhoneKiosk
            businessPhone={businessConfig.businessPhone}
            storeEmailAddress={siteContent.storeEmailAddress}
            ivrGreeting={DEFAULT_PHONE_IVR_GREETING}
            myVoicemails={voicemails}
            user={firebaseUser ? auth.currentUser : null}
            brandName={siteContent.brandName}
            onSubmitVoicemail={handleSubmitVoicemail}
            onSignInGoogle={() => void handleGoogleSignIn()}
            onNavigate={navigate}
          />
        )}

        {(activeView === 'policies' || activeView === 'contact') && (
          <StorePoliciesAndContactView
            initialTab={activeView === 'contact' ? 'contact' : 'policies'}
            policies={SEED_POLICY_HANDBOOK}
            sharedStaffDocs={storeDocuments.filter((d) => d.sharedWithStaff)}
            storeEmailAddress={siteContent.storeEmailAddress}
            businessPhone={businessConfig.businessPhone}
            shippingPolicySummary={siteContent.shippingPolicySummary}
            returnsPolicySummary={siteContent.returnsPolicySummary}
            user={firebaseUser ? auth.currentUser : null}
            brandName={siteContent.brandName}
            onSendContactInquiry={handleSendContactInquiry}
            onSignInGoogle={() => void handleGoogleSignIn()}
            onNavigate={navigate}
          />
        )}

        {activeView === 'rewards' && (
          <RewardsView
            profile={profile}
            plans={MEMBERSHIP_PLANS}
            vouchers={REWARD_VOUCHERS}
            appliedVoucher={appliedVoucher}
            onSelectPlan={handleSelectPlan}
            onTogglePref={handleTogglePref}
            onRedeemVoucher={handleRedeemVoucher}
            feedback={sectionFeedback}
          />
        )}

        {activeView === 'customer-auth' && (
          <CustomerAuthView
            brandName={siteContent.brandName}
            isSignedIn={Boolean(firebaseUser)}
            userEmail={firebaseUser?.email || ''}
            userDisplayName={firebaseUser?.displayName || ''}
            subscription={customerSubscription}
            authBusy={authBusy || !authReady}
            authError={authError}
            gatedReason={authGateNotice}
            onGoogleCustomerSignUp={handleGoogleCustomerSignUp}
            onGoogleCustomerSignIn={handleGoogleCustomerSignIn}
            onUpdateSubscription={handleUpdateCustomerSubscription}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {activeView === 'employee-auth' && (
          <EmployeeAuthView
            brandName={siteContent.brandName}
            isSignedIn={Boolean(firebaseUser)}
            userEmail={firebaseUser?.email || ''}
            userDisplayName={firebaseUser?.displayName || ''}
            employeeRecord={employeeRecord}
            authBusy={authBusy || !authReady}
            authError={authError}
            onGoogleEmployeeSignUp={handleGoogleEmployeeSignUp}
            onGoogleEmployeeSignIn={handleGoogleEmployeeSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {activeView === 'employee-portal' &&
          (isActiveEmployee && employeeRecord ? (
            <EmployeeWorkspaceView
              brandName={siteContent.brandName}
              siteContent={siteContent}
              employee={employeeRecord}
              orders={orders}
              allProducts={allProducts}
              customProducts={customProducts}
              wholesaleOrders={wholesaleOrders}
              knowledgeNotes={knowledgeNotes}
              notifications={notifications}
              shifts={staffShifts}
              payrollEntries={payrollEntries}
              comments={storeComments}
              policies={SEED_POLICY_HANDBOOK}
              sharedStaffDocs={storeDocuments.filter((d) => d.sharedWithStaff)}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onImportWholesaleItem={handleImportWholesaleItem}
              onPlaceWholesalePo={handlePlaceWholesalePo}
              onRestockProduct={handleRestockProduct}
              onUpdateWholesaleOrderStatus={handleUpdateWholesaleOrderStatus}
              onSubmitDraftNote={handleAddKnowledgeNote}
              onUpdateMyProfile={handleUpdateEmployeeProfile}
              onMarkNotificationRead={handleMarkNotificationRead}
              onRequestTimeOff={handleRequestEmployeeTimeOff}
              onSubmitEmployeeComment={handleSubmitStoreComment}
              onSignOut={handleSignOut}
              onNavigate={navigate}
              onOpenAssistant={() => setAssistantOpen(true)}
            />
          ) : (
            <EmployeeAuthView
              brandName={siteContent.brandName}
              isSignedIn={Boolean(firebaseUser)}
              userEmail={firebaseUser?.email || ''}
              userDisplayName={firebaseUser?.displayName || ''}
              employeeRecord={employeeRecord}
              authBusy={authBusy || !authReady}
              authError={authError}
              onGoogleEmployeeSignUp={handleGoogleEmployeeSignUp}
              onGoogleEmployeeSignIn={handleGoogleEmployeeSignIn}
              onSignOut={handleSignOut}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'owner-auth' && (
          <OwnerAuthView
            brandName={siteContent.brandName}
            isSignedIn={Boolean(firebaseUser)}
            isOwnerAdmin={isOwnerAdmin}
            userEmail={firebaseUser?.email || ''}
            authBusy={authBusy || !authReady}
            authError={authError}
            onGoogleOwnerSignIn={handleGoogleOwnerSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {activeView === 'wife-auth' && (
          <WifeAuthView
            brandName={siteContent.brandName}
            isSignedIn={Boolean(firebaseUser)}
            isAuthorizedExecutive={isOwnerAdmin}
            userEmail={firebaseUser?.email || ''}
            userUid={firebaseUser?.uid || ''}
            userDisplayName={firebaseUser?.displayName || ''}
            authBusy={authBusy || !authReady}
            authError={authError}
            onGoogleWifeSignIn={handleGoogleWifeSignIn}
            onRequestWifeUnlock={handleRequestWifeUnlock}
            onGrantSelfOrTargetAdmin={isOwnerAdmin ? handleGrantAdminAccess : undefined}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {activeView === 'wife-portal' &&
          (isOwnerAdmin ? (
            <WifeExecutiveSanctuary
              diaryEntries={wifeDiary}
              notifications={notifications}
              onCreateDiaryEntry={handleCreateWifeDiaryEntry}
              onDeleteDiaryEntry={handleDeleteWifeDiaryEntry}
              onMarkNotificationRead={handleMarkNotificationRead}
              onOpenOwnerStudio={openOwnerStudio}
              onNavigate={navigate}
            />
          ) : (
            <WifeAuthView
              brandName={siteContent.brandName}
              isSignedIn={Boolean(firebaseUser)}
              isAuthorizedExecutive={false}
              userEmail={firebaseUser?.email || ''}
              userUid={firebaseUser?.uid || ''}
              userDisplayName={firebaseUser?.displayName || ''}
              authBusy={authBusy || !authReady}
              authError={authError}
              onGoogleWifeSignIn={handleGoogleWifeSignIn}
              onRequestWifeUnlock={handleRequestWifeUnlock}
              onSignOut={handleSignOut}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'lady-boss-auth' && (
          <LadyBossAuthView
            brandName={siteContent.brandName}
            isSignedIn={Boolean(firebaseUser)}
            isOwnerAdmin={isOwnerAdmin}
            userEmail={firebaseUser?.email || ''}
            authBusy={authBusy || !authReady}
            authError={authError}
            onGoogleBossSignIn={handleGoogleBossSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {activeView === 'lady-boss-portal' &&
          (isOwnerAdmin ? (
            <LadyBossCommandSuite
              brandName={siteContent.brandName}
              userEmail={firebaseUser?.email || 'godsgreatness2021@gmail.com'}
              onOpenOwnerStudio={openOwnerStudio}
              onNavigate={navigate}
              onPublishFloorStoryNote={handleCreateWifeDiaryEntry}
              floorStories={wifeDiary.filter(
                (entry) =>
                  entry.entryType === 'sneak_peek' ||
                  entry.moodTag.toLowerCase().includes('floor') ||
                  entry.moodTag.toLowerCase().includes('boss')
              )}
            />
          ) : (
            <LadyBossAuthView
              brandName={siteContent.brandName}
              isSignedIn={Boolean(firebaseUser)}
              isOwnerAdmin={false}
              userEmail={firebaseUser?.email || ''}
              authBusy={authBusy || !authReady}
              authError={authError}
              onGoogleBossSignIn={handleGoogleBossSignIn}
              onSignOut={handleSignOut}
              onNavigate={navigate}
            />
          ))}

        {activeView === 'wife-sanctuary' && (
          <>
            <div className="pt-8">
              <FoundingDayCounter
                foundingDateIso="2026-01-01T00:00:00"
                onOpenSanctuary={() => navigate('wife-auth')}
              />
            </div>
            <WifePublicGalleryAndChat diaryEntries={wifeDiary} onNavigate={navigate} />
          </>
        )}

        {activeView === 'layaway' && (
          <LayawayView
            products={allProducts}
            plans={layawayPlans}
            paymentMethods={paymentMethods}
            onStartLayaway={handleStartLayaway}
            onPayInstallment={handlePayInstallment}
            onManagePaymentMethods={() => navigate('account')}
            feedback={sectionFeedback}
          />
        )}

        {activeView === 'legal' && isOwnerAdmin && (
          <MissouriLegalHubView
            businessConfig={businessConfig}
            storeEmailAddress={siteContent.storeEmailAddress}
            onSaveBusinessConfig={handleSaveBusinessConfig}
            onLogFundingOrFilingNote={handleLogComm}
            onNavigate={navigate}
          />
        )}

        {activeView === 'lawyers' && isOwnerAdmin && (
          <LawyerLookupView
            defaultName={firebaseUser?.displayName || profile.displayName}
            defaultEmail={firebaseUser?.email || ''}
            storeEmailAddress={siteContent.storeEmailAddress}
            onLogLegalContact={handleLogComm}
            onNavigate={navigate}
          />
        )}

        {(activeView === 'community' || activeView === 'journal') && (
          <CommunityView
            initialTab={activeView === 'journal' ? 'journal' : communityInitialTab}
            events={events}
            rsvps={rsvps}
            onRsvpEvent={handleRsvpEvent}
            giveawayEntry={giveawayEntry}
            planId={profile.planId}
            onEnterGiveaway={handleEnterGiveaway}
            blogPosts={blogPosts}
            comments={storeComments}
            products={allProducts}
            isSignedIn={Boolean(firebaseUser)}
            isOwnerOrStaff={isOwnerAdmin || isActiveEmployee}
            defaultAuthorName={firebaseUser?.displayName || profile.displayName}
            onSubmitComment={handleSubmitStoreComment}
            onCreateEvent={isOwnerAdmin ? handleCreateEvent : undefined}
            onRequireSignIn={() => navigate('customer-auth')}
            feedback={sectionFeedback}
          />
        )}

        {(activeView === 'account' || activeView === 'owner-studio') && (
          <AccountView
            portalOnly={activeView === 'owner-studio' && isOwnerAdmin ? 'owner' : 'customer'}
            isSignedIn={Boolean(firebaseUser)}
            isAdmin={isOwnerAdmin}
            profile={profile}
            customerSubscription={customerSubscription}
            authBusy={authBusy || !authReady}
            authError={authError}
            onGoogleSignIn={handleGoogleSignIn}
            onSignOut={handleSignOut}
            orders={orders}
            layawayPlans={layawayPlans}
            giveawayEntry={giveawayEntry}
            knowledgeNotes={knowledgeNotes}
            linkedApps={linkedApps}
            paymentMethods={paymentMethods}
            paymentStatus={paymentStatus}
            onSavePaymentMethod={handleSavePaymentMethod}
            onSetDefaultPaymentMethod={handleSetDefaultPaymentMethod}
            onDeletePaymentMethod={handleDeletePaymentMethod}
            onStartStripeSetup={handleStartStripeSetup}
            onSaveLinkedApp={handleSaveLinkedApp}
            onRemoveLinkedApp={handleRemoveLinkedApp}
            onNavigate={navigate}
            siteContent={siteContent}
            allProducts={allProducts}
            customProducts={customProducts}
            ledgerEntries={ledgerEntries}
            businessConfig={businessConfig}
            commsLog={commsLog}
            storeEmails={storeEmails}
            autopilotLogs={autopilotLogs}
            onSaveSiteContent={handleSaveSiteContent}
            onApplyAutopilotPlan={handleApplyAutopilotPlan}
            onCreateStoreEmail={handleCreateStoreEmail}
            onUpdateStoreEmail={handleUpdateStoreEmail}
            onDeleteStoreEmail={handleDeleteStoreEmail}
            onAddStoreProduct={handleAddStoreProduct}
            onDeleteStoreProduct={handleDeleteStoreProduct}
            onImportWholesaleItem={handleImportWholesaleItem}
            onPlaceWholesalePo={handlePlaceWholesalePo}
            wholesaleOrders={wholesaleOrders}
            onRestockProduct={handleRestockProduct}
            onUpdateWholesaleOrderStatus={handleUpdateWholesaleOrderStatus}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onAddLedgerEntry={handleAddLedgerEntry}
            onToggleLedgerStatus={handleToggleLedgerStatus}
            onSaveBusinessConfig={handleSaveBusinessConfig}
            onLogComm={handleLogComm}
            onToggleCommStatus={handleToggleCommStatus}
            onJumpToGreeting={() => navigate('greeting')}
            onPublishPost={handlePublishPost}
            onCreateEvent={handleCreateEvent}
            onApproveNote={handleApproveNote}
            onDeleteNote={handleDeleteNote}
            allCustomerSubscriptions={allCustomerSubscriptions}
            allEmployees={allEmployees}
            onUpdateCustomerSubStatus={handleUpdateCustomerSubStatus}
            onUpdateCustomerSubPlan={handleUpdateCustomerSubPlan}
            onDeleteCustomerSub={handleDeleteCustomerSub}
            onUpdateEmployeeAccess={handleUpdateEmployeeAccess}
            onDeleteEmployee={handleDeleteEmployee}
            savedProducts={savedProducts}
            onQuickAddProduct={handleAddToBag}
            onToggleSaveProduct={toggleWishlist}
            onOpenAssistant={() => setAssistantOpen(true)}
            notifications={notifications}
            notificationPrefs={notificationPrefs}
            onSaveNotificationPrefs={handleSaveNotificationPrefs}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            onDeleteNotification={handleDeleteNotification}
            onSendBroadcastNotice={createStoreNotification}
            shifts={staffShifts}
            payrollEntries={payrollEntries}
            onCreateShift={handleCreateShift}
            onUpdateShiftStatus={handleUpdateShiftStatus}
            onDeleteShift={handleDeleteShift}
            onCreatePayrollEntry={handleCreatePayrollEntry}
            onMarkPayrollPaid={handleMarkPayrollPaid}
            comments={storeComments}
            onApproveComment={handleApproveStoreComment}
            onReplyComment={handleReplyStoreComment}
            onDeleteComment={handleDeleteStoreComment}
            jobPostings={jobPostings}
            jobApplications={jobApplications}
            storeDocuments={storeDocuments}
            voicemails={voicemails}
            onSaveJobPosting={handleSaveJobPosting}
            onUpdateJobStatus={handleUpdateJobStatus}
            onUpdateJobApplication={handleUpdateJobApplication}
            onUpdateVoicemail={handleUpdateVoicemail}
            onCreateStoreDocument={handleCreateStoreDocument}
            onUpdateStoreDocument={handleUpdateStoreDocument}
            onDeleteStoreDocument={handleDeleteStoreDocument}
            onOpenPublicCareers={(jobId) => {
              setPreselectedJobId(jobId || null);
              navigate('careers');
            }}
            onEmailOwnerVideo={handleEmailOwnerVideo}
            onDispatchManagerKit={handleDispatchManagerKit}
            onGrantAdminAccess={handleGrantAdminAccess}
            feedback={sectionFeedback}
          />
        )}
      </main>

      <Footer
        footerTitle={siteContent.footerTitle}
        footerSubtitle={siteContent.footerSubtitle}
        storeEmailAddress={siteContent.storeEmailAddress}
        onNavigate={navigate}
        onSubscribe={handleSubscribe}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      {/* Subtle toast feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#080E17] text-[#F7F2E7] text-xs font-medium rounded-sm border border-[#C9A96E]/45"
        >
          {toast}
        </div>
      )}

      {/* Subtle offline connectivity notice */}
      <OfflineIndicator />

      <ProductDrawer
        product={inspectedProduct?.product ?? null}
        initialVariantId={inspectedProduct?.variantId}
        onClose={() => setInspectedProduct(null)}
        onAddToBag={handleAddToBag}
        onStartLayaway={(p, vId, count) => {
          void handleStartLayaway(p, vId, count);
        }}
      />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        appliedVoucher={appliedVoucher}
        onClearVoucher={() => setAppliedVoucher(null)}
        planId={profile.planId}
        defaultName={firebaseUser?.displayName || ''}
        defaultEmail={firebaseUser?.email || ''}
        paymentMethods={paymentMethods}
        paymentStatus={paymentStatus}
        onSavePaymentMethod={handleSavePaymentMethod}
        onStartStripeCheckout={handleStartStripeCheckout}
        onCheckout={handleCheckout}
        onGoToRewards={() => navigate('rewards')}
        onManagePaymentMethods={() => navigate('account')}
      />

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        siteContent={siteContent}
        knowledgeNotes={knowledgeNotes}
        onAddKnowledgeNote={handleAddKnowledgeNote}
        memberName={profile.displayName}
        memberTier={memberTier.name}
        memberPoints={profile.points}
        planId={profile.planId}
      />

      {brochureModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#080E17]/75 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Website Brochure Video & Operations Guide"
          onClick={() => setBrochureModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#F7F7F9] border border-[#C9A96E]/50 rounded-sm p-5 md:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#D4D8E2] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427]">
                  Interactive Store Overview & Video Academy
                </p>
                <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                  What The Lynelle Collection Is, Does & How It Runs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBrochureModalOpen(false)}
                aria-label="Close brochure video"
                className="w-9 h-9 inline-flex items-center justify-center border border-[#D4D8E2] bg-white rounded-sm hover:bg-[#ECEEF2] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <OperationsHandOffGuide
              siteContent={siteContent}
              initialChannel="brochure"
              onOpenAssistant={() => {
                setBrochureModalOpen(false);
                setAssistantOpen(true);
              }}
              onEmailOwnerVideo={handleEmailOwnerVideo}
              onDispatchManagerKit={handleDispatchManagerKit}
              onNavigate={(v) => {
                setBrochureModalOpen(false);
                navigate(v);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
