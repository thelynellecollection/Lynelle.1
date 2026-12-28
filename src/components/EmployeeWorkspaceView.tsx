import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CalendarDays,
  Check,
  CheckSquare,
  ClipboardCheck,
  DollarSign,
  HeartPulse,
  LogOut,
  MessageCircle,
  MessageSquare,
  Package,
  PackageCheck,
  Printer,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Video,
} from 'lucide-react';
import type {
  EmployeeAccountRecord,
  KnowledgeNote,
  OrderRecord,
  PayrollEntryRecord,
  Product,
  SiteContent,
  StaffShiftRecord,
  StoreCommentRecord,
  StoreDocumentRecord,
  StoreNotification,
  StorePolicyCategory,
  StorePolicyRule,
  ViewRoute,
  WholesaleCatalogItem,
  WholesaleOrderRecord,
} from '../types';
import { formatCurrency } from '../utils/commerce';
import { WholesalerMarketplace } from './owner/WholesalerMarketplace';
import { OperationsHandOffGuide } from './OperationsHandOffGuide';
import { StoreCommentsSection } from './StoreCommentsSection';
import { ShareWebsiteWidget } from './ShareWebsiteWidget';
import { BenefitsAndInsuranceHub } from './owner/BenefitsAndInsuranceHub';

interface EmployeeWorkspaceViewProps {
  brandName: string;
  siteContent: SiteContent;
  employee: EmployeeAccountRecord;
  orders: OrderRecord[];
  allProducts: Product[];
  customProducts: Product[];
  wholesaleOrders: WholesaleOrderRecord[];
  knowledgeNotes: KnowledgeNote[];
  notifications: StoreNotification[];
  shifts: StaffShiftRecord[];
  payrollEntries: PayrollEntryRecord[];
  comments: StoreCommentRecord[];
  policies: StorePolicyRule[];
  sharedStaffDocs: StoreDocumentRecord[];
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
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
  onRestockProduct: (productId: string, addUnits: number) => Promise<void>;
  onUpdateWholesaleOrderStatus: (
    poId: string,
    status: WholesaleOrderRecord['status']
  ) => Promise<void>;
  onSubmitDraftNote: (input: {
    topic: string;
    title: string;
    content: string;
    audience: 'customer' | 'employee' | 'both';
  }) => Promise<void>;
  onUpdateMyProfile: (displayName: string, shiftNote: string) => Promise<void>;
  onMarkNotificationRead: (notifId: string) => Promise<void>;
  onRequestTimeOff: (input: {
    dateIso: string;
    startTime: string;
    endTime: string;
    shiftType: 'sick_day' | 'pto_day_off';
    reasonNote: string;
    hoursPlanned: number;
  }) => Promise<void>;
  onSubmitEmployeeComment: (input: {
    authorRole: 'customer' | 'employee';
    authorName: string;
    topic: StoreCommentRecord['topic'];
    productTitle: string;
    rating: number;
    body: string;
  }) => Promise<void>;
  onOpenAssistant: () => void;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

type EmployeeTab =
  | 'fulfillment'
  | 'wholesale'
  | 'schedule_pay'
  | 'benefits_insurance'
  | 'policies'
  | 'comments'
  | 'guide'
  | 'care'
  | 'pass';
type OrderFilter = 'all' | OrderRecord['status'];
type NoteFilter = 'all' | 'approved' | 'pending';

const PASS_LABELS: Record<EmployeeAccountRecord['accessTier'], string> = {
  associate_pass: 'Associate Team Pass',
  lead_pass: 'Lead Associate Seat',
  training_pass: 'Training & SOP Pass',
};

const NEXT_STATUS_ACTION: Record<
  OrderRecord['status'],
  { next: OrderRecord['status']; label: string } | null
> = {
  confirmed: { next: 'preparing', label: 'Start Preparing' },
  preparing: { next: 'shipped', label: 'Mark Shipped' },
  shipped: { next: 'completed', label: 'Mark Completed' },
  completed: null,
};

const PACKING_CHECKLIST = [
  'Verify product edition, fragrance/finish variant, and quantity against order slip',
  'Inspect stoneware, glass, or leather hardware for flaws before wrapping',
  'Pack in signature S.S. Whitmins navy & champagne-gold tissue + include handwritten card',
  'Confirm insured tracking label and matching packing receipt are sealed inside',
];

const SOP_TEMPLATES: Array<{
  label: string;
  topic: string;
  title: string;
  content: string;
  audience: 'customer' | 'employee' | 'both';
}> = [
  {
    label: 'Candle Care Template',
    topic: 'Candle & Fragrance Care',
    title: 'First-Burn Wax Memory & Wick Trim Guide',
    content:
      'Remind clients to trim the cotton wick to 1/4 inch before every burn and let the first light burn 2.5–3 hours until the wax pool reaches the stoneware edge.',
    audience: 'customer',
  },
  {
    label: 'Gift Wrap Standard',
    topic: 'Fulfillment & Packing',
    title: 'Signature Navy & Gold Gift Presentation',
    content:
      'Double-wrap stoneware and apothecary flacons in navy honeycomb paper, seal with the gold crest sticker, and place the handwritten gift card on top.',
    audience: 'employee',
  },
  {
    label: '30-Day Exchange SOP',
    topic: 'Returns & Client Care',
    title: 'White-Glove 30-Day Exchange Checklist',
    content:
      'Verify order ID is within 30 days of delivery, issue a prepaid insured return label, and confirm replacement stock before releasing the exchange shipment.',
    audience: 'both',
  },
];

export function EmployeeWorkspaceView({
  brandName,
  siteContent,
  employee,
  orders,
  allProducts,
  customProducts,
  wholesaleOrders,
  knowledgeNotes,
  notifications,
  shifts,
  payrollEntries,
  comments,
  policies,
  sharedStaffDocs,
  onUpdateOrderStatus,
  onImportWholesaleItem,
  onPlaceWholesalePo,
  onRestockProduct,
  onUpdateWholesaleOrderStatus,
  onSubmitDraftNote,
  onUpdateMyProfile,
  onMarkNotificationRead,
  onRequestTimeOff,
  onSubmitEmployeeComment,
  onOpenAssistant,
  onSignOut,
  onNavigate,
}: EmployeeWorkspaceViewProps) {
  const [tab, setTab] = useState<EmployeeTab>('fulfillment');
  const [policyCatFilter, setPolicyCatFilter] = useState<'All' | StorePolicyCategory>('All');
  const importedSkus = new Set(customProducts.map((p) => p.sku || '').filter(Boolean));
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [noteFilter, setNoteFilter] = useState<NoteFilter>('all');

  const [noteTopic, setNoteTopic] = useState('Fulfillment & Care');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteAudience, setNoteAudience] = useState<'customer' | 'employee' | 'both'>('both');
  const [noteError, setNoteError] = useState('');
  const [noteSaved, setNoteSaved] = useState('');

  // Sick Day / Personal Day Off request form state
  const [leaveDate, setLeaveDate] = useState('2027-01-08');
  const [leaveType, setLeaveType] = useState<'sick_day' | 'pto_day_off'>('sick_day');
  const [leaveHours, setLeaveHours] = useState(8);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveNotice, setLeaveNotice] = useState('');

  const [displayName, setDisplayName] = useState(employee.displayName);
  const [shiftNote, setShiftNote] = useState(employee.shiftNote);
  const [profileSaved, setProfileSaved] = useState('');

  const staffAlerts = notifications.filter(
    (n) =>
      n.recipientRole === 'all_staff' ||
      n.recipientUid === employee.uid ||
      n.recipientUid === 'all'
  );
  const unreadAlerts = staffAlerts.filter((n) => !n.read);

  const myShifts = shifts.filter(
    (s) => s.employeeUid === employee.uid || s.employeeUid.startsWith('staff-sample')
  );
  const myPayroll = payrollEntries.filter(
    (p) => p.employeeUid === employee.uid || p.employeeUid.startsWith('staff-sample')
  );

  const confirmedCount = orders.filter((o) => o.status === 'confirmed').length;
  const preparingCount = orders.filter((o) => o.status === 'preparing').length;
  const shippedCount = orders.filter((o) => o.status === 'shipped').length;
  const approvedNotesCount = knowledgeNotes.filter((n) => n.approved).length;

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  const filteredNotes = knowledgeNotes.filter((note) => {
    if (noteFilter === 'approved') return note.approved;
    if (noteFilter === 'pending') return !note.approved;
    return true;
  });

  const togglePackingStep = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNoteError('');
    setNoteSaved('');
    if (noteTitle.trim().length < 3 || noteContent.trim().length < 10) {
      setNoteError('Please enter a short title (3+ chars) and note content (10+ chars).');
      return;
    }
    await onSubmitDraftNote({
      topic: noteTopic.trim() || 'Fulfillment & Care',
      title: noteTitle.trim(),
      content: noteContent.trim(),
      audience: noteAudience,
    });
    setNoteTitle('');
    setNoteContent('');
    setNoteSaved('Draft note submitted for Owner review.');
  };

  const handleLeaveSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLeaveNotice('');
    await onRequestTimeOff({
      dateIso: leaveDate,
      startTime: '09:00',
      endTime: '17:00',
      shiftType: leaveType,
      reasonNote:
        leaveReason.trim() ||
        (leaveType === 'sick_day' ? 'Calling in sick for shift coverage.' : 'Personal day off request.'),
      hoursPlanned: Math.max(1, Math.min(24, Number(leaveHours) || 8)),
    });
    setLeaveReason('');
    setLeaveNotice('Request sent! The Owner has been notified for shift approval.');
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaved('');
    if (displayName.trim().length < 1) return;
    await onUpdateMyProfile(displayName.trim().slice(0, 80), shiftNote.trim().slice(0, 200));
    setProfileSaved('Profile saved.');
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
      <div className="bg-[#0B1628] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            {brandName} · Employee Operations Portal
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-medium">
            {employee.displayName} — {employee.department}
          </h1>
          <p className="text-xs text-[#CBD3DF]">
            {PASS_LABELS[employee.accessTier]} · Verified Staff Access (Owner bank ledgers & other team salaries remain private)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab('benefits_insurance')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
            Health Benefits &amp; Tax Info
          </button>
          <button
            type="button"
            onClick={() => setTab('policies')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Safety &amp; Rules
          </button>
          <button
            type="button"
            onClick={() => setTab('guide')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            <Video className="w-3.5 h-3.5" aria-hidden="true" />
            Training Video & Support
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Staff AI Helper
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 text-xs font-medium border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            Contact HR / Store
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-4 py-2 text-xs font-medium border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            View Customer Site
          </button>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Staff Alerts Banner */}
      {unreadAlerts.length > 0 && (
        <div className="bg-white border border-[#C9A96E] rounded-sm p-4 space-y-2">
          <p className="text-xs font-semibold text-[#846427] inline-flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            Unread Team Alerts ({unreadAlerts.length})
          </p>
          <div className="space-y-2">
            {unreadAlerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7F7F9] px-3.5 py-2.5 rounded-sm border border-[#D4D8E2] text-xs"
              >
                <div>
                  <strong className="text-[#0D1829]">{alert.title}</strong>
                  <p className="text-[#4A576B]">{alert.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void onMarkNotificationRead(alert.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium bg-[#10233F] text-white rounded-sm shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  <Check className="w-3 h-3" aria-hidden="true" />
                  Mark Read
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Shift Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Waiting to Pack</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {confirmedCount}
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">In Preparation</p>
          <p className="font-mono text-2xl font-medium text-[#846427] mt-1 tabular-nums">
            {preparingCount}
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Shipped Orders</p>
          <p className="font-mono text-2xl font-medium text-[#1D5C4B] mt-1 tabular-nums">
            {shippedCount}
          </p>
        </div>
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-4">
          <p className="text-xs text-[#4A576B]">Approved Care Guides</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {approvedNotesCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#D4D8E2] pb-4">
        {(
          [
            ['fulfillment', `Order Fulfillment (${orders.length})`, PackageCheck],
            ['wholesale', `Wholesale & Stock (${wholesaleOrders.length})`, Package],
            ['schedule_pay', `Schedule, Leave & Pay (${myShifts.length})`, CalendarDays],
            ['benefits_insurance', 'Health Benefits & Insurance Tax', HeartPulse],
            ['policies', `Safety, Rules & Policies (${policies.length})`, ShieldCheck],
            ['comments', `Team Comments (${comments.filter((c) => c.authorRole === 'employee').length})`, MessageSquare],
            ['guide', 'Training Video & Help', Video],
            ['care', `Care & SOP Notes (${knowledgeNotes.length})`, ClipboardCheck],
            ['pass', 'My Employee Pass', UserCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-sm border cursor-pointer ${
              tab === id
                ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'fulfillment' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Order Fulfillment Queue
              </h2>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter fulfillment orders">
                {(['all', 'confirmed', 'preparing', 'shipped', 'completed'] as OrderFilter[]).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm border capitalize cursor-pointer ${
                        orderFilter === status
                          ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                          : 'bg-[#F7F7F9] text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <p className="text-sm text-[#4A576B]">
                No customer orders match this filter right now.
              </p>
            ) : (
              <div className="divide-y divide-[#ECEEF2]">
                {filteredOrders.map((order) => {
                  const quickStep = NEXT_STATUS_ACTION[order.status];
                  return (
                    <div
                      key={order.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-[#4A576B]">
                          {order.id} · {order.customerName} · {order.itemCount} item(s) ·{' '}
                          <strong className="uppercase text-[#0D1829]">{order.status}</strong>
                        </p>
                        <p className="text-sm font-medium text-[#0D1829]">{order.summary}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {quickStep && (
                          <button
                            type="button"
                            onClick={() => void onUpdateOrderStatus(order.id, quickStep.next)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                          >
                            <span>{quickStep.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <select
                          aria-label={`Fulfillment status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            void onUpdateOrderStatus(
                              order.id,
                              e.target.value as OrderRecord['status']
                            )
                          }
                          className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-medium text-[#0D1829]"
                        >
                          <option value="confirmed">confirmed</option>
                          <option value="preparing">preparing</option>
                          <option value="shipped">shipped</option>
                          <option value="completed">completed</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-medium text-[#0D1829] inline-flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#846427]" aria-hidden="true" />
                Packing Checklist
              </h3>
              <button
                type="button"
                onClick={() => setCheckedSteps([])}
                className="inline-flex items-center gap-1 text-xs text-[#4A576B] hover:text-[#0D1829] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
            </div>
            <p className="text-xs text-[#4A576B]">
              Run through these four quality checks before sealing each boutique parcel:
            </p>
            <div className="space-y-2.5">
              {PACKING_CHECKLIST.map((stepText, idx) => {
                const done = checkedSteps.includes(idx);
                return (
                  <label
                    key={stepText}
                    className={`flex items-start gap-2.5 p-3 rounded-sm border text-xs leading-relaxed cursor-pointer transition-colors ${
                      done
                        ? 'bg-[#EEF7F3] border-[#B7DBC9] text-[#1D5C4B]'
                        : 'bg-[#F7F7F9] border-[#D4D8E2] text-[#2D3B4F]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => togglePackingStep(idx)}
                      className="mt-0.5 accent-[#10233F]"
                    />
                    <span>{stepText}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs font-mono text-[#4A576B] pt-1">
              {checkedSteps.length} of {PACKING_CHECKLIST.length} steps verified
            </p>
          </div>
        </div>
      )}

      {tab === 'wholesale' && (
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

      {tab === 'schedule_pay' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Work Calendar & Approved Shifts */}
            <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#0D1829] inline-flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#846427]" aria-hidden="true" />
                My Work Schedule & Leave Requests
              </h2>
              {myShifts.length === 0 ? (
                <p className="text-xs text-[#4A576B]">
                  No shifts scheduled yet. Check with the Owner or request time off alongside.
                </p>
              ) : (
                <div className="divide-y divide-[#ECEEF2]">
                  {myShifts.map((s) => (
                    <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-[#0D1829]">
                          {s.dateIso} · {s.startTime}–{s.endTime} ({s.hoursPlanned} hrs)
                        </p>
                        <p className="text-xs text-[#4A576B]">{s.roleTitle}</p>
                        {s.reasonNote && (
                          <p className="text-[11px] text-[#6A7689]">{s.reasonNote}</p>
                        )}
                      </div>
                      <span className="px-2.5 py-1 text-[11px] font-medium bg-[#ECEEF2] text-[#10233F] rounded-sm">
                        {s.shiftType === 'sick_day'
                          ? 'Sick Day'
                          : s.shiftType === 'pto_day_off'
                          ? 'Day Off'
                          : 'Work Shift'}{' '}
                        · {s.approvalStatus.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* My Private Pay Stubs */}
            <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#0D1829] inline-flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#846427]" aria-hidden="true" />
                My Private Pay Stubs
              </h2>
              {myPayroll.length === 0 ? (
                <p className="text-xs text-[#4A576B]">
                  No pay stubs posted to your pass yet. Completed pay periods appear here automatically.
                </p>
              ) : (
                <div className="divide-y divide-[#ECEEF2]">
                  {myPayroll.map((p) => (
                    <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#0D1829]">{p.periodLabel}</p>
                        <p className="text-[#4A576B]">
                          {p.hoursWorked} hrs @ {formatCurrency(p.hourlyRate)}/hr · Pay Date: {p.payDate} ·{' '}
                          {p.paymentMethod}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-mono font-semibold text-[#1D5C4B]">
                          Net: {formatCurrency(p.netPay)}
                        </p>
                        <p className="font-mono text-[#6A7689]">
                          Gross {formatCurrency(p.grossPay)} · Tax -{formatCurrency(p.taxWithholding)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Request Sick Day / Day Off Form */}
          <form
            onSubmit={handleLeaveSubmit}
            className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-xl font-medium text-[#0D1829] inline-flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#846427]" aria-hidden="true" />
              Call In Sick or Request a Day Off
            </h3>
            <p className="text-xs text-[#4A576B]">
              Submit early so the Owner gets an instant notification and can assign shift coverage.
            </p>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#0D1829]">Leave Type</span>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as 'sick_day' | 'pto_day_off')}
                className="w-full px-3 py-2 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-sm"
              >
                <option value="sick_day">Sick / Medical Day</option>
                <option value="pto_day_off">Personal / Scheduled Day Off</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[#0D1829]">Date</span>
                <input
                  type="date"
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-sm"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[#0D1829]">Hours</span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={leaveHours}
                  onChange={(e) => setLeaveHours(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-sm font-mono"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#0D1829]">Note for Owner</span>
              <textarea
                rows={3}
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                maxLength={240}
                placeholder="Example: Fever this morning, hoping to cover weekend packing shift instead."
                className="w-full px-3 py-2 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-sm"
              />
            </label>
            {leaveNotice && <p className="text-xs text-[#1D5C4B]">{leaveNotice}</p>}
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[#10233F] text-white rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Submit Leave Request to Owner
            </button>
          </form>
        </div>
      )}

      {tab === 'benefits_insurance' && (
        <BenefitsAndInsuranceHub
          mode="employee"
          brandName={brandName}
          payrollEntries={myPayroll}
          storeDocuments={sharedStaffDocs}
          onOpenPayroll={() => setTab('schedule_pay')}
          onContactHr={() => onNavigate('contact')}
        />
      )}

      {tab === 'policies' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427]">
                All-In-One Employee Handbook
              </p>
              <h2 className="font-display text-2xl font-medium text-[#0D1829] mt-1">
                Safety Guidelines, Employee Rules, Legal Regulations &amp; Store Policies
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#C9A96E] bg-[#FDF9F0] text-[#0D1829] rounded-sm hover:bg-[#F3E9D2] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Print Handbook
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-3.5 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                Report Safety / HR Question
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                'All',
                'Safety Guidelines',
                'Employee Rules & Conduct',
                'Rules & Regulations',
                'Store & Customer Policies',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPolicyCatFilter(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-sm border cursor-pointer ${
                  policyCatFilter === cat
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {policies
              .filter((p) => policyCatFilter === 'All' || p.category === policyCatFilter)
              .map((rule) => (
                <div
                  key={rule.id}
                  className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#846427]">
                        {rule.code} · {rule.category}
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#0D1829] mt-0.5">
                        {rule.title}
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-sm bg-[#F7F7F9] border border-[#D4D8E2] text-[#23324D] whitespace-nowrap">
                      {rule.appliesTo}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{rule.summary}</p>
                  <ul className="space-y-1.5 text-xs text-[#0D1829] list-disc pl-5">
                    {rule.bulletRules.map((b, i) => (
                      <li key={i} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs bg-[#FDF9F0] border-l-4 border-[#C9A96E] px-3 py-2 text-[#4A576B]">
                    <strong className="text-[#0D1829]">House Standard:</strong> {rule.ownerNote}
                  </p>
                </div>
              ))}
          </div>

          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-3">
            <h3 className="font-display text-xl font-medium text-[#0D1829]">
              Shared Store Paperwork &amp; SOP Files ({sharedStaffDocs.length})
            </h3>
            {sharedStaffDocs.length === 0 ? (
              <p className="text-xs text-[#4A576B]">
                No shared SOP handouts posted yet. Any SOP or safety notice marked Visible to Employees by the Owner appears here automatically.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sharedStaffDocs.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="flex items-center justify-between gap-3 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0D1829]">{docItem.title}</p>
                      <p className="text-[#4A576B]">{docItem.notes}</p>
                    </div>
                    {docItem.fileUrl && (
                      <a
                        href={docItem.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-sm bg-[#10233F] text-white font-semibold whitespace-nowrap"
                      >
                        Open File
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'comments' && (
        <StoreCommentsSection
          mode="employee"
          comments={comments}
          isSignedIn
          defaultAuthorName={employee.displayName}
          products={allProducts}
          onSubmitComment={onSubmitEmployeeComment}
        />
      )}

      {tab === 'guide' && (
        <OperationsHandOffGuide
          siteContent={siteContent}
          initialChannel="employee"
          onOpenWholesalerTab={() => setTab('wholesale')}
          onOpenEmployeeTab={(nextTab) => setTab(nextTab as EmployeeTab)}
          onOpenAssistant={onOpenAssistant}
          onNavigate={onNavigate}
        />
      )}

      {tab === 'care' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleNoteSubmit}
            className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-2xl font-medium text-[#0D1829]">
              Submit Care / SOP Draft
            </h2>
            <p className="text-xs text-[#4A576B]">
              Drafts are saved as pending until the Owner reviews and approves them. Start blank or load a quick template:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SOP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setNoteTopic(tpl.topic);
                    setNoteTitle(tpl.title);
                    setNoteContent(tpl.content);
                    setNoteAudience(tpl.audience);
                    setNoteError('');
                    setNoteSaved('');
                  }}
                  className="px-2.5 py-1.5 text-[11px] font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#10233F] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={noteTopic}
              onChange={(e) => setNoteTopic(e.target.value)}
              placeholder="Topic"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Short title"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            <select
              value={noteAudience}
              onChange={(e) =>
                setNoteAudience(e.target.value as 'customer' | 'employee' | 'both')
              }
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            >
              <option value="both">Both staff & customers</option>
              <option value="employee">Internal staff SOP</option>
              <option value="customer">Customer care guide</option>
            </select>
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write the procedure or client care tip..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            {noteError && <p className="text-xs text-[#9B2C2C]">{noteError}</p>}
            {noteSaved && <p className="text-xs text-[#1D5C4B]">{noteSaved}</p>}
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Submit Draft for Owner Review
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Care Guides & Team SOPs
              </h2>
              <div className="flex gap-1.5" role="group" aria-label="Filter care guides">
                {(['all', 'approved', 'pending'] as NoteFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setNoteFilter(f)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm border capitalize cursor-pointer ${
                      noteFilter === f
                        ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                        : 'bg-[#F7F7F9] text-[#4A576B] border-[#D4D8E2]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="divide-y divide-[#ECEEF2]">
              {filteredNotes.map((note) => (
                <div key={note.id} className="py-3.5 space-y-1">
                  <p className="text-xs text-[#4A576B]">
                    {note.topic} · {note.approved ? 'Approved' : 'Pending Owner review'}
                  </p>
                  <p className="text-sm font-medium text-[#0D1829]">{note.title}</p>
                  <p className="text-xs text-[#4A576B]">{note.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'pass' && (
        <form
          onSubmit={handleProfileSave}
          className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 max-w-xl space-y-4"
        >
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            My Employee Pass
          </h2>
          <dl className="divide-y divide-[#ECEEF2] text-xs mb-4">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Google Email</dt>
              <dd className="font-mono text-[#0D1829]">{employee.email}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Department</dt>
              <dd className="font-medium text-[#0D1829]">{employee.department}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Access Pass</dt>
              <dd className="font-medium text-[#846427]">{PASS_LABELS[employee.accessTier]}</dd>
            </div>
          </dl>
          <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
            Display Name
            <input
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
            Shift / Availability Note
            <input
              type="text"
              maxLength={200}
              value={shiftNote}
              onChange={(e) => setShiftNote(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-normal"
            />
          </label>
          {profileSaved && <p className="text-xs text-[#1D5C4B]">{profileSaved}</p>}
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      )}

      <ShareWebsiteWidget
        pageTitle={`${brandName} — Join Our Boutique or Shop Luxury Home Goods`}
        brandName={brandName}
      />
    </section>
  );
}
