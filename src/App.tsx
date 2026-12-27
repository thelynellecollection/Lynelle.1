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
import { Edit3, MessageCircle, Search } from 'lucide-react';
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
  DEFAULT_SITE_CONTENT,
  SEED_AUTOPILOT_LOGS,
  SEED_COMMS_LOG,
  SEED_LEDGER_ENTRIES,
  SEED_STORE_EMAILS,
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
  KnowledgeNote,
  LayawayPlan,
  LedgerEntry,
  LinkedAppRecord,
  MembershipPlanId,
  OrderRecord,
  PaymentBrand,
  PaymentMethodRecord,
  PaymentProvider,
  PaymentSystemStatus,
  Product,
  ProductCategory,
  RewardVoucher,
  ShippingAddress,
  SiteContent,
  SocialAppProvider,
  StoreEmail,
  StoreEmailCategory,
  UserProfile,
  ViewRoute,
  VoiceModelName,
  WholesaleCatalogItem,
} from './types';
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
import { LuxuryRadioPlayer } from './components/LuxuryRadioPlayer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MissouriLegalHubView } from './components/MissouriLegalHubView';
import { LawyerLookupView } from './components/LawyerLookupView';
import { CustomerAuthView } from './components/CustomerAuthView';
import { EmployeeAuthView } from './components/EmployeeAuthView';
import { EmployeeWorkspaceView } from './components/EmployeeWorkspaceView';
import { OwnerAuthView } from './components/OwnerAuthView';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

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
    return [...activeCustom, ...SEED_PRODUCTS];
  }, [customProducts]);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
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

    // Load public storefront CMS, custom products, and editorial data once
    const loadPublic = async () => {
      try {
        const [siteSnap, customProdSnap, postsSnap, eventsSnap, notesSnap] = await Promise.all([
          getDoc(doc(db, 'siteContent', 'main')),
          getDocs(query(collection(db, 'storeProducts'), limit(40))),
          getDocs(query(collection(db, 'blogPosts'), limit(20))),
          getDocs(query(collection(db, 'events'), limit(20))),
          getDocs(
            query(collection(db, 'knowledgeNotes'), where('approved', '==', true), limit(25))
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
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        let resolvedRole: UserProfile['role'] = userIsOwner ? 'admin' : 'customer';

        if (snap.exists()) {
          const data = snap.data();
          resolvedRole = (data.role as UserProfile['role']) || resolvedRole;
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

        if (effectiveEmployee && !effectiveOwner) {
          try {
            const staffNotesSnap = await getDocs(query(collection(db, 'knowledgeNotes'), limit(35)));
            if (!staffNotesSnap.empty) {
              setKnowledgeNotes(staffNotesSnap.docs.map((d) => d.data() as KnowledgeNote));
            }
          } catch {
            // Keep existing approved notes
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
          ] = await Promise.all([
            getDocs(query(collection(db, 'ledgerEntries'), limit(50))),
            getDoc(doc(db, 'businessConfig', 'main')),
            getDocs(query(collection(db, 'commsLog'), limit(40))),
            getDocs(query(collection(db, 'storeEmails'), limit(50))),
            getDocs(query(collection(db, 'autopilotLogs'), limit(30))),
            getDocs(query(collection(db, 'customerSubscriptions'), limit(100))),
            getDocs(query(collection(db, 'employees'), limit(100))),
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
      const searchMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    return list;
  }, [allProducts, selectedCategory, searchQuery, sortBy]);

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
        const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
        if (userSnap.exists() && userSnap.data().role === 'admin') {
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
    const docData = {
      id: productId,
      ...input,
      active: true,
    };
    if (isAdmin) {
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
    flashToast(`Added "${input.title}" to your store catalog.`);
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
    const alreadyImported = customProducts.some((p) => p.sku === item.sku);
    if (!alreadyImported) {
      await handleImportWholesaleItem(item, retailPrice, quantity);
    }
    const poTotal = Math.round(quantity * item.wholesaleCost * 100) / 100;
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
    flashToast(`Wholesale PO created for ${quantity}× ${item.title}.`);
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

  const memberTier = getMemberTier(profile.points);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F9] text-[#0D1829]">
      <Header
        brandName={siteContent.brandName}
        activeView={activeView}
        onNavigate={navigate}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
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
                  />
                ))}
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
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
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
            feedback={sectionFeedback}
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
              employee={employeeRecord}
              orders={orders}
              knowledgeNotes={knowledgeNotes}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onSubmitDraftNote={handleAddKnowledgeNote}
              onUpdateMyProfile={handleUpdateEmployeeProfile}
              onSignOut={handleSignOut}
              onNavigate={navigate}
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
            initialTab={activeView === 'journal' ? 'journal' : 'events'}
            events={events}
            rsvps={rsvps}
            onRsvpEvent={handleRsvpEvent}
            giveawayEntry={giveawayEntry}
            planId={profile.planId}
            onEnterGiveaway={handleEnterGiveaway}
            blogPosts={blogPosts}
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

      {/* Free Luxurious Ambient Salon Radio Player */}
      <LuxuryRadioPlayer />

      {/* Subtle offline connectivity notice */}
      <OfflineIndicator />

      {activeView !== 'employee-auth' &&
        activeView !== 'employee-portal' &&
        activeView !== 'owner-auth' && (
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            aria-label="Open 24-hour voice AI assistant"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 bg-[#080E17] text-[#F7F2E7] text-xs font-medium rounded-sm border border-[#C9A96E]/60 hover:bg-[#10233F] transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
            <span>Ask {siteContent.assistantName.split(' ')[0] || 'Lynelle'}</span>
          </button>
        )}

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
    </div>
  );
}

export default App;
