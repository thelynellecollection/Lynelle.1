import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  CalendarClock,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Gift,
  Heart,
  LogOut,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Square,
  Video,
} from 'lucide-react';
import type {
  AutopilotLog,
  AutopilotPlan,
  BlogPost,
  BusinessConfig,
  CommsLogItem,
  CommunityEvent,
  CustomerSubscriptionRecord,
  CustomerSubscriptionStatus,
  EmployeeAccountRecord,
  GiveawayEntry,
  JobAdStatus,
  JobApplicationRecord,
  JobPostingRecord,
  KnowledgeNote,
  LayawayPlan,
  LedgerEntry,
  LinkedAppRecord,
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
  ShiftApprovalStatus,
  SiteContent,
  SocialAppProvider,
  StaffShiftRecord,
  StoreCommentRecord,
  StoreDocumentRecord,
  StoreEmail,
  StoreNotification,
  UserProfile,
  ViewRoute,
  VoicemailRecord,
  WholesaleCatalogItem,
  WholesaleOrderRecord,
} from '../types';
import { formatCurrency } from '../utils/commerce';
import { ConnectedAppsPanel } from './ConnectedAppsPanel';
import { PaymentMethodsPanel } from './PaymentMethodsPanel';
import { MissouriLegalHubView } from './MissouriLegalHubView';
import { PWAInstallButton } from './PWAInstallButton';
import { OwnerSiteEditor } from './owner/OwnerSiteEditor';
import { WholesalerMarketplace } from './owner/WholesalerMarketplace';
import { BusinessBooksPanel } from './owner/BusinessBooksPanel';
import { OwnerPhoneCommsDesk } from './owner/OwnerPhoneCommsDesk';
import { OwnerAutopilotDesk } from './owner/OwnerAutopilotDesk';
import { OwnerStoreEmailDesk } from './owner/OwnerStoreEmailDesk';
import { TeamAndSubscribersPanel } from './owner/TeamAndSubscribersPanel';
import { OwnerNotificationsDesk } from './owner/OwnerNotificationsDesk';
import { StaffSchedulePayrollPanel } from './owner/StaffSchedulePayrollPanel';
import { LiveBusinessChecklist } from './owner/LiveBusinessChecklist';
import { OwnerHiringCenter } from './owner/OwnerHiringCenter';
import { StoreFilesCabinet } from './owner/StoreFilesCabinet';
import { OwnerSettingsAndAllAccessHub } from './owner/OwnerSettingsAndAllAccessHub';
import { PersonalAiCompanionPanel } from './owner/PersonalAiCompanionPanel';
import { MailedCouponBookStudio } from './owner/MailedCouponBookStudio';
import { BenefitsAndInsuranceHub } from './owner/BenefitsAndInsuranceHub';
import { OperationsHandOffGuide } from './OperationsHandOffGuide';
import { StoreCommentsSection } from './StoreCommentsSection';
import { ProgramsAndEventsPlanner } from './ProgramsAndEventsPlanner';

interface AccountViewProps {
  portalOnly: 'customer' | 'owner';
  isSignedIn: boolean;
  isAdmin: boolean;
  profile: UserProfile;
  customerSubscription: CustomerSubscriptionRecord | null;
  authBusy: boolean;
  authError: string;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  orders: OrderRecord[];
  layawayPlans: LayawayPlan[];
  giveawayEntry: GiveawayEntry | null;
  knowledgeNotes: KnowledgeNote[];
  linkedApps: LinkedAppRecord[];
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
  onSetDefaultPaymentMethod: (methodId: string) => Promise<void>;
  onDeletePaymentMethod: (methodId: string) => Promise<void>;
  onStartStripeSetup: () => Promise<string | null>;
  onSaveLinkedApp: (input: {
    provider: SocialAppProvider;
    handleOrUrl: string;
    membershipNote: string;
    oauthVerified: boolean;
  }) => Promise<void>;
  onRemoveLinkedApp: (provider: SocialAppProvider) => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
  // Owner Business OS props
  siteContent: SiteContent;
  allProducts: Product[];
  customProducts: Product[];
  ledgerEntries: LedgerEntry[];
  businessConfig: BusinessConfig;
  commsLog: CommsLogItem[];
  storeEmails: StoreEmail[];
  autopilotLogs: AutopilotLog[];
  onSaveSiteContent: (next: SiteContent) => Promise<void>;
  onApplyAutopilotPlan: (
    directive: string,
    plan: AutopilotPlan,
    applied: boolean
  ) => Promise<void>;
  onCreateStoreEmail: (email: Omit<StoreEmail, 'id'>) => Promise<void>;
  onUpdateStoreEmail: (
    emailId: string,
    patch: Partial<Pick<StoreEmail, 'folder' | 'read'>>
  ) => Promise<void>;
  onDeleteStoreEmail: (emailId: string) => Promise<void>;
  onAddStoreProduct: (input: {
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
  }) => Promise<void>;
  onDeleteStoreProduct: (productId: string) => Promise<void>;
  onImportWholesaleItem: (
    item: WholesaleCatalogItem,
    retailPrice: number,
    initialStock: number
  ) => Promise<void>;
  onPlaceWholesalePo: (
    item: WholesaleCatalogItem,
    quantity: number,
    retailPrice: number
  ) => Promise<void>;
  wholesaleOrders: WholesaleOrderRecord[];
  onRestockProduct: (productId: string, addUnits: number) => Promise<void>;
  onUpdateWholesaleOrderStatus: (
    poId: string,
    status: WholesaleOrderRecord['status']
  ) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  onAddLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'ownerId'>) => Promise<void>;
  onToggleLedgerStatus: (entry: LedgerEntry) => Promise<void>;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
  onLogComm: (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => Promise<void>;
  onToggleCommStatus: (item: CommsLogItem) => Promise<void>;
  onJumpToGreeting: () => void;
  // Editorial / AI props
  onPublishPost: (
    post: Omit<BlogPost, 'id' | 'authorId' | 'authorName' | 'publishedAt' | 'readTime'>
  ) => Promise<void>;
  onCreateEvent: (event: Omit<CommunityEvent, 'id' | 'authorId'>) => Promise<void>;
  onApproveNote: (noteId: string) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  allCustomerSubscriptions: CustomerSubscriptionRecord[];
  allEmployees: EmployeeAccountRecord[];
  onUpdateCustomerSubStatus: (
    uid: string,
    status: CustomerSubscriptionStatus
  ) => Promise<void>;
  onUpdateCustomerSubPlan: (
    uid: string,
    planId: CustomerSubscriptionRecord['planId']
  ) => Promise<void>;
  onDeleteCustomerSub: (uid: string) => Promise<void>;
  onUpdateEmployeeAccess: (
    uid: string,
    patch: Partial<Pick<EmployeeAccountRecord, 'status' | 'accessTier' | 'ownerNote'>>
  ) => Promise<void>;
  onDeleteEmployee: (uid: string) => Promise<void>;
  savedProducts: Product[];
  onQuickAddProduct: (product: Product, variantId: string) => void;
  onToggleSaveProduct: (productId: string) => void;
  onOpenAssistant: () => void;
  // Notifications, Staff Calendar/Payroll & Comments
  notifications: StoreNotification[];
  notificationPrefs: NotificationPreferences;
  onSaveNotificationPrefs: (next: NotificationPreferences) => void;
  onMarkNotificationRead: (notifId: string) => Promise<void>;
  onMarkAllNotificationsRead: () => Promise<void>;
  onDeleteNotification: (notifId: string) => Promise<void>;
  onSendBroadcastNotice: (input: {
    recipientRole: 'owner' | 'all_staff';
    category: NotificationCategory;
    title: string;
    message: string;
    targetTab: string;
  }) => Promise<void>;
  shifts: StaffShiftRecord[];
  payrollEntries: PayrollEntryRecord[];
  onCreateShift: (shift: Omit<StaffShiftRecord, 'id' | 'createdAtLabel'>) => Promise<void>;
  onUpdateShiftStatus: (shiftId: string, approvalStatus: ShiftApprovalStatus) => Promise<void>;
  onDeleteShift: (shiftId: string) => Promise<void>;
  onCreatePayrollEntry: (entry: Omit<PayrollEntryRecord, 'id'>) => Promise<void>;
  onMarkPayrollPaid: (payId: string) => Promise<void>;
  comments: StoreCommentRecord[];
  onApproveComment: (commentId: string, approved: boolean) => Promise<void>;
  onReplyComment: (commentId: string, reply: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  // Hiring, Files, Voicemails, Videos & Kits
  jobPostings: JobPostingRecord[];
  jobApplications: JobApplicationRecord[];
  storeDocuments: StoreDocumentRecord[];
  voicemails: VoicemailRecord[];
  onSaveJobPosting: (job: Omit<JobPostingRecord, 'createdAtLabel'>) => Promise<void>;
  onUpdateJobStatus: (job: JobPostingRecord, status: JobAdStatus) => Promise<void>;
  onUpdateJobApplication: (
    appId: string,
    patch: Partial<Pick<JobApplicationRecord, 'stage' | 'ownerNotes' | 'hiredAccessTier'>>
  ) => Promise<void>;
  onUpdateVoicemail: (
    vmId: string,
    patch: Partial<Pick<VoicemailRecord, 'status' | 'ownerNotes' | 'urgency'>>
  ) => Promise<void>;
  onCreateStoreDocument: (
    docData: Omit<StoreDocumentRecord, 'id' | 'ownerId' | 'createdAtLabel'>
  ) => Promise<void>;
  onUpdateStoreDocument: (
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
  ) => Promise<void>;
  onDeleteStoreDocument: (docId: string) => Promise<void>;
  onOpenPublicCareers: (jobId?: string) => void;
  onEmailOwnerVideo: (input: {
    recipientEmail: string;
    videoUrl: string;
    topicTitle: string;
    note: string;
  }) => Promise<void>;
  onDispatchManagerKit: (input: {
    managerName: string;
    storeLocation: string;
    partnerCompany: string;
    shippingAddress: string;
    includeUsb: boolean;
  }) => Promise<void>;
  onGrantAdminAccess?: (uid: string, displayName: string, email: string) => Promise<void>;
  feedback: string;
}

type OwnerTab =
  | 'overview'
  | 'hiring'
  | 'files'
  | 'comms'
  | 'assistant'
  | 'coupons'
  | 'benefits'
  | 'settings'
  | 'notifications'
  | 'access'
  | 'schedule_payroll'
  | 'autopilot'
  | 'email'
  | 'site'
  | 'wholesale'
  | 'guide'
  | 'books'
  | 'missouri'
  | 'editorial';

const OWNER_LAUNCH_STEPS: Array<{
  id: string;
  title: string;
  description: string;
  tab: OwnerTab;
  ctaLabel: string;
}> = [
  {
    id: 'branding',
    title: 'Customize Welcome Text & Greeting',
    description: 'Polish your homepage headline, dedication note, and welcome video message.',
    tab: 'site',
    ctaLabel: 'Open Site Editor',
  },
  {
    id: 'products',
    title: 'Review Inventory & Wholesale Catalog',
    description: 'Add original house pieces or import wholesale products with custom retail pricing.',
    tab: 'wholesale',
    ctaLabel: 'Open Wholesale',
  },
  {
    id: 'email',
    title: 'Verify Store Email & Client Policies',
    description: 'Confirm your official contact address, signature, shipping, and return summary.',
    tab: 'email',
    ctaLabel: 'Open Store Email',
  },
  {
    id: 'team',
    title: 'Approve Staff & Manage Subscribers',
    description: 'Review pending employee requests and approve VIP Collector or Patron tiers.',
    tab: 'access',
    ctaLabel: 'Team & Subscribers',
  },
  {
    id: 'taxes',
    title: 'Set Missouri Tax Rate, Books & Legal',
    description: 'Confirm your Missouri tax reserve rate, filing checklist, and order ledger.',
    tab: 'missouri',
    ctaLabel: 'Missouri Legal',
  },
  {
    id: 'autopilot',
    title: 'Preview AI Voice Concierge & Autopilot',
    description: 'Check how Lynelle greets callers 24/7 and drafts seasonal campaigns.',
    tab: 'autopilot',
    ctaLabel: 'Open Autopilot',
  },
];

const LAUNCH_STORAGE_KEY = 'ssw_owner_launch_checklist_v1';

export function AccountView({
  portalOnly,
  isSignedIn,
  isAdmin,
  profile,
  customerSubscription,
  authBusy,
  authError,
  onGoogleSignIn,
  onSignOut,
  orders,
  layawayPlans,
  giveawayEntry,
  knowledgeNotes,
  linkedApps,
  paymentMethods,
  paymentStatus,
  onSavePaymentMethod,
  onSetDefaultPaymentMethod,
  onDeletePaymentMethod,
  onStartStripeSetup,
  onSaveLinkedApp,
  onRemoveLinkedApp,
  onNavigate,
  siteContent,
  allProducts,
  customProducts,
  ledgerEntries,
  businessConfig,
  commsLog,
  storeEmails,
  autopilotLogs,
  onSaveSiteContent,
  onApplyAutopilotPlan,
  onCreateStoreEmail,
  onUpdateStoreEmail,
  onDeleteStoreEmail,
  onAddStoreProduct,
  onDeleteStoreProduct,
  onImportWholesaleItem,
  onPlaceWholesalePo,
  wholesaleOrders,
  onRestockProduct,
  onUpdateWholesaleOrderStatus,
  onUpdateOrderStatus,
  onAddLedgerEntry,
  onToggleLedgerStatus,
  onSaveBusinessConfig,
  onLogComm,
  onToggleCommStatus,
  onJumpToGreeting,
  onPublishPost,
  onCreateEvent,
  onApproveNote,
  onDeleteNote,
  allCustomerSubscriptions,
  allEmployees,
  onUpdateCustomerSubStatus,
  onUpdateCustomerSubPlan,
  onDeleteCustomerSub,
  onUpdateEmployeeAccess,
  onDeleteEmployee,
  savedProducts,
  onQuickAddProduct,
  onToggleSaveProduct,
  onOpenAssistant,
  notifications,
  notificationPrefs,
  onSaveNotificationPrefs,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onDeleteNotification,
  onSendBroadcastNotice,
  shifts,
  payrollEntries,
  onCreateShift,
  onUpdateShiftStatus,
  onDeleteShift,
  onCreatePayrollEntry,
  onMarkPayrollPaid,
  comments,
  onApproveComment,
  onReplyComment,
  onDeleteComment,
  jobPostings,
  jobApplications,
  storeDocuments,
  voicemails,
  onSaveJobPosting,
  onUpdateJobStatus,
  onUpdateJobApplication,
  onUpdateVoicemail,
  onCreateStoreDocument,
  onUpdateStoreDocument,
  onDeleteStoreDocument,
  onOpenPublicCareers,
  onEmailOwnerVideo,
  onDispatchManagerKit,
  onGrantAdminAccess,
  feedback,
}: AccountViewProps) {
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('overview');
  const [checklistOpen, setChecklistOpen] = useState(true);
  const [checkedLaunchIds, setCheckedLaunchIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(LAUNCH_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const pendingEmployeesCount = allEmployees.filter((e) => e.status === 'pending').length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const newVoicemailsCount = voicemails.filter((v) => v.status === 'new').length;
  const openApplicantsCount = jobApplications.filter(
    (a) => a.stage === 'new_applied' || a.stage === 'ai_interviewed'
  ).length;

  const jumpToOwnerTab = (rawTab: string) => {
    const aliasMap: Record<string, OwnerTab> = {
      team: 'access',
      payroll: 'schedule_payroll',
      catalog: 'wholesale',
      wholesaler: 'wholesale',
      academy: 'guide',
      cms: 'site',
      finance: 'books',
      legal: 'missouri',
      growth: 'missouri',
      comments: 'editorial',
      events: 'editorial',
      overview: 'overview',
      hiring: 'hiring',
      files: 'files',
      comms: 'comms',
      assistant: 'assistant',
      coupons: 'coupons',
      benefits: 'benefits',
      settings: 'settings',
      notifications: 'notifications',
      access: 'access',
      schedule_payroll: 'schedule_payroll',
      autopilot: 'autopilot',
      email: 'email',
      site: 'site',
      wholesale: 'wholesale',
      guide: 'guide',
      books: 'books',
      missouri: 'missouri',
      editorial: 'editorial',
    };
    setOwnerTab(aliasMap[rawTab] || 'overview');
  };

  const toggleLaunchStep = (stepId: string) => {
    setCheckedLaunchIds((prev) => {
      const next = prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId];
      try {
        window.localStorage.setItem(LAUNCH_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // Editorial blog & event composers
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('House Notes');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postBody, setPostBody] = useState('');

  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('Mar 14, 2027');
  const [eventTime, setEventTime] = useState('4:00 PM – 5:30 PM');
  const [eventLocation, setEventLocation] = useState('Flagship Studio');
  const [eventCategory, setEventCategory] = useState<CommunityEvent['category']>('Workshop');
  const [eventDesc, setEventDesc] = useState('');
  const [staffError, setStaffError] = useState('');

  const importedSkus = new Set(customProducts.map((p) => p.sku || '').filter(Boolean));

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setStaffError('');
    if (
      postTitle.trim().length < 3 ||
      postExcerpt.trim().length < 10 ||
      postBody.trim().length < 20
    ) {
      setStaffError(
        'Please complete title, short excerpt (10+ chars), and article body (20+ chars).'
      );
      return;
    }
    await onPublishPost({
      title: postTitle.trim(),
      category: postCategory.trim() || 'House Notes',
      excerpt: postExcerpt.trim(),
      body: postBody.trim(),
    });
    setPostTitle('');
    setPostExcerpt('');
    setPostBody('');
  };

  const handleAddEvent = async (e: FormEvent) => {
    e.preventDefault();
    setStaffError('');
    if (eventTitle.trim().length < 3 || eventDesc.trim().length < 10) {
      setStaffError('Please include an event title and brief description.');
      return;
    }
    await onCreateEvent({
      title: eventTitle.trim(),
      dateLabel: eventDate.trim(),
      timeLabel: eventTime.trim(),
      location: eventLocation.trim(),
      category: eventCategory,
      capacity: 24,
      description: eventDesc.trim(),
    });
    setEventTitle('');
    setEventDesc('');
  };

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.08em] text-[#846427] mb-2">
            {portalOnly === 'owner'
              ? 'Private Owner Business OS'
              : 'Subscribed Customer Account'}
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium text-[#0D1829] leading-tight">
            {portalOnly === 'owner'
              ? 'Owner Studio & Operations'
              : isSignedIn
              ? `Welcome, ${profile.displayName}`
              : 'Customer Member Account'}
          </h1>
          <p className="text-sm text-[#4A576B] mt-2 max-w-2xl">
            {portalOnly === 'owner'
              ? 'Approve employee sign-ups, manage Google customer subscribers, run AI Autopilot and Store Email, edit storefront content, source wholesalers, track books and taxes, and handle Missouri compliance.'
              : 'Manage your active Google subscription, order history, rewards card, vaulted payment methods, and linked Facebook or YouTube accounts.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <PWAInstallButton variant="compact" />
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign out
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void onGoogleSignIn()}
              className="px-5 py-2 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Continue with Google'}
            </button>
          )}
        </div>
      </div>

      {authError && (
        <p role="alert" className="text-sm text-[#9B2C2C]">
          {authError}
        </p>
      )}
      {feedback && (
        <p role="status" className="text-sm text-[#1D5C4B]">
          {feedback}
        </p>
      )}

      {portalOnly === 'customer' ? (
        <div className="space-y-10">
          <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {customerSubscription?.status === 'active'
                  ? `Active ${customerSubscription.planId.toUpperCase()} Google Subscription`
                  : isAdmin
                  ? 'Owner Preview of Customer Account'
                  : 'Google Member Subscription'}
              </p>
              <p className="text-xs text-[#CBD3DF]">
                {customerSubscription
                  ? `Verified Google account: ${customerSubscription.email} · Status: ${customerSubscription.status}`
                  : 'Manage or upgrade your Google member subscription plan anytime.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('customer-auth')}
              className="px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] shrink-0 cursor-pointer"
            >
              Manage Subscription
            </button>
          </div>

          {/* Quick Member Shortcuts */}
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-5">
            <p className="text-xs font-medium tracking-[0.08em] text-[#846427] mb-3">
              Quick Member Shortcuts
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Shop Catalog
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A576B]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gifts')}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Gift className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Gift Shop & E-Cards
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A576B]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('layaway')}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarClock className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Pay Layaway
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A576B]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rewards')}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Rewards & Vouchers
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4A576B]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium bg-[#080E17] border border-[#C9A96E]/50 text-[#F7F2E7] rounded-sm hover:bg-[#10233F] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  Ask Lynelle AI
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#0D1829] mb-3">
                  Order History
                </h2>
                {orders.length === 0 ? (
                  <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 text-sm text-[#4A576B]">
                    No completed orders yet. Items checked out from your shopping bag will appear here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white border border-[#D4D8E2] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs text-[#4A576B]">
                            {order.id} · {order.status} · {order.createdAtLabel}
                          </p>
                          <p className="text-sm font-medium text-[#0D1829] mt-0.5">
                            {order.summary}
                          </p>
                        </div>
                        <div className="sm:text-right tabular-nums shrink-0">
                          <p className="font-mono text-sm font-medium text-[#0D1829]">
                            {formatCurrency(order.total)}
                          </p>
                          <p className="text-xs text-[#846427]">+{order.pointsEarned} pts</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Member Summary
              </h2>
              <dl className="bg-white border border-[#D4D8E2] rounded-sm divide-y divide-[#ECEEF2] text-sm">
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Rewards card</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">{profile.cardNumber}</dd>
                </div>
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Points balance</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">
                    {profile.points.toLocaleString()} pts
                  </dd>
                </div>
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Active layaway plans</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">
                    {layawayPlans.filter((p) => p.status === 'active').length}
                  </dd>
                </div>
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Saved payment methods</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">
                    {paymentMethods.length} in vault
                  </dd>
                </div>
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Linked apps</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">
                    {linkedApps.length} connected
                  </dd>
                </div>
                <div className="p-4 flex justify-between">
                  <dt className="text-[#4A576B]">Giveaway entries</dt>
                  <dd className="font-mono text-[#0D1829] tabular-nums">
                    {giveawayEntry ? `${giveawayEntry.tickets} tickets` : 'Not entered'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#0D1829] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[#846427]" aria-hidden="true" />
                  Saved Favorites ({savedProducts.length})
                </h2>
                <p className="text-xs text-[#4A576B] mt-1">
                  Tap the heart icon on any piece in the boutique to bookmark it here for later.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="self-start sm:self-auto px-3.5 py-2 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>

            {savedProducts.length === 0 ? (
              <p className="text-sm text-[#4A576B] bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-5">
                No saved favorites yet. Tap Save on any candle, vessel, tote, or gift suite while browsing.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedProducts.map((item) => {
                  const defaultVariant = item.variants[0];
                  const price = item.basePrice + (defaultVariant?.priceDelta ?? 0);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 p-3.5 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm"
                    >
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-cover rounded-sm shrink-0 bg-[#ECEEF2]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#0D1829] truncate">{item.title}</p>
                        <p className="font-mono text-xs text-[#4A576B] tabular-nums">
                          {formatCurrency(price)} · {item.category}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onQuickAddProduct(item, defaultVariant?.id ?? 'standard')
                            }
                            className="px-2.5 py-1 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                          >
                            Add to bag
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSaveProduct(item.id)}
                            className="px-2.5 py-1 text-xs font-medium border border-[#D4D8E2] bg-white text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <PaymentMethodsPanel
            paymentMethods={paymentMethods}
            paymentStatus={paymentStatus}
            defaultCardholderName={profile.displayName === 'Guest Member' ? '' : profile.displayName}
            isSignedIn={isSignedIn}
            onSavePaymentMethod={async (input) => {
              await onSavePaymentMethod(input);
            }}
            onSetDefaultPaymentMethod={onSetDefaultPaymentMethod}
            onDeletePaymentMethod={onDeletePaymentMethod}
            onStartStripeSetup={onStartStripeSetup}
          />

          <ConnectedAppsPanel
            linkedApps={linkedApps}
            onSaveLinkedApp={onSaveLinkedApp}
            onRemoveLinkedApp={onRemoveLinkedApp}
          />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Owner Pre-Publish Quick-Start Launchpad */}
          <div className="bg-white border border-[#C9A96E]/60 rounded-sm overflow-hidden">
            <div className="bg-[#080E17] text-[#F7F2E7] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium tracking-[0.08em] text-[#DFC28B]">
                  Pre-Publish Launchpad · {checkedLaunchIds.length} of {OWNER_LAUNCH_STEPS.length}{' '}
                  Ready
                </p>
                <h2 className="font-display text-xl md:text-2xl font-medium text-[#F7F2E7] mt-0.5">
                  Owner Setup & Go-Live Checklist
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOwnerTab('guide')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#10233F] border border-[#C9A96E]/50 text-[#F7F2E7] rounded-sm hover:bg-[#19345B] cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  Tutorial Video & USB Kit
                </button>
                <button
                  type="button"
                  onClick={() => setChecklistOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#C9A96E]/50 text-[#DFC28B] rounded-sm hover:bg-[#10233F] cursor-pointer"
                >
                  {checklistOpen ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      Hide Checklist
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      Show Checklist
                    </>
                  )}
                </button>
              </div>
            </div>

            {checklistOpen && (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#F7F7F9]">
                {OWNER_LAUNCH_STEPS.map((step) => {
                  const done = checkedLaunchIds.includes(step.id);
                  return (
                    <div
                      key={step.id}
                      className={`p-4 rounded-sm border flex flex-col justify-between gap-3 transition-colors ${
                        done
                          ? 'bg-[#EEF5F1] border-[#1D5C4B]/40'
                          : 'bg-white border-[#D4D8E2]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleLaunchStep(step.id)}
                          aria-pressed={done}
                          aria-label={`Mark "${step.title}" ${done ? 'incomplete' : 'complete'}`}
                          className="mt-0.5 text-[#10233F] hover:text-[#846427] shrink-0 cursor-pointer"
                        >
                          {done ? (
                            <CheckSquare className="w-4 h-4 text-[#1D5C4B]" aria-hidden="true" />
                          ) : (
                            <Square className="w-4 h-4 text-[#4A576B]" aria-hidden="true" />
                          )}
                        </button>
                        <div className="space-y-1">
                          <p
                            className={`text-sm font-medium ${
                              done ? 'text-[#1D5C4B] line-through' : 'text-[#0D1829]'
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="text-xs text-[#4A576B] leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOwnerTab(step.tab)}
                        className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
                      >
                        {step.ctaLabel}
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {!isAdmin && (
            <div className="p-4 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#CBD3DF] leading-relaxed">
                <strong className="text-[#DFC28B]">Owner Sign-In Required for Live Publishing:</strong>{' '}
                Sign in with your verified owner Google account (<span className="font-mono">godsgreatness2021@gmail.com</span>) so changes to site text, wholesale products, books, taxes, and phone logs save permanently to your cloud database.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onGoogleSignIn()}
                className="px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] shrink-0 cursor-pointer"
              >
                Sign in as Owner
              </button>
            </div>
          )}

          {/* Owner Business OS Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#D4D8E2] pb-4">
            {(
              [
                ['overview', 'Live Business Checklist'],
                [
                  'hiring',
                  `Hiring, Ads & Interviews${
                    openApplicantsCount > 0 ? ` (${openApplicantsCount})` : ''
                  }`,
                ],
                [
                  'comms',
                  `Phone & Voicemail OS${newVoicemailsCount > 0 ? ` (${newVoicemailsCount})` : ''}`,
                ],
                ['files', `Store Files (${storeDocuments.length})`],
                ['assistant', 'My Personal AI (Voice & Feelings)'],
                ['coupons', 'Mailed Coupon Books'],
                ['benefits', 'Health Benefits & Insurance'],
                ['settings', 'Settings & All-Access Hub'],
                [
                  'notifications',
                  `Notifications${unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ''}`,
                ],
                [
                  'access',
                  `Team & Subscribers${
                    pendingEmployeesCount > 0 ? ` (${pendingEmployeesCount} pending)` : ''
                  }`,
                ],
                ['schedule_payroll', 'Schedule, Leave & Payroll'],
                ['autopilot', 'AI Autopilot & Voice'],
                [
                  'email',
                  `Store Email${
                    storeEmails.filter((e) => e.folder === 'inbox' && !e.read).length > 0
                      ? ` (${storeEmails.filter((e) => e.folder === 'inbox' && !e.read).length})`
                      : ''
                  }`,
                ],
                ['site', 'Site & Catalog Editor'],
                ['wholesale', 'Wholesale Sourcing'],
                ['guide', 'Videos, Manager Kits & Help'],
                ['books', 'Orders, Books & Taxes'],
                ['missouri', 'Missouri Legal, Loans & Schools'],
                ['editorial', 'Events Planner, Comments & Journal'],
              ] as Array<[OwnerTab, string]>
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setOwnerTab(tabKey)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                  ownerTab === tabKey
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {ownerTab === 'overview' && (
            <LiveBusinessChecklist
              businessConfig={businessConfig}
              employees={allEmployees}
              jobPostings={jobPostings}
              jobApplications={jobApplications}
              voicemails={voicemails}
              storeEmails={storeEmails}
              orders={orders}
              storeProducts={allProducts}
              staffShifts={shifts}
              payrollEntries={payrollEntries}
              storeDocuments={storeDocuments}
              notifications={notifications}
              lowStockThreshold={notificationPrefs.lowStockThreshold}
              onJumpToTab={jumpToOwnerTab}
              onSaveBusinessConfig={onSaveBusinessConfig}
            />
          )}

          {ownerTab === 'hiring' && (
            <OwnerHiringCenter
              jobPostings={jobPostings}
              jobApplications={jobApplications}
              brandName={siteContent.brandName}
              onSaveJobPosting={onSaveJobPosting}
              onUpdateJobStatus={onUpdateJobStatus}
              onUpdateApplication={onUpdateJobApplication}
              onOpenPublicCareers={onOpenPublicCareers}
              onOpenTeamTab={() => setOwnerTab('access')}
            />
          )}

          {ownerTab === 'files' && (
            <StoreFilesCabinet
              documents={storeDocuments}
              onCreateDocument={onCreateStoreDocument}
              onUpdateDocument={onUpdateStoreDocument}
              onDeleteDocument={onDeleteStoreDocument}
            />
          )}

          {ownerTab === 'assistant' && (
            <PersonalAiCompanionPanel
              siteContent={siteContent}
              isAdmin={isAdmin}
              onSaveSiteContent={onSaveSiteContent}
            />
          )}

          {ownerTab === 'coupons' && (
            <MailedCouponBookStudio
              brandName={siteContent.brandName}
              businessPhone={businessConfig.businessPhone}
              storeEmailAddress={siteContent.storeEmailAddress}
              onLogComm={onLogComm}
            />
          )}

          {ownerTab === 'benefits' && (
            <BenefitsAndInsuranceHub
              mode="owner"
              brandName={siteContent.brandName}
              payrollEntries={payrollEntries}
              storeDocuments={storeDocuments}
              onOpenStoreFiles={() => setOwnerTab('files')}
              onOpenPayroll={() => setOwnerTab('schedule_payroll')}
              onContactHr={() => onNavigate('contact')}
            />
          )}

          {ownerTab === 'settings' && (
            <OwnerSettingsAndAllAccessHub
              siteContent={siteContent}
              businessConfig={businessConfig}
              notifPrefs={notificationPrefs}
              onJumpToTab={jumpToOwnerTab}
              onNavigateView={onNavigate}
              onSaveNotifPrefs={onSaveNotificationPrefs}
              onSaveBusinessConfig={onSaveBusinessConfig}
            />
          )}

          {ownerTab === 'notifications' && (
            <OwnerNotificationsDesk
              notifications={notifications}
              preferences={notificationPrefs}
              storeEmailAddress={siteContent.storeEmailAddress}
              onSavePreferences={onSaveNotificationPrefs}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
              onDeleteNotification={onDeleteNotification}
              onSendBroadcastNotice={onSendBroadcastNotice}
              onJumpToTab={jumpToOwnerTab}
            />
          )}

          {ownerTab === 'schedule_payroll' && (
            <StaffSchedulePayrollPanel
              employees={allEmployees}
              shifts={shifts}
              payrollEntries={payrollEntries}
              onCreateShift={onCreateShift}
              onUpdateShiftStatus={onUpdateShiftStatus}
              onDeleteShift={onDeleteShift}
              onCreatePayrollEntry={onCreatePayrollEntry}
              onMarkPayrollPaid={onMarkPayrollPaid}
            />
          )}

          {ownerTab === 'access' && (
            <TeamAndSubscribersPanel
              customerSubscriptions={allCustomerSubscriptions}
              employees={allEmployees}
              onUpdateCustomerSubStatus={onUpdateCustomerSubStatus}
              onUpdateCustomerSubPlan={onUpdateCustomerSubPlan}
              onDeleteCustomerSub={onDeleteCustomerSub}
              onUpdateEmployeeAccess={onUpdateEmployeeAccess}
              onDeleteEmployee={onDeleteEmployee}
              onGrantAdminAccess={onGrantAdminAccess}
              onOpenHiringCenter={() => setOwnerTab('hiring')}
            />
          )}

          {ownerTab === 'autopilot' && (
            <OwnerAutopilotDesk
              siteContent={siteContent}
              allProducts={allProducts}
              storeEmails={storeEmails}
              autopilotLogs={autopilotLogs}
              isAdmin={isAdmin}
              onSaveSiteContent={onSaveSiteContent}
              onApplyAutopilotPlan={onApplyAutopilotPlan}
            />
          )}

          {ownerTab === 'email' && (
            <OwnerStoreEmailDesk
              siteContent={siteContent}
              emails={storeEmails}
              onSaveSiteContent={onSaveSiteContent}
              onCreateEmail={onCreateStoreEmail}
              onUpdateEmail={onUpdateStoreEmail}
              onDeleteEmail={onDeleteStoreEmail}
            />
          )}

          {ownerTab === 'site' && (
            <OwnerSiteEditor
              siteContent={siteContent}
              customProducts={customProducts}
              isAdmin={isAdmin}
              onSaveSiteContent={onSaveSiteContent}
              onAddStoreProduct={onAddStoreProduct}
              onDeleteStoreProduct={onDeleteStoreProduct}
              onJumpToGreeting={onJumpToGreeting}
            />
          )}

          {ownerTab === 'wholesale' && (
            <WholesalerMarketplace
              allProducts={allProducts}
              importedSkus={importedSkus}
              wholesaleOrders={wholesaleOrders}
              onImportToCatalog={onImportWholesaleItem}
              onPlaceWholesalePo={onPlaceWholesalePo}
              onRestockProduct={onRestockProduct}
              onUpdateWholesaleOrderStatus={onUpdateWholesaleOrderStatus}
            />
          )}

          {ownerTab === 'guide' && (
            <OperationsHandOffGuide
              siteContent={siteContent}
              initialChannel="owner"
              onOpenWholesalerTab={() => setOwnerTab('wholesale')}
              onOpenOwnerTab={jumpToOwnerTab}
              onOpenAssistant={onOpenAssistant}
              onNavigate={onNavigate}
              onEmailOwnerVideo={onEmailOwnerVideo}
              onDispatchManagerKit={onDispatchManagerKit}
            />
          )}

          {ownerTab === 'books' && (
            <BusinessBooksPanel
              orders={orders}
              layawayPlans={layawayPlans}
              ledgerEntries={ledgerEntries}
              businessConfig={businessConfig}
              paymentStatus={paymentStatus}
              onUpdateOrderStatus={onUpdateOrderStatus}
              onAddLedgerEntry={onAddLedgerEntry}
              onToggleLedgerStatus={onToggleLedgerStatus}
              onSaveBusinessConfig={onSaveBusinessConfig}
              onNavigate={onNavigate}
            />
          )}

          {ownerTab === 'missouri' && (
            <MissouriLegalHubView
              businessConfig={businessConfig}
              storeEmailAddress={siteContent.storeEmailAddress}
              onSaveBusinessConfig={onSaveBusinessConfig}
              onLogFundingOrFilingNote={onLogComm}
              onNavigate={onNavigate}
              embeddedInOwnerStudio
            />
          )}

          {ownerTab === 'comms' && (
            <OwnerPhoneCommsDesk
              businessConfig={businessConfig}
              commsLog={commsLog}
              voicemails={voicemails}
              onLogComm={onLogComm}
              onToggleCommStatus={onToggleCommStatus}
              onUpdateVoicemail={onUpdateVoicemail}
              onOpenPublicPhone={() => onNavigate('phone')}
              onSaveBusinessConfig={onSaveBusinessConfig}
            />
          )}

          {ownerTab === 'editorial' && (
            <div className="space-y-8">
              {staffError && (
                <p role="alert" className="text-xs text-[#9B2C2C]">
                  {staffError}
                </p>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <form
                  onSubmit={handlePublish}
                  className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
                >
                  <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                    Publish Journal Article
                  </h2>
                  <input
                    type="text"
                    aria-label="Article title"
                    placeholder="Article title"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    aria-label="Article category"
                    placeholder="Category (e.g., Craft & Care)"
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    aria-label="Article excerpt"
                    placeholder="Short excerpt for the listing card"
                    value={postExcerpt}
                    onChange={(e) => setPostExcerpt(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <textarea
                    rows={4}
                    aria-label="Article body"
                    placeholder="Write the full article..."
                    value={postBody}
                    onChange={(e) => setPostBody(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                  >
                    Publish article
                  </button>
                </form>

                <form
                  onSubmit={handleAddEvent}
                  className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
                >
                  <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                    Add Community Event
                  </h2>
                  <input
                    type="text"
                    aria-label="Event title"
                    placeholder="Event title"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="Event date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      aria-label="Event time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="Event location"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                    />
                    <select
                      aria-label="Event category"
                      value={eventCategory}
                      onChange={(e) =>
                        setEventCategory(e.target.value as CommunityEvent['category'])
                      }
                      className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Salon">Salon</option>
                      <option value="Member Preview">Member Preview</option>
                      <option value="Learning Circle">Learning Circle</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    aria-label="Event description"
                    placeholder="Brief description..."
                    value={eventDesc}
                    onChange={(e) => setEventDesc(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                  >
                    Add event
                  </button>
                </form>
              </div>

              <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
                <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                  AI Learning Library Review
                </h2>
                <div className="divide-y divide-[#ECEEF2]">
                  {knowledgeNotes.map((note) => (
                    <div
                      key={note.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="max-w-2xl">
                        <p className="text-xs text-[#4A576B]">
                          {note.topic} · {note.audience} ·{' '}
                          {note.approved ? 'Approved' : 'Pending approval'}
                        </p>
                        <p className="text-sm font-medium text-[#0D1829] mt-0.5">{note.title}</p>
                        <p className="text-xs text-[#4A576B] mt-1">{note.content}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!note.approved && (
                          <button
                            type="button"
                            onClick={() => void onApproveNote(note.id)}
                            className="px-3 py-1.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onDeleteNote(note.id)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <StoreCommentsSection
                mode="owner"
                comments={comments}
                isSignedIn={isSignedIn}
                defaultAuthorName={profile.displayName}
                products={allProducts}
                onApproveComment={onApproveComment}
                onReplyComment={onReplyComment}
                onDeleteComment={onDeleteComment}
              />

              <ProgramsAndEventsPlanner
                isOwnerOrStaff
                onCreateCalendarEvent={onCreateEvent}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
