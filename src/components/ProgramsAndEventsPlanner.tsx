import { useState, type FormEvent } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Compass,
  ExternalLink,
  Globe,
  MapPin,
  Plus,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import type { CommunityEvent } from '../types';
import { formatCurrency } from '../utils/commerce';

export interface ExploreDestination {
  id: string;
  name: string;
  category:
    | 'Business Programs & Certs'
    | 'Boutiques & Websites to Explore'
    | 'Trade Shows & Wholesale Marts'
    | 'Pop-Up Places & Community Hubs';
  location: string;
  websiteUrl: string;
  firstStep: string;
  summary: string;
}

export const EXPLORE_PROGRAMS_AND_PLACES: ExploreDestination[] = [
  {
    id: 'mo-chamber',
    name: 'Missouri Chamber of Commerce & Industry',
    category: 'Business Programs & Certs',
    location: 'Jefferson City & Statewide Missouri',
    websiteUrl: 'https://mochamber.com/',
    firstStep: 'Join regional chamber networking calendar and apply for Missouri Small Business spotlight.',
    summary:
      'Connects independent Missouri businesses with statewide chamber mixers, retail roundtables, policy briefings, and partner perks.',
  },
  {
    id: 'sba-certify',
    name: 'SBA MySBA Certifications (WOSB, HUBZone & 8(a))',
    category: 'Business Programs & Certs',
    location: 'National / Missouri Regional Districts',
    websiteUrl: 'https://certifications.sba.gov/',
    firstStep: 'Create your SAM.gov / MySBA profile using your LLC Articles and Federal EIN.',
    summary:
      'Official federal small business certifications opening doors to government gifting contracts, supplier diversity programs, and exclusive grants.',
  },
  {
    id: 'faire-boutique',
    name: 'Faire Curated Independent Boutique Network',
    category: 'Boutiques & Websites to Explore',
    location: 'Online Wholesale & Independent Retail Platform',
    websiteUrl: 'https://www.faire.com/',
    firstStep: 'Create a free retailer profile with your Missouri Form 149 Resale Certificate.',
    summary:
      'Explore thousands of independent candle studios, apothecary ateliers, linen mills, and boutique stores across the U.S. with Net 60 terms.',
  },
  {
    id: 'americasmart',
    name: 'AmericasMart Atlanta & Dallas Market Center',
    category: 'Trade Shows & Wholesale Marts',
    location: 'Atlanta, GA & Dallas, TX (+ Virtual Buying Guides)',
    websiteUrl: 'https://www.americasmart.com/',
    firstStep: 'Verify trade buyer eligibility with your DBA, EIN, and resale tax certificate.',
    summary:
      'Flagship national home decor, seasonal gift, fragrance, and luxury apparel showrooms to inspect top-of-the-line collections firsthand.',
  },
  {
    id: 'nypopup-dallas',
    name: 'NY NOW Gift & Luxury Home Showcase',
    category: 'Trade Shows & Wholesale Marts',
    location: 'Javits Center, New York & Digital Showroom',
    websiteUrl: 'https://nynow.com/',
    firstStep: 'Register under Boutique Buyer Access to preview emerging sustainable & heirloom makers.',
    summary:
      'Curated luxury lifestyle showcase highlighting distinctive tableware, ceramics, fine candles, and bespoke gifting brands.',
  },
  {
    id: 'st-charles-main',
    name: 'Historic Main Street & KC Crossroads Boutique Districts',
    category: 'Pop-Up Places & Community Hubs',
    location: 'St. Charles, St. Louis & Kansas City, MO',
    websiteUrl: 'https://www.visitmo.com/',
    firstStep: 'Call district merchant associations to book weekend seasonal pop-up booths or window trunks.',
    summary:
      'Vibrant brick-and-mortar retail neighborhoods across Missouri ideal for seasonal pop-ups, holiday trunk shows, and in-person tasting events.',
  },
  {
    id: 'mo-arts-council',
    name: 'Missouri Arts Council & Local Craft Fairs Directory',
    category: 'Pop-Up Places & Community Hubs',
    location: 'Statewide Missouri Venues & Cultural Gardens',
    websiteUrl: 'https://www.missouriartscouncil.org/',
    firstStep: 'Browse seasonal artisan fairs and apply for community craft exhibition grants.',
    summary:
      'Supports artisan pop-up markets, museum gift collaborations, and cultural community events throughout Missouri.',
  },
  {
    id: 'anthony-atelier-explore',
    name: 'Independent Luxury Storefront Benchmarks (Kith Home / Heath Ceramics / Maisonette)',
    category: 'Boutiques & Websites to Explore',
    location: 'Curated E-Commerce Benchmark Stores',
    websiteUrl: 'https://www.heathceramics.com/',
    firstStep: 'Study their seasonal drop rhythm, unboxing photography, and studio story layout.',
    summary:
      'Top-of-the-line independent heritage stores to draw merchandising, packaging, and customer community inspiration from.',
  },
];

interface ResourceItem {
  id: string;
  label: string;
  category: 'Venue & Display' | 'Staff & Guests' | 'Inventory & Samples' | 'Promotion & Follow-Up';
  estimatedCost: number;
  done: boolean;
}

interface PlannedStoreEvent {
  id: string;
  title: string;
  eventType: string;
  venue: string;
  dateLabel: string;
  timeLabel: string;
  expectedGuests: number;
  resources: ResourceItem[];
}

const DEFAULT_RESOURCES: ResourceItem[] = [
  {
    id: 'res-1',
    label: 'Midnight-Navy Velvet Table Drapes & Gold Display Risers',
    category: 'Venue & Display',
    estimatedCost: 65,
    done: true,
  },
  {
    id: 'res-2',
    label: 'Tester Candles, Wax Melts & Linen Swatch Cards (20 guests)',
    category: 'Inventory & Samples',
    estimatedCost: 85,
    done: false,
  },
  {
    id: 'res-3',
    label: 'Staff Shift Coverage (2 Employees · Setup, Packing & Greeting)',
    category: 'Staff & Guests',
    estimatedCost: 180,
    done: false,
  },
  {
    id: 'res-4',
    label: 'Printed Founder Dedication Cards & QR USB Store Launch Flyers',
    category: 'Promotion & Follow-Up',
    estimatedCost: 40,
    done: false,
  },
];

const PLANNER_STORAGE_KEY = 'ssw_event_resource_planner_v1';

interface ProgramsAndEventsPlannerProps {
  isOwnerOrStaff: boolean;
  onCreateCalendarEvent?: (event: Omit<CommunityEvent, 'id' | 'authorId'>) => Promise<void>;
}

export function ProgramsAndEventsPlanner({
  isOwnerOrStaff,
  onCreateCalendarEvent,
}: ProgramsAndEventsPlannerProps) {
  const [exploreCat, setExploreCat] = useState<'All' | ExploreDestination['category']>('All');
  const [joinedIds, setJoinedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('ssw_joined_programs_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [plannedEvents, setPlannedEvents] = useState<PlannedStoreEvent[]>(() => {
    try {
      const raw = window.localStorage.getItem(PLANNER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlannedStoreEvent[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // use default template
    }
    return [
      {
        id: 'plan-1',
        title: 'Spring Sanctuary Candle & Linen Trunk Show',
        eventType: 'Store Pop-Up & Tasting',
        venue: 'Flagship Studio & Missouri Courtyard Partner',
        dateLabel: 'Apr 12, 2027',
        timeLabel: '1:00 PM – 5:00 PM',
        expectedGuests: 30,
        resources: DEFAULT_RESOURCES,
      },
    ];
  });

  const [activePlanId, setActivePlanId] = useState<string>(plannedEvents[0]?.id || 'plan-1');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventVenue, setNewEventVenue] = useState('Community Center / Flagship Studio');
  const [newEventDate, setNewEventDate] = useState('May 18, 2027');
  const [newEventGuests, setNewEventGuests] = useState(25);

  const [newResLabel, setNewResLabel] = useState('');
  const [newResCat, setNewResCat] = useState<ResourceItem['category']>('Venue & Display');
  const [newResCost, setNewResCost] = useState(45);
  const [plannerNotice, setPlannerNotice] = useState('');

  const persistPlans = (next: PlannedStoreEvent[]) => {
    setPlannedEvents(next);
    try {
      window.localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage issues
    }
  };

  const toggleJoined = (id: string) => {
    setJoinedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem('ssw_joined_programs_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filteredExplore =
    exploreCat === 'All'
      ? EXPLORE_PROGRAMS_AND_PLACES
      : EXPLORE_PROGRAMS_AND_PLACES.filter((d) => d.category === exploreCat);

  const activePlan = plannedEvents.find((p) => p.id === activePlanId) || plannedEvents[0];
  const totalBudget = activePlan
    ? activePlan.resources.reduce((sum, r) => sum + r.estimatedCost, 0)
    : 0;
  const completedResCount = activePlan
    ? activePlan.resources.filter((r) => r.done).length
    : 0;

  const handleAddEventPlan = (e: FormEvent) => {
    e.preventDefault();
    if (newEventTitle.trim().length < 3) return;
    const plan: PlannedStoreEvent = {
      id: `plan-${Date.now()}`,
      title: newEventTitle.trim(),
      eventType: 'Community & Store Showcase',
      venue: newEventVenue.trim() || 'Missouri Showcase Space',
      dateLabel: newEventDate.trim() || 'TBD',
      timeLabel: '2:00 PM – 6:00 PM',
      expectedGuests: Math.max(5, Number(newEventGuests) || 20),
      resources: DEFAULT_RESOURCES.map((r) => ({ ...r, id: `${r.id}-${Date.now()}`, done: false })),
    };
    const next = [plan, ...plannedEvents];
    persistPlans(next);
    setActivePlanId(plan.id);
    setNewEventTitle('');
    setPlannerNotice(`Created resource plan "${plan.title}" with starter booth & staffing checklist.`);
  };

  const handleAddResource = (e: FormEvent) => {
    e.preventDefault();
    if (!activePlan || newResLabel.trim().length < 2) return;
    const item: ResourceItem = {
      id: `res-${Date.now()}`,
      label: newResLabel.trim(),
      category: newResCat,
      estimatedCost: Math.max(0, Number(newResCost) || 0),
      done: false,
    };
    const next = plannedEvents.map((p) =>
      p.id === activePlan.id ? { ...p, resources: [...p.resources, item] } : p
    );
    persistPlans(next);
    setNewResLabel('');
    setNewResCost(25);
  };

  const toggleResourceDone = (resId: string) => {
    if (!activePlan) return;
    const next = plannedEvents.map((p) =>
      p.id === activePlan.id
        ? {
            ...p,
            resources: p.resources.map((r) => (r.id === resId ? { ...r, done: !r.done } : r)),
          }
        : p
    );
    persistPlans(next);
  };

  const removeResource = (resId: string) => {
    if (!activePlan) return;
    const next = plannedEvents.map((p) =>
      p.id === activePlan.id
        ? { ...p, resources: p.resources.filter((r) => r.id !== resId) }
        : p
    );
    persistPlans(next);
  };

  const handlePublishToCalendar = async () => {
    if (!activePlan || !onCreateCalendarEvent) return;
    await onCreateCalendarEvent({
      title: activePlan.title,
      dateLabel: activePlan.dateLabel,
      timeLabel: activePlan.timeLabel,
      location: activePlan.venue,
      category: 'Workshop',
      capacity: activePlan.expectedGuests,
      description: `${activePlan.eventType} — Prepared with full booth & guest hospitality checklist (${activePlan.resources.length} planned items).`,
    });
    setPlannerNotice(`Published "${activePlan.title}" directly to the live storefront Community Events Calendar!`);
  };

  return (
    <div className="space-y-10">
      {/* Step-by-Step How to Get Involved in Everything */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4" aria-hidden="true" />
              Step-by-Step Launchpad · Get Involved Everywhere
            </p>
            <h2 className="font-display text-2xl md:text-4xl font-medium text-[#F7F2E7]">
              Explore Places, Join Business Programs & Plan Store Events
            </h2>
          </div>
          <p className="text-xs font-mono text-[#DFC28B] bg-[#10233F] border border-[#C9A96E]/40 px-4 py-2 rounded-sm shrink-0">
            {joinedIds.length} of {EXPLORE_PROGRAMS_AND_PLACES.length} Programs Marked Active
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            {
              num: 'Step 01',
              title: 'Register & Certify',
              text: 'Claim your Missouri Tax ID, Federal EIN & MySBA Certification to unlock buyer accounts & grants.',
            },
            {
              num: 'Step 02',
              title: 'Explore Stores & Marts',
              text: 'Tour top boutiques (Heath, Faire, AmericasMart) for packaging, candle assortments & trend inspiration.',
            },
            {
              num: 'Step 03',
              title: 'Join Chambers & Youth Hubs',
              text: 'Enroll with Missouri Chamber, DECA/FBLA schools & local arts councils to expand your footprint.',
            },
            {
              num: 'Step 04',
              title: 'Host Pop-Ups & Salons',
              text: 'Use the Event Resource Planner below to organize booth gear, staff hours & publish straight to guests.',
            },
          ].map((s) => (
            <div
              key={s.num}
              className="bg-[#10233F] border border-[#294166] rounded-sm p-4 space-y-1.5"
            >
              <p className="text-[11px] font-mono text-[#DFC28B]">{s.num}</p>
              <p className="font-semibold text-[#F7F2E7] text-sm">{s.title}</p>
              <p className="text-[#CBD3DF] leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Places, Websites & Other Stores Explorer */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4" aria-hidden="true" />
              Curated Places, Websites, Trade Marts & Programs
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829] mt-1">
              Explore Partner Programs, Showcase Districts & Boutiques
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                'All',
                'Business Programs & Certs',
                'Boutiques & Websites to Explore',
                'Trade Shows & Wholesale Marts',
                'Pop-Up Places & Community Hubs',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setExploreCat(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                  exploreCat === cat
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2]'
                }`}
              >
                {cat === 'All' ? 'All Destinations' : cat.split(' & ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredExplore.map((dest) => {
            const joined = joinedIds.includes(dest.id);
            return (
              <article
                key={dest.id}
                className={`bg-white border rounded-sm p-5 flex flex-col justify-between gap-4 ${
                  joined ? 'border-[#C9A96E]' : 'border-[#D4D8E2]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-[#846427] inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {dest.location}
                    </span>
                    <span className="font-mono text-[#10233F] bg-[#ECEEF2] px-2 py-0.5 rounded-sm">
                      {dest.category.split(' & ')[0]}
                    </span>
                  </div>
                  <h4 className="font-display text-xl font-medium text-[#0D1829]">{dest.name}</h4>
                  <p className="text-xs text-[#4A576B] leading-relaxed">{dest.summary}</p>
                  <p className="text-[11px] text-[#324054] bg-[#F7F7F9] border border-[#ECEEF2] p-2.5 rounded-sm">
                    <strong>First Step to Get Started:</strong> {dest.firstStep}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEEF2]">
                  <a
                    href={dest.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528]"
                  >
                    <Store className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                    Visit Website
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleJoined(dest.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-sm border cursor-pointer ${
                      joined
                        ? 'bg-[#EEF5F1] border-[#1D5C4B] text-[#1D5C4B]'
                        : 'bg-white border-[#D4D8E2] text-[#0D1829] hover:bg-[#ECEEF2]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {joined ? 'Enrolled / Exploring' : 'Mark Joined'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Built-In Community Event & Store Event Resource Planner */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm overflow-hidden">
        <div className="bg-[#F7F7F9] px-6 py-5 border-b border-[#D4D8E2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              Built-In Community & Store Event Resource Planner
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829] mt-1">
              Plan Booths, Pop-Ups, Budgets, Supplies & Staffing in One Place
            </h3>
          </div>

          {isOwnerOrStaff && onCreateCalendarEvent && activePlan && (
            <button
              type="button"
              onClick={() => void handlePublishToCalendar()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer self-start"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              Publish Event to Store Calendar
            </button>
          )}
        </div>

        {plannerNotice && (
          <p role="status" className="text-xs text-[#1D5C4B] bg-[#EEF5F1] px-6 py-3 border-b border-[#D4D8E2]">
            {plannerNotice}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Event Plans List + Create New Plan */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#D4D8E2] p-5 space-y-5 bg-[#F7F7F9]">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0D1829]">Your Planned Store & Community Events</p>
              <div className="space-y-2">
                {plannedEvents.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setActivePlanId(plan.id)}
                    className={`w-full text-left p-3 rounded-sm border transition-colors cursor-pointer space-y-1 ${
                      activePlan?.id === plan.id
                        ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                        : 'bg-white text-[#0D1829] border-[#D4D8E2] hover:border-[#10233F]'
                    }`}
                  >
                    <p className="text-sm font-medium">{plan.title}</p>
                    <p className="text-[11px] opacity-80">
                      {plan.dateLabel} · {plan.expectedGuests} guests
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddEventPlan} className="pt-4 border-t border-[#D4D8E2] space-y-3">
              <p className="text-xs font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Start a New Event Resource Plan
              </p>
              <input
                type="text"
                required
                placeholder="Event or Pop-Up Title"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E2] rounded-sm"
              />
              <input
                type="text"
                placeholder="Venue / District / Online"
                value={newEventVenue}
                onChange={(e) => setNewEventVenue(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#D4D8E2] rounded-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#D4D8E2] rounded-sm"
                />
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={newEventGuests}
                  onChange={(e) => setNewEventGuests(Number(e.target.value))}
                  aria-label="Expected guests"
                  className="px-3 py-2 text-xs bg-white border border-[#D4D8E2] rounded-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 px-3 text-xs font-semibold bg-[#10233F] text-white rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                Create Event Plan
              </button>
            </form>
          </div>

          {/* Right: Active Event Resource Checklist & Budget Estimator */}
          <div className="lg:col-span-8 p-6 space-y-5">
            {activePlan && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECEEF2] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[#846427]">
                      {activePlan.dateLabel} · {activePlan.timeLabel} · {activePlan.venue}
                    </p>
                    <h4 className="font-display text-2xl font-medium text-[#0D1829]">
                      {activePlan.title}
                    </h4>
                  </div>
                  <div className="flex gap-4 text-xs tabular-nums">
                    <div className="bg-[#F7F7F9] border border-[#D4D8E2] px-3.5 py-2 rounded-sm">
                      <span className="text-[#4A576B] block">Readiness</span>
                      <strong className="font-mono text-[#0D1829]">
                        {completedResCount}/{activePlan.resources.length} items
                      </strong>
                    </div>
                    <div className="bg-[#F7F7F9] border border-[#D4D8E2] px-3.5 py-2 rounded-sm">
                      <span className="text-[#4A576B] block">Est. Budget</span>
                      <strong className="font-mono text-[#1D5C4B]">
                        {formatCurrency(totalBudget)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {activePlan.resources.map((res) => (
                    <div
                      key={res.id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-sm border text-xs ${
                        res.done
                          ? 'bg-[#EEF5F1] border-[#B7DBC9] text-[#1D5C4B]'
                          : 'bg-[#F7F7F9] border-[#D4D8E2] text-[#0D1829]'
                      }`}
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={res.done}
                          onChange={() => toggleResourceDone(res.id)}
                          className="accent-[#10233F]"
                        />
                        <span>
                          <strong className="block">{res.label}</strong>
                          <span className="text-[11px] opacity-75">{res.category}</span>
                        </span>
                      </label>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="font-mono font-medium">
                          {formatCurrency(res.estimatedCost)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeResource(res.id)}
                          aria-label={`Remove ${res.label}`}
                          className="p-1 text-[#7B2E36] hover:opacity-75 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddResource}
                  className="pt-4 border-t border-[#ECEEF2] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    required
                    placeholder="Add supply, signage, permit, or staff resource..."
                    value={newResLabel}
                    onChange={(e) => setNewResLabel(e.target.value)}
                    className="sm:col-span-5 px-3 py-2 text-xs bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm"
                  />
                  <select
                    value={newResCat}
                    onChange={(e) => setNewResCat(e.target.value as ResourceItem['category'])}
                    className="sm:col-span-3 px-2.5 py-2 text-xs bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm"
                  >
                    <option value="Venue & Display">Venue & Display</option>
                    <option value="Inventory & Samples">Inventory & Samples</option>
                    <option value="Staff & Guests">Staff & Guests</option>
                    <option value="Promotion & Follow-Up">Promotion & Follow-Up</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={newResCost}
                    onChange={(e) => setNewResCost(Number(e.target.value))}
                    aria-label="Estimated cost USD"
                    className="sm:col-span-2 px-3 py-2 text-xs bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 py-2 px-3 text-xs font-semibold bg-[#10233F] text-white rounded-sm hover:bg-[#091528] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
