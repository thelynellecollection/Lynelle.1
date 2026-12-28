import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  HardDrive,
  HelpCircle,
  Landmark,
  LifeBuoy,
  Mail,
  PackagePlus,
  Pause,
  Play,
  RotateCcw,
  Send,
  SkipBack,
  SkipForward,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Video,
  Volume2,
} from 'lucide-react';
import type { SiteContent, ViewRoute } from '../types';
import { downloadFlashDriveKit } from '../utils/portableKit';
import { PWAInstallButton } from './PWAInstallButton';

export type VideoChannelId = 'brochure' | 'owner' | 'employee';

interface OperationsHandOffGuideProps {
  siteContent: SiteContent;
  initialChannel?: VideoChannelId;
  onOpenWholesalerTab?: () => void;
  onNavigate?: (view: ViewRoute) => void;
  onOpenAssistant?: () => void;
  onOpenOwnerTab?: (tab: string) => void;
  onOpenEmployeeTab?: (tab: string) => void;
  onEmailOwnerVideo?: (input: {
    recipientEmail: string;
    videoUrl: string;
    topicTitle: string;
    note: string;
  }) => Promise<void>;
  onDispatchManagerKit?: (input: {
    managerName: string;
    storeLocation: string;
    partnerCompany: string;
    shippingAddress: string;
    includeUsb: boolean;
  }) => Promise<void>;
}

const MAILING_FULFILLMENT_PARTNERS = [
  {
    name: 'Packhelp Custom Welcome Boxes',
    note: 'Branded navy/gold boxes to hold your Flash Drive & printed guides',
    url: 'https://www.packhelp.com/',
  },
  {
    name: 'ShipBob Box Kitting & Fulfillment',
    note: 'Nationwide third-party warehousing, assembly & manager kit shipping',
    url: 'https://www.shipbob.com/kitting-assembly/',
  },
  {
    name: 'Printful Custom Kits & Inserts',
    note: 'On-demand printed welcome inserts, apparel & store starter packs',
    url: 'https://www.printful.com/',
  },
  {
    name: 'Staples Custom USB & Store Kits',
    note: 'Bulk pre-loaded logo USB flash drives & laminated handbooks',
    url: 'https://www.staplesprint.com/',
  },
];

interface TutorialChapter {
  id: number;
  title: string;
  durationSec: number;
  badge: string;
  screenHeading: string;
  highlights: string[];
  narration: string;
}

const VIDEO_CHANNELS: Record<
  VideoChannelId,
  {
    label: string;
    subtitle: string;
    chapters: TutorialChapter[];
  }
> = {
  brochure: {
    label: 'Website Brochure Video (What It Is & Does)',
    subtitle: 'Public & Founder Overview · Brand Dedication, Customer Experience & Self-Running Storefront',
    chapters: [
      {
        id: 1,
        title: 'Who We Are: S.S. Whitmins & The Lynelle Dedication',
        durationSec: 18,
        badge: 'Brochure 01 · Brand Purpose',
        screenHeading: 'Heirloom Home Goods, Silk & Fine Living',
        highlights: [
          'Founded in tribute to an unforgettable grandmother’s warmth and care',
          'Showcases artisan candles, stoneware, velvet quilts, and leather keepsakes',
          'Operates 24 hours a day across phones, computers, and USB Launchers',
        ],
        narration:
          'Welcome to The Lynelle Collection by S.S. Whitmins Company. Born from family heritage, this living digital boutique curates heirloom home pieces, apothecary candles, textured linens, and timeless giftware with heartfelt warmth and everyday polish.',
      },
      {
        id: 2,
        title: 'Everything Guests Can Do on the Storefront',
        durationSec: 18,
        badge: 'Brochure 02 · Shopping & Layaway',
        screenHeading: 'Catalog, Gift Boxes, Boutique AI & 25% Layaway',
        highlights: [
          'Shop curated collections or take the 3-step Boutique Matchmaker for gift ideas',
          'Reserve luxury pieces with 25% interest-free Layaway across 2–6 installments',
          'Send Digital Gift Cards, RSVP to house events, and leave customer comments',
        ],
        narration:
          'Inside the website, visitors explore the Collection Catalog, craft curated gift boxes, book 25% interest-free layaway reservations, claim rewards memberships, enter seasonal giveaways, and post verified customer reviews for fellow shoppers.',
      },
      {
        id: 3,
        title: '24-Hour Lynelle Voice Concierge & Smart Merchandising',
        durationSec: 16,
        badge: 'Brochure 03 · 24/7 AI Concierge',
        screenHeading: 'Spoken Shopping Advice & Bilingual Help Anytime',
        highlights: [
          'Tap Ask Lynelle anytime to hear spoken gift & fabric care recommendations',
          'Supports quick English & Spanish spoken guidance for diverse guests',
          'Direct links bring guests straight to products, legal disclosures, or member accounts',
        ],
        narration:
          'Whenever a shopper needs help choosing a housewarming gift or verifying care instructions, the 24-hour Lynelle AI Voice Concierge answers out loud in seconds, keeping service attentive day and night even while the family rests.',
      },
      {
        id: 4,
        title: 'Built From the Ground Up for Owner, Staff & Youth Legacy',
        durationSec: 16,
        badge: 'Brochure 04 · Community & Operations',
        screenHeading: 'Complete Back-Office + School Programs + Grants',
        highlights: [
          'Employees manage fulfillment, restocking, schedules, leave requests & shift notes',
          'Owner controls payroll taxes, notifications, funding & Missouri legal filings',
          'Dedicated Missouri school & student programs invite youth entrepreneurs into the craft',
        ],
        narration:
          'Beyond retail shopping, the platform includes a complete business engine—giving employees structured shift workflows, equipping the founder with payroll, taxes, and grant portals, and opening doors for Missouri youth entrepreneurship partnerships.',
      },
    ],
  },
  owner: {
    label: 'Owner Master Video (Step-by-Step Operations)',
    subtitle: 'Complete Founder Walkthrough · First Step to Fill Catalog, Employees, Payroll, Taxes & Grants',
    chapters: [
      {
        id: 1,
        title: 'First Step: How to Fill Your Catalog & Set Up Your Store',
        durationSec: 20,
        badge: 'Owner 01 · Day-One Setup',
        screenHeading: 'Owner Studio -> Catalog, Editorial & Site Controls',
        highlights: [
          'Step 1: Open Owner Studio -> Add & Edit Products to add or customize items, photos & stock',
          'Step 2: Use Wholesale & AI Scout to import ready-to-sell luxury SKUs at 2.5x–3x margins',
          'Step 3: Check Missouri Legal & Licenses Hub -> apply for EIN, Sales Tax Form 2643 & DBA',
        ],
        narration:
          'Your very first step as Owner is filling your shelves and locking in legal foundations. Open Owner Studio to add flagship items manually or import curated wholesale pieces with AI Scout, then open Missouri Legal Hub to claim your Federal EIN and Missouri Sales Tax ID.',
      },
      {
        id: 2,
        title: 'Turn On Owner Notifications & Alert Settings',
        durationSec: 16,
        badge: 'Owner 02 · Alerts & Notifications',
        screenHeading: 'Owner Studio -> Notifications & Setup',
        highlights: [
          'Enable Browser Push Alerts so new orders, time-off requests & comments chime immediately',
          'Adjust your low-stock warning threshold (default 5 units) and send notices to all staff',
          'Respond to customer questions and moderate reviews with one click',
        ],
        narration:
          'Open Notifications and Setup in Owner Studio to activate browser alerts and customize what pings you. Every time a customer checks out, inventory dips low, an employee requests a sick day, or a guest posts a comment, you get an instant actionable alert.',
      },
      {
        id: 3,
        title: 'Hiring Employees, Calendar Work Schedules & Sick Days',
        durationSec: 20,
        badge: 'Owner 03 · Team & Scheduling',
        screenHeading: 'Team Pass Approvals -> Schedule, Leave & Payroll Tab',
        highlights: [
          'Approve signed-in workers in Team & Subscribers using Full Staff or Training Pass',
          'Assign weekly calendar shifts and hours inside Schedule, Leave & Payroll',
          'Approve or decline employee Sick Day / Day-Off requests—staff are notified automatically',
        ],
        narration:
          'When an employee signs into the Employee Portal with Google, approve them under Team and Subscribers. Then assign their weekly work calendar in Schedule, Leave and Payroll. When someone submits a sick day or personal day off, review and approve or reschedule in one tap.',
      },
      {
        id: 4,
        title: 'Running Employee Payroll, Withholdings & Missouri Taxes',
        durationSec: 20,
        badge: 'Owner 04 · Payroll & Taxes',
        screenHeading: 'Pay Stub Calculator -> Ledger Expense -> Form 941 / MO-941',
        highlights: [
          'Select employee, hours worked, hourly rate & withholding %—net pay calculates instantly',
          'Click Save Pay Stub to record payroll AND automatically post the expense to Business Books',
          'Export Payroll CSV + Business Books CSV for quarterly IRS 941, MO-941 & Missouri DOR filings',
        ],
        narration:
          'Before payday, open the Payroll Calculator, enter regular hours and hourly pay, verify federal and Missouri tax withholding percentages, and click Save Pay Stub. Employees see only their own private pay stubs while your Owner expense ledger stays balanced for tax season.',
      },
      {
        id: 5,
        title: 'Restocking Inventory, Loans, Grants & School Programs',
        durationSec: 18,
        badge: 'Owner 05 · Growth & Capital',
        screenHeading: 'Wholesale AI Scout + Missouri Loans/Grants + School Partnerships',
        highlights: [
          'Place wholesale purchase orders or empower trained employees to restock under-5 items',
          'Short on cash? Open Funding tab for MOBUCK$, SBA Microloans, Justine PETERSEN & Amber Grants',
          'Open Youth & School Programs tab to partner with Missouri DECA, FBLA & College SBDC Fellows',
        ],
        narration:
          'Whenever capital is tight or stock runs low, visit Missouri Funding for low-interest loans and non-repayable grants, or invite local Missouri DECA, FBLA, and university SBDC student teams into mentored projects to grow S.S. Whitmins Company together.',
      },
    ],
  },
  employee: {
    label: 'Employee Training Video (How to Work Here)',
    subtitle: 'Step-by-Step Staff Shift Playbook · Orders, Restocking, Sick Days, Schedule & Comments',
    chapters: [
      {
        id: 1,
        title: 'Clocking In, Checking Owner Alerts & Your Shift Schedule',
        durationSec: 16,
        badge: 'Staff 01 · Start of Shift',
        screenHeading: 'Footer -> Employee Portal -> Notifications & My Schedule',
        highlights: [
          'Sign in with your approved Google account on your phone, work PC, or USB Launcher',
          'Read unread Owner announcements in your top Employee Alerts banner',
          'Open "My Schedule, Time Off & Pay" to verify your upcoming shifts and hours',
        ],
        narration:
          'Welcome to the team at The Lynelle Collection. At the start of every shift, sign into the Employee Portal, read any pinned notices from the Owner, and check your assigned dates and hours under My Schedule, Time Off and Pay.',
      },
      {
        id: 2,
        title: 'Packing & Fulfilling Customer Orders Correctly',
        durationSec: 18,
        badge: 'Staff 02 · Order Fulfillment',
        screenHeading: 'Order Fulfillment Queue -> Inspect, Wrap & Advance Status',
        highlights: [
          'Review customer name, shipping address, and gift message carefully',
          'Inspect pottery, glass, candles, and fabrics before wrapping in navy tissue & gold ribbon',
          'Advance status step by step: Confirmed -> Preparing -> Shipped -> Completed',
        ],
        narration:
          'Inside Order Fulfillment, pack oldest confirmed orders first. Double check delicate glassware or candle jars, include the handwritten note card, seal your box cleanly, and click the status button so the customer sees accurate tracking updates.',
      },
      {
        id: 3,
        title: 'How to Restock Low Items & Order Wholesale Stock',
        durationSec: 20,
        badge: 'Staff 03 · Restock & Wholesale',
        screenHeading: 'Wholesale & Restock -> AI Scout -> Buy PO -> Mark Received',
        highlights: [
          'Check the Low-Stock Alert tray for anything at 5 units or fewer',
          'Use Quick +10 Restock for shelf counts OR click Buy Stock PO to reorder from vetted suppliers',
          'When cartons arrive, inspect every unit first, then click Mark Received to add live stock',
        ],
        narration:
          'Keep shelves ready by checking low-stock items every shift. Use Vetted Suppliers inside Wholesale and Restock to build a purchase order meeting minimum quantities, or ask AI Wholesale Scout to discover new seasonal hits. Never click Mark Received until boxes are unpacked and counted.',
      },
      {
        id: 4,
        title: 'Requesting Sick Days, Days Off & Viewing Pay Stubs',
        durationSec: 16,
        badge: 'Staff 04 · Leave & Pay',
        screenHeading: 'My Schedule, Time Off & Pay -> Submit Request -> Check Stubs',
        highlights: [
          'Feeling sick or need a day off? Submit a Sick Day or Personal Day-Off request early',
          'Your request sends an immediate notification to the Owner for shift coverage',
          'View your personal paid & pending pay stubs, hours, and withholdings anytime privately',
        ],
        narration:
          'If you wake up unwell or need an upcoming day off, open My Schedule, Time Off and Pay and submit a leave request right away so the Owner receives an instant alert to cover your shift. You can also download and review every one of your pay stubs there.',
      },
      {
        id: 5,
        title: 'Leaving Shift Comments & Using Help Options',
        durationSec: 15,
        badge: 'Staff 05 · Team Comments & Help',
        screenHeading: 'Team Comments Tab + Staff AI Helper',
        highlights: [
          'Post end-of-shift inventory or customer service notes in Team Comments',
          'Ask Staff AI Helper for exact packaging rules, restock math, or layaway answers',
          'Use the Help & Support desk below whenever you are unsure of the next step',
        ],
        narration:
          'Before ending your shift, leave a quick update inside Team Comments about low stock, damaged cartons, or customer questions so the Owner and next team member stay completely aligned.',
      },
    ],
  },
};

const FIRST_STEP_CATALOG_GUIDE = [
  {
    step: '01 · Fill Your First 5–10 Flagship Products',
    detail:
      'Open Owner Studio -> Add & Edit Products to edit prices/photos or add new boutique pieces. Or open Wholesale & Restock -> AI Wholesale Scout and click 1-Click Import.',
  },
  {
    step: '02 · Keep Shelves Stocked (2.5x–3x Margin)',
    detail:
      'Restock any SKU at 5 units or fewer before noon. Group items with vetted wholesalers (Atelier Verve, Ozark Linen) to qualify for free freight minimums.',
  },
  {
    step: '03 · Receive Cartons Before Marking Live',
    detail:
      'Always unbox and inspect glassware, stoneware, and candle tins first, then click "Mark Received" on the PO so the public catalog quantity updates immediately.',
  },
  {
    step: '04 · Set Alerts, Schedule Staff & Run Payroll',
    detail:
      'Enable push alerts in Notifications & Setup, assign weekly calendar shifts, approve sick/day-off requests, and log pay stubs straight into Business Books.',
  },
];

export function OperationsHandOffGuide({
  siteContent,
  initialChannel = 'owner',
  onOpenWholesalerTab,
  onNavigate,
  onOpenAssistant,
  onOpenOwnerTab,
  onOpenEmployeeTab,
  onEmailOwnerVideo,
  onDispatchManagerKit,
}: OperationsHandOffGuideProps) {
  const [channelId, setChannelId] = useState<VideoChannelId>(initialChannel);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [speakingChapter, setSpeakingChapter] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [kitDownloaded, setKitDownloaded] = useState(false);
  const [realVideoUrls, setRealVideoUrls] = useState<Partial<Record<VideoChannelId, string>>>({});
  const [buildingRealVideo, setBuildingRealVideo] = useState(false);
  const [realVideoError, setRealVideoError] = useState('');
  const [emailRecipient, setEmailRecipient] = useState('godsgreatness2021@gmail.com');
  const [emailSending, setEmailSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');
  const [managerName, setManagerName] = useState('');
  const [storeLocation, setStoreLocation] = useState('');
  const [partnerCompany, setPartnerCompany] = useState(MAILING_FULFILLMENT_PARTNERS[0].name);
  const [shippingAddress, setShippingAddress] = useState('');
  const [kitDispatchStatus, setKitDispatchStatus] = useState('');

  const narrationAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeChannel = VIDEO_CHANNELS[channelId];
  const currentChapter = activeChannel.chapters[chapterIdx] || activeChannel.chapters[0];

  const handleGenerateChannelAiVideo = async () => {
    setRealVideoError('');
    setBuildingRealVideo(true);
    const topicMap: Record<VideoChannelId, 'customer_brochure' | 'owner_guide' | 'employee_guide'> = {
      brochure: 'customer_brochure',
      owner: 'owner_guide',
      employee: 'employee_guide',
    };
    try {
      const resp = await fetch('/api/ai/generate-presenter-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicMap[channelId],
        }),
      });
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        setRealVideoError(data.error || 'Real-people AI video requires a paid Gemini key or active studio connection.');
        return;
      }
      setRealVideoUrls((prev) => ({ ...prev, [channelId]: data.url }));
    } catch (err) {
      setRealVideoError(err instanceof Error ? err.message : 'Unable to generate real-people AI video.');
    } finally {
      setBuildingRealVideo(false);
    }
  };

  useEffect(() => {
    setChannelId(initialChannel);
    setChapterIdx(0);
    setElapsedSec(0);
  }, [initialChannel]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentChapter.durationSec) {
          if (chapterIdx + 1 < activeChannel.chapters.length) {
            setChapterIdx((idx) => idx + 1);
            return 0;
          }
          setPlaying(false);
          return currentChapter.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, chapterIdx, currentChapter.durationSec, activeChannel.chapters.length]);

  useEffect(() => {
    return () => {
      if (narrationAudioRef.current) {
        narrationAudioRef.current.pause();
        narrationAudioRef.current = null;
      }
    };
  }, []);

  const stopNarrationAudio = () => {
    if (narrationAudioRef.current) {
      narrationAudioRef.current.pause();
      narrationAudioRef.current = null;
    }
    setSpeakingChapter(false);
  };

  const switchChannel = (next: VideoChannelId) => {
    stopNarrationAudio();
    setChannelId(next);
    setChapterIdx(0);
    setElapsedSec(0);
    setPlaying(false);
    setVoiceError('');
  };

  const handleSelectChapter = (idx: number) => {
    stopNarrationAudio();
    setChapterIdx(idx);
    setElapsedSec(0);
    setPlaying(true);
  };

  const handlePlayWithVoice = async () => {
    setVoiceError('');
    if (speakingChapter) {
      stopNarrationAudio();
      return;
    }
    setPlaying(true);
    setElapsedSec(0);
    setSpeakingChapter(true);
    try {
      const resp = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentChapter.narration,
          voiceName: siteContent.voiceModelName || 'Kore',
          voiceStyle:
            siteContent.voiceStylePrompt || 'Clear, warm luxury boutique operations trainer',
        }),
      });
      const data = (await resp.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!resp.ok || !data.audioBase64) {
        setVoiceError(data.error || 'Voice narration paused—captions remain active on screen.');
        setSpeakingChapter(false);
        return;
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audio.onended = () => setSpeakingChapter(false);
      narrationAudioRef.current = audio;
      await audio.play();
    } catch {
      setVoiceError('Could not stream voice audio—captions remain visible below.');
      setSpeakingChapter(false);
    }
  };

  const handleDownloadUsbKit = () => {
    const liveUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://ais-pre-ax3jh5kfmrbmnbqesyyklb-969499265563.us-east1.run.app';
    downloadFlashDriveKit({
      brandName: siteContent.brandName,
      liveAppUrl: liveUrl,
      storeEmail: siteContent.storeEmailAddress,
      shippingPolicySummary: siteContent.shippingPolicySummary,
      returnsPolicySummary: siteContent.returnsPolicySummary,
    });
    setKitDownloaded(true);
    window.setTimeout(() => setKitDownloaded(false), 4000);
  };

  const handleEmailOwnerCopy = async () => {
    setEmailStatus('');
    setRealVideoError('');
    setEmailSending(true);
    try {
      let clipUrl = realVideoUrls[channelId] || realVideoUrls.owner || '';
      if (!clipUrl) {
        const resp = await fetch('/api/ai/generate-presenter-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: 'owner_guide',
            customFocus:
              'Complete Owner All-About Your Business guide explaining every storefront tool, hiring, files, manager kits, and heritage.',
          }),
        });
        const data = (await resp.json()) as { url?: string; error?: string };
        if (resp.ok && data.url) {
          clipUrl = data.url;
          setRealVideoUrls((prev) => ({ ...prev, owner: data.url! }));
        }
      }
      const fullVideoLink = clipUrl
        ? `${typeof window !== 'undefined' ? window.location.origin : ''}${clipUrl}`
        : `${typeof window !== 'undefined' ? window.location.origin : ''}?view=greeting`;
      if (onEmailOwnerVideo) {
        await onEmailOwnerVideo({
          recipientEmail: emailRecipient.trim() || 'godsgreatness2021@gmail.com',
          videoUrl: fullVideoLink,
          topicTitle: 'Owner All-About Your Business (Real-People AI Video Copy)',
          note: `Channel: ${activeChannel.label} | Full overview video link: ${fullVideoLink}`,
        });
      }
      setEmailStatus(
        clipUrl
          ? `Copy logged for ${emailRecipient.trim()} with direct MP4 video link!`
          : `Saved Owner video brief to Store Inbox for ${emailRecipient.trim()} (generate the real-people MP4 anytime when a paid key is enabled).`
      );
    } catch (err) {
      setEmailStatus(err instanceof Error ? err.message : 'Unable to send copy.');
    } finally {
      setEmailSending(false);
    }
  };

  const handleSendManagerStartupKit = async () => {
    setKitDispatchStatus('');
    if (!managerName.trim() || !shippingAddress.trim()) {
      setKitDispatchStatus('Enter the new Store Manager name and mailing address first.');
      return;
    }
    if (onDispatchManagerKit) {
      await onDispatchManagerKit({
        managerName: managerName.trim(),
        storeLocation: storeLocation.trim() || 'New Store Opening',
        partnerCompany,
        shippingAddress: shippingAddress.trim(),
        includeUsb: true,
      });
    }
    handleDownloadUsbKit();
    setKitDispatchStatus(
      `Starter Kit dispatch logged via ${partnerCompany} for ${managerName.trim()} — Flash Drive Launcher downloaded for the box!`
    );
    setManagerName('');
    setStoreLocation('');
    setShippingAddress('');
  };

  const progressPct = Math.min(
    100,
    Math.round((elapsedSec / Math.max(1, currentChapter.durationSec)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* 3-Channel Video Hub: Brochure, Owner Guide & Employee Training */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm overflow-hidden">
        <div className="bg-[#080E17] text-[#F7F2E7] px-6 py-5 border-b border-[#C9A96E]/35 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                3-Channel AI-Narrated Video Academy & Website Brochure
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-medium mt-1">
                {activeChannel.label}
              </h2>
              <p className="text-xs text-[#CBD3DF] mt-1">{activeChannel.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={buildingRealVideo}
                onClick={() => void handleGenerateChannelAiVideo()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white text-[#080E17] rounded-sm hover:bg-[#DFC28B] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                {buildingRealVideo
                  ? 'Rendering Real-People MP4...'
                  : realVideoUrls[channelId]
                  ? 'Refresh Real-People AI Video'
                  : 'Watch Real-People AI Video'}
              </button>
              <button
                type="button"
                onClick={() => void handlePlayWithVoice()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                {speakingChapter ? 'Stop Voice Narration' : 'Play With AI Voiceover'}
              </button>
              <button
                type="button"
                onClick={handleDownloadUsbKit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#10233F] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Save Flash-Drive Kit
              </button>
            </div>
          </div>

          {/* Channel Switcher Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#1D304D]">
            {(
              [
                ['brochure', '1. Website Brochure Video'],
                ['owner', '2. Owner Operating Masterclass'],
                ['employee', '3. Employee Training Video'],
              ] as const
            ).map(([id, text]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchChannel(id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors cursor-pointer ${
                  channelId === id
                    ? 'bg-[#C9A96E] text-[#080E17] border-[#C9A96E]'
                    : 'bg-[#10233F] text-[#E5E9F0] border-[#294166] hover:border-[#C9A96E]'
                }`}
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Video Stage */}
          <div className="lg:col-span-8 bg-[#0C1729] text-[#F7F2E7] p-6 md:p-8 flex flex-col justify-between min-h-[340px] border-b lg:border-b-0 lg:border-r border-[#1E314D]">
            <div className="space-y-4">
              {realVideoUrls[channelId] && (
                <div className="bg-black border border-[#C9A96E]/55 rounded-sm overflow-hidden aspect-video">
                  <video
                    key={realVideoUrls[channelId]}
                    src={realVideoUrls[channelId]}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {realVideoError && (
                <p role="alert" className="text-xs text-[#F2A6A6]">
                  {realVideoError}
                </p>
              )}
              <div className="flex items-center justify-between gap-2 text-xs text-[#DFC28B]">
                <span className="font-mono uppercase tracking-wider">{currentChapter.badge}</span>
                <span className="font-mono tabular-nums text-[#CBD3DF]">
                  0:{String(elapsedSec).padStart(2, '0')} / 0:{String(currentChapter.durationSec).padStart(2, '0')}
                </span>
              </div>

              <div className="bg-[#11213A] border border-[#C9A96E]/35 rounded-sm p-5 md:p-6 space-y-4">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#DFC28B]">
                  {currentChapter.screenHeading}
                </p>
                <h3 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7]">
                  {currentChapter.title}
                </h3>
                <ul className="space-y-2.5 text-sm text-[#DCE3EE]">
                  {currentChapter.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[#DFC28B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#080E17] border border-[#243652] rounded-sm px-4 py-3">
                <p className="text-[11px] font-medium text-[#DFC28B] mb-1">
                  Video Narration Script
                </p>
                <p className="text-xs text-[#CBD3DF] leading-relaxed">{currentChapter.narration}</p>
              </div>
              {voiceError && (
                <p role="status" className="text-xs text-[#DFC28B]">
                  {voiceError}
                </p>
              )}

              {/* Email Copy of Owner All-About Business Video */}
              <div className="bg-[#080E17] border border-[#C9A96E]/45 rounded-sm p-4 space-y-2.5">
                <p className="text-xs font-semibold text-[#DFC28B] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  Email Me a Copy of the Owner &ldquo;All About Your Business&rdquo; Real-People AI Video
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                    aria-label="Owner email for video copy"
                    className="flex-1 bg-[#10233F] border border-[#294166] rounded-sm px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={emailSending}
                    onClick={() => void handleEmailOwnerCopy()}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    {emailSending ? 'Preparing Video Copy...' : 'Email Me Video Copy'}
                  </button>
                  <a
                    href={`mailto:${encodeURIComponent(emailRecipient)}?subject=${encodeURIComponent(`${siteContent.brandName} — Owner All-About Business Video Copy`)}&body=${encodeURIComponent(`Here is your Owner All-About Your Business Video & Portal Link:\n\nVideo / Portal Link: ${typeof window !== 'undefined' ? window.location.origin : ''}${realVideoUrls[channelId] || realVideoUrls.owner || '?view=greeting'}\n\nOpen this anytime from your inbox or Flash-Drive Kit.`)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] rounded-sm hover:bg-[#10233F]"
                  >
                    Open Email App
                  </a>
                </div>
                {emailStatus && (
                  <p role="status" className="text-[11px] text-[#DFC28B]">
                    {emailStatus}
                  </p>
                )}
              </div>
            </div>

            {/* Scrubber & Video Controls */}
            <div className="pt-5 space-y-3">
              <div
                aria-label="Chapter progress"
                className="w-full h-1.5 bg-[#1D304D] rounded-sm overflow-hidden"
              >
                <div
                  className="h-full bg-[#C9A96E] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous chapter"
                    onClick={() => handleSelectChapter(Math.max(0, chapterIdx - 1))}
                    disabled={chapterIdx === 0}
                    className="p-2 bg-[#132540] border border-[#294166] rounded-sm text-[#E5E9F0] disabled:opacity-40 cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (playing) {
                        stopNarrationAudio();
                        setPlaying(false);
                      } else {
                        setPlaying(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        Play Chapter
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next chapter"
                    onClick={() =>
                      handleSelectChapter(
                        Math.min(activeChannel.chapters.length - 1, chapterIdx + 1)
                      )
                    }
                    disabled={chapterIdx === activeChannel.chapters.length - 1}
                    className="p-2 bg-[#132540] border border-[#294166] rounded-sm text-[#E5E9F0] disabled:opacity-40 cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Restart chapter"
                    onClick={() => {
                      stopNarrationAudio();
                      setElapsedSec(0);
                      setPlaying(true);
                    }}
                    className="p-2 bg-[#132540] border border-[#294166] rounded-sm text-[#E5E9F0] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {onOpenWholesalerTab && (
                  <button
                    type="button"
                    onClick={onOpenWholesalerTab}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFC28B] border-b border-[#C9A96E]/60 pb-0.5 hover:text-white cursor-pointer"
                  >
                    <PackagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    Go to Wholesale & Restock →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Chapter Playlist */}
          <div className="lg:col-span-4 bg-[#F7F7F9] divide-y divide-[#D4D8E2]">
            {activeChannel.chapters.map((chap, idx) => {
              const active = idx === chapterIdx;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1 ${
                    active ? 'bg-[#10233F] text-[#F7F7F9]' : 'hover:bg-[#ECEEF2] text-[#0D1829]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider ${
                        active ? 'text-[#DFC28B]' : 'text-[#846427]'
                      }`}
                    >
                      {chap.badge}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums opacity-80">
                      0:{String(chap.durationSec).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-sm font-medium leading-snug">{chap.title}</p>
                </button>
              );
            })}

            {siteContent.greetingVideoUrl && (
              <div className="p-4 bg-white space-y-2">
                <p className="text-[11px] font-semibold text-[#846427]">
                  Founder&apos;s Recorded Welcome Clip
                </p>
                <video
                  src={siteContent.greetingVideoUrl}
                  controls
                  className="w-full rounded-sm border border-[#D4D8E2] max-h-40 bg-black"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* First Step to Fill Catalog & Keep Shelves Restocked + USB / Phone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#846427]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.1em]">
              First Steps to Fill Your Catalog, Restock & Train Staff
            </p>
          </div>
          <h3 className="font-display text-2xl font-medium text-[#0D1829]">
            Exactly Where to Start From Zero & Run Daily
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {FIRST_STEP_CATALOG_GUIDE.map((item) => (
              <div
                key={item.step}
                className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#10233F]">{item.step}</p>
                <p className="text-xs text-[#4A576B] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
              Manager Startup Kit, USB Drive &amp; Mailing Partners
            </p>
            <h3 className="font-display text-2xl font-medium text-[#F7F2E7]">
              Mail a Plug-In Box to Every New Store Manager
            </h3>
            <p className="text-xs text-[#CBD3DF] leading-relaxed">
              Open a new location effortlessly: load our Startup Flash-Drive Kit onto a USB drive, pack it with a welcome handbook via a kitting partner below, and mail it so your new Store Manager can open the box, plug in, and run everything immediately.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {MAILING_FULFILLMENT_PARTNERS.map((partner) => (
                <a
                  key={partner.name}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-[#10233F] border border-[#294166] hover:border-[#C9A96E] rounded-sm block transition-colors"
                >
                  <p className="text-[11px] font-semibold text-[#DFC28B] flex items-center justify-between gap-1">
                    <span>{partner.name}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </p>
                  <p className="text-[10px] text-[#CBD3DF] mt-0.5">{partner.note}</p>
                </a>
              ))}
            </div>

            {/* Dispatch New Manager Startup Box Form */}
            <div className="bg-[#10233F] border border-[#294166] rounded-sm p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-[#DFC28B]">
                Mail New Store Manager Starter Box &amp; Download USB File
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Manager Full Name"
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  className="bg-[#080E17] border border-[#294166] rounded-sm px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="New Store / City"
                  value={storeLocation}
                  onChange={(e) => setStoreLocation(e.target.value)}
                  className="bg-[#080E17] border border-[#294166] rounded-sm px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <select
                value={partnerCompany}
                onChange={(e) => setPartnerCompany(e.target.value)}
                className="w-full bg-[#080E17] border border-[#294166] rounded-sm px-2.5 py-1.5 text-xs text-white"
              >
                {MAILING_FULFILLMENT_PARTNERS.map((p) => (
                  <option key={p.name} value={p.name}>
                    Partner: {p.name}
                  </option>
                ))}
                <option value="UPS / FedEx Express Store Mailer">UPS / FedEx Express Store Mailer</option>
              </select>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Manager Mailing Address..."
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="flex-1 bg-[#080E17] border border-[#294166] rounded-sm px-2.5 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleSendManagerStartupKit()}
                  className="px-3 py-1.5 bg-[#DFC28B] text-[#080E17] font-bold rounded-sm hover:bg-white cursor-pointer whitespace-nowrap"
                >
                  Log Box + Download USB Kit
                </button>
              </div>
              {kitDispatchStatus && (
                <p role="status" className="text-[11px] text-[#DFC28B]">
                  {kitDispatchStatus}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {kitDownloaded && (
              <p role="status" className="text-xs text-[#DFC28B]">
                Downloaded SS-Whitmins-Flash-Drive-Launcher.html — copy it onto the Manager&apos;s USB thumb drive.
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadUsbKit}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Download Flash-Drive Launcher (.html)
              </button>
              <PWAInstallButton variant="banner" />
            </div>
          </div>
        </div>
      </div>

      {/* Help & Support Options for Owners and Employees */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
              <LifeBuoy className="w-4 h-4" aria-hidden="true" />
              Help & Support Options (Owner & Employees)
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829] mt-1">
              Get Instant Answers Whenever You Need Support
            </h3>
          </div>
          {onOpenAssistant && (
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer self-start"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Ask Live AI Support Now
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <PackagePlus className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                How to Fill Catalog or Restock Fast
              </p>
              <p className="text-[#4A576B] leading-relaxed">
                Need inventory or new products? Use AI Wholesale Scout to discover luxury goods and import them with one click, or click Quick Restock (+10) inside Wholesale.
              </p>
            </div>
            {(onOpenWholesalerTab || onOpenOwnerTab) && (
              <button
                type="button"
                onClick={() =>
                  onOpenWholesalerTab ? onOpenWholesalerTab() : onOpenOwnerTab?.('wholesaler')
                }
                className="self-start text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer"
              >
                Open Wholesale & AI Scout →
              </button>
            )}
          </div>

          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Payroll, Taxes, Sick Days & Schedules
              </p>
              <p className="text-[#4A576B] leading-relaxed">
                Manage work calendars, approve employee sick or day-off requests, calculate federal/Missouri withholdings, and generate pay stubs that post straight to your books.
              </p>
            </div>
            {(onOpenOwnerTab || onOpenEmployeeTab) && (
              <button
                type="button"
                onClick={() =>
                  onOpenOwnerTab
                    ? onOpenOwnerTab('schedule_payroll')
                    : onOpenEmployeeTab?.('schedule_pay')
                }
                className="self-start text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer"
              >
                Open Schedule & Payroll →
              </button>
            )}
          </div>

          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Low-Funding Loans, Grants & School Help
              </p>
              <p className="text-[#4A576B] leading-relaxed">
                Short on startup capital? Apply to MOBUCK$, SBA Microloans, or monthly grants, or partner with Missouri DECA, FBLA, and university SBDC student fellowships.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('legal')}
                className="self-start text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer"
              >
                Open Funding & School Hub →
              </button>
            )}
          </div>

          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Training New Employees & Comments
              </p>
              <p className="text-[#4A576B] leading-relaxed">
                Send new staff or high school trainees straight to Channel 3 above, assign their Training & SOP Pass, and stay connected via the live Employee Comment feed.
              </p>
            </div>
            {(onOpenOwnerTab || onOpenEmployeeTab) && (
              <button
                type="button"
                onClick={() =>
                  onOpenEmployeeTab
                    ? onOpenEmployeeTab('comments')
                    : onOpenOwnerTab?.('editorial')
                }
                className="self-start text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer"
              >
                Open Comments Desk →
              </button>
            )}
          </div>

          <div className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex flex-col justify-between gap-3 md:col-span-2">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                Direct Owner Desk Email & Free Missouri Business Mentoring
              </p>
              <p className="text-[#4A576B] leading-relaxed">
                Official Store Support Email:{' '}
                <span className="font-mono text-[#0D1829]">{siteContent.storeEmailAddress}</span> · Free 1-on-1 Missouri coaching via{' '}
                <strong>Missouri SBDC</strong> & <strong>SCORE Missouri (800-634-0245)</strong> for funding prep, sales tax filings, and wholesale contracts.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('lawyers')}
                className="self-start text-xs font-semibold text-[#10233F] border-b border-[#10233F] cursor-pointer"
              >
                Open Missouri Advisors & Legal Clinics →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
