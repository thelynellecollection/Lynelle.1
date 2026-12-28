export interface MissouriFilingDoc {
  id: string;
  title: string;
  agency: string;
  category: 'Formation & DBA' | 'Tax & Resale Certificates' | 'Local & Renewal Licenses' | 'E-Commerce Compliance';
  frequency: string;
  estimatedFee: string;
  summary: string;
  applyUrl: string;
  reapplyHint: string;
}

export interface MissouriFundingSource {
  id: string;
  name: string;
  provider: string;
  fundingType: 'Loan' | 'Microloan' | 'Grant' | 'Advisory & Packaging';
  amountRange: string;
  eligibility: string;
  summary: string;
  applyUrl: string;
  reapplyCadence: string;
}

export interface MissouriLegalDirectory {
  id: string;
  name: string;
  organization: string;
  region: string;
  specialty: string;
  costType: 'Licensed Bar Directory' | 'Bar Referral Service' | 'Pro Bono / Law Clinic' | 'Free Mentoring';
  phone: string;
  websiteUrl: string;
  summary: string;
}

export const MISSOURI_FILINGS_AND_CERTIFICATES: MissouriFilingDoc[] = [
  {
    id: 'mo-llc-formation',
    title: 'Missouri LLC Articles of Organization (Form LLC-1)',
    agency: 'Missouri Secretary of State — Business Services',
    category: 'Formation & DBA',
    frequency: 'One-time filing (Missouri LLCs do not require an annual state report)',
    estimatedFee: '$50 online ($105 paper)',
    summary:
      'Establishes S.S. Whitmins Company LLC as a legal business entity in Missouri with personal liability separation and a designated Missouri Registered Agent.',
    applyUrl: 'https://bsd.sos.mo.gov/',
    reapplyHint: 'Use the SOS portal to file amendments, update your Registered Agent, or reinstate if administratively dissolved.',
  },
  {
    id: 'mo-dba-fictitious-name',
    title: 'Registration of Fictitious Name (DBA) — The Lynelle Collection',
    agency: 'Missouri Secretary of State',
    category: 'Formation & DBA',
    frequency: 'Renew every 5 years',
    estimatedFee: '$7 online',
    summary:
      'Legally authorizes S.S. Whitmins Company to operate and accept online payments under the storefront trade name "The Lynelle Collection" in Missouri.',
    applyUrl: 'https://bsd.sos.mo.gov/',
    reapplyHint: 'Reapply / file a 5-year Fictitious Name Renewal online before expiration to keep bank & Stripe merchant verification active.',
  },
  {
    id: 'mo-certificate-good-standing',
    title: 'Missouri Certificate of Good Standing',
    agency: 'Missouri Secretary of State',
    category: 'Formation & DBA',
    frequency: 'Request on demand for banks, lenders & wholesalers',
    estimatedFee: '$10 online',
    summary:
      'Official state certificate confirming your Missouri business is active and compliant—commonly required by wholesale luxury suppliers, business banks, and SBA/MOBUCK$ lenders.',
    applyUrl: 'https://bsd.sos.mo.gov/',
    reapplyHint: 'Order a fresh dated copy whenever applying for new funding, merchant accounts, or wholesale trade lines.',
  },
  {
    id: 'federal-ein',
    title: 'Federal Employer Identification Number (EIN)',
    agency: 'Internal Revenue Service (IRS)',
    category: 'Tax & Resale Certificates',
    frequency: 'One-time (Free)',
    estimatedFee: '$0 (Direct via IRS.gov)',
    summary:
      'Required federal tax ID to open a Missouri business checking account, activate Stripe live payouts, register for Missouri sales tax, and buy wholesale inventory.',
    applyUrl: 'https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online',
    reapplyHint: 'Keep your IRS CP 575 confirmation letter saved offline; reapply only if you change business entity structure.',
  },
  {
    id: 'mo-sales-tax-license',
    title: 'Missouri Retail Sales & Use Tax License (Form 2643)',
    agency: 'Missouri Department of Revenue (MyTax Missouri)',
    category: 'Tax & Resale Certificates',
    frequency: 'Ongoing filing (Monthly, Quarterly, or Annual)',
    estimatedFee: '$0 registration (cash bond may apply depending on estimated sales)',
    summary:
      'Authorizes online retail sales in Missouri and issues your 8-digit Missouri Tax ID Number so you can legally collect and remit state and local sales/vendor use tax.',
    applyUrl: 'https://mytax.mo.gov/',
    reapplyHint: 'Log into MyTax Missouri to update store addresses, renew accounts, or file quarterly/monthly Missouri sales tax returns.',
  },
  {
    id: 'mo-resale-certificate',
    title: 'Missouri Sales & Use Tax Exemption / Resale Certificate (Form 149)',
    agency: 'Missouri Department of Revenue',
    category: 'Tax & Resale Certificates',
    frequency: 'Provide to each wholesaler (refresh periodically)',
    estimatedFee: '$0',
    summary:
      'Allows S.S. Whitmins Company to purchase luxury home decor, apparel, and gift inventory tax-free from wholesalers for resale in The Lynelle Collection.',
    applyUrl: 'https://dor.mo.gov/forms/149.pdf',
    reapplyHint: 'Download Form 149, enter your 8-digit Missouri Tax ID, and submit signed copies to each wholesale supplier.',
  },
  {
    id: 'mo-no-tax-due',
    title: 'Missouri Certificate of No Tax Due',
    agency: 'Missouri Department of Revenue (MyTax Missouri)',
    category: 'Local & Renewal Licenses',
    frequency: 'Required every year for Missouri city/county license renewal (valid 90 days)',
    estimatedFee: '$0 online',
    summary:
      'Missouri statute (RSMo 144.083) requires retail businesses to present a Statement of No Tax Due before obtaining or renewing a local city or county business license.',
    applyUrl: 'https://mytax.mo.gov/',
    reapplyHint: 'Generate a fresh No Tax Due certificate through MyTax Missouri within 90 days before each annual municipal license renewal.',
  },
  {
    id: 'mo-local-merchant-license',
    title: 'Local Missouri City / County Business License & HB 1662 Home-Based Rule',
    agency: 'Missouri City Clerk / County Collector + OpenForBiz.mo.gov',
    category: 'Local & Renewal Licenses',
    frequency: 'Annual renewal (check your Missouri city/county clerk)',
    estimatedFee: 'Varies by municipality ($0 – $100/yr)',
    summary:
      'Online-only Missouri stores operated from home benefit from Missouri HB 1662 (no-impact home-based business protections), though many cities/counties still require a Merchant License with your Missouri Tax ID and No Tax Due certificate.',
    applyUrl: 'https://openforbiz.mo.gov/',
    reapplyHint: 'Verify your city/county renewal date each year and attach your current Missouri Statement of No Tax Due when reapplying.',
  },
];

export const MISSOURI_LEGAL_RULES_AND_GUIDELINES = [
  {
    id: 'mmpa',
    title: 'Missouri Merchandising Practices Act (RSMo Chapter 407)',
    detail:
      'Requires truthful product descriptions, transparent pricing, clear disclosure of layaway and refund terms before checkout, and honest promotional giveaways without hidden fees.',
  },
  {
    id: 'mo-sales-use-tax',
    title: 'Missouri Sales Tax & Economic Nexus (Wayfair Rule)',
    detail:
      'Missouri-based online retailers must hold a Missouri Retail Sales Tax License (Form 2643). Missouri also enforces a $100,000 annual gross receipts threshold for out-of-state remote vendor use tax.',
  },
  {
    id: 'ftc-online-rule',
    title: 'FTC Mail, Internet, or Telephone Order Rule & E-Gift Card Clarity',
    detail:
      'Orders must ship within the stated timeframe (or within 30 days if unstated); if delayed, notify the customer via your built-in Store Email with an option to cancel for a full refund.',
  },
  {
    id: 'pci-privacy',
    title: 'PCI-DSS Payment Security & Customer Data Protection',
    detail:
      'Card numbers and CVC codes are never stored in our database—payments are tokenized or routed through Stripe Hosted Checkout over HTTPS/TLS with rate limiting and strict access rules.',
  },
  {
    id: 'giveaway-no-purchase',
    title: 'Missouri Sweepstakes & Customer Giveaway Compliance',
    detail:
      'To remain a lawful promotional sweepstakes rather than an illegal lottery in Missouri, clearly publish Official Rules, eligibility, odds disclosure, and a free "No Purchase Necessary" mail-in/online entry option.',
  },
  {
    id: 'accessibility-records',
    title: 'Tax & Bookkeeping Record Retention (3–7 Years)',
    detail:
      'Keep sales receipts, wholesale resale certificates (Form 149), tax returns, and CSV ledger exports from Owner Business Studio for at least 3–7 years per Missouri DOR & IRS guidelines.',
  },
];

export const MISSOURI_FUNDING_SOURCES: MissouriFundingSource[] = [
  {
    id: 'mo-mobucks',
    name: 'Missouri Linked Deposit Program (MOBUCK$)',
    provider: 'Missouri State Treasurer',
    fundingType: 'Loan',
    amountRange: 'Low-interest small business loans via participating Missouri banks',
    eligibility: 'Missouri-based small businesses with fewer than 100 employees.',
    summary:
      'Partners with local Missouri lenders to offer reduced-interest working capital, inventory, and equipment loans—renewed in quarterly funding windows so you can apply or reapply.',
    applyUrl: 'https://treasurer.mo.gov/content/for-businesses/mobucks',
    reapplyCadence: 'Rolling / Quarterly lender allocation windows',
  },
  {
    id: 'sba-microloan',
    name: 'SBA Microloan & 7(a) Small Business Funding',
    provider: 'U.S. Small Business Administration (SBA)',
    fundingType: 'Microloan',
    amountRange: '$500 – $50,000 (Microloan) · up to $5M (7(a))',
    eligibility: 'U.S. for-profit small businesses including online retail boutiques & startups.',
    summary:
      'Ideal for luxury wholesale inventory purchases, packaging, and e-commerce marketing. SBA Lender Match connects Missouri founders with approved local intermediaries.',
    applyUrl: 'https://www.sba.gov/funding-programs/loans',
    reapplyCadence: 'Open year-round; reapply after strengthening credit or revenue history',
  },
  {
    id: 'justine-petersen',
    name: 'Justine PETERSEN Small Business Microloans',
    provider: 'Justine PETERSEN (Missouri CDFI · St. Louis & Statewide)',
    fundingType: 'Microloan',
    amountRange: '$500 – $50,000',
    eligibility: 'Missouri entrepreneurs, startups, and growing small businesses.',
    summary:
      'One of Missouri’s largest SBA microlenders—provides startup capital, inventory loans, and business credit-building coaching even if traditional banks say no.',
    applyUrl: 'https://www.justinepetersen.org/',
    reapplyCadence: 'Rolling applications; repeat loans available after on-time repayment',
  },
  {
    id: 'altcap-mo',
    name: 'AltCap Missouri Small Business Capital & Microgrants',
    provider: 'AltCap (Kansas City / Statewide Missouri CDFI)',
    fundingType: 'Microloan',
    amountRange: '$5,000 – $250,000 + periodic pitch grants',
    eligibility: 'Underserved, family-owned, and independent businesses across Missouri.',
    summary:
      'Community Development Financial Institution offering flexible small business financing, working capital for e-commerce inventory, and seasonal grant programs.',
    applyUrl: 'https://www.altcap.org/',
    reapplyCadence: 'Rolling loans · Seasonal grant windows',
  },
  {
    id: 'mo-sbdc',
    name: 'Missouri SBDC — Free Funding Prep & Grant Coaching',
    provider: 'University of Missouri Extension / Missouri SBDC',
    fundingType: 'Advisory & Packaging',
    amountRange: '100% Free confidential 1-on-1 consulting',
    eligibility: 'Any aspiring or active Missouri business owner.',
    summary:
      'Helps you assemble financial projections from your S.S. Whitmins books, review lender packages, and locate Missouri county-level small business grants.',
    applyUrl: 'https://sbdc.missouri.edu/',
    reapplyCadence: 'Ongoing free advisory sessions anytime',
  },
  {
    id: 'mo-wbc',
    name: 'Missouri Women’s Business Center (MoWBC)',
    provider: 'Central Missouri Community Action / SBA Partner',
    fundingType: 'Advisory & Packaging',
    amountRange: 'Free coaching + micro-funding & grant referrals',
    eligibility: 'Missouri entrepreneurs (focus on women-owned & family-led small businesses).',
    summary:
      'Offers funding readiness workshops, certification support (WBE/MBE), and direct guidance on applying and reapplying for Missouri retail & e-commerce capital.',
    applyUrl: 'https://mowbc.org/',
    reapplyCadence: 'Year-round training & cohort cycles',
  },
  {
    id: 'amber-grant',
    name: 'Amber Grant & Monthly Small Business Grants',
    provider: 'WomensNet & Grants.gov Federal Directory',
    fundingType: 'Grant',
    amountRange: '$10,000 monthly · $25,000 annual grant',
    eligibility: 'Small business owners with a clear brand story and dedication (like The Lynelle Collection).',
    summary:
      'Non-repayable grant programs that award monthly winners—founders can reapply each grant cycle with updated sales milestones and story details.',
    applyUrl: 'https://ambergrantsforwomen.com/',
    reapplyCadence: 'Monthly cycles (reapply anytime in future months)',
  },
  {
    id: 'mo-ded',
    name: 'Missouri Department of Economic Development (DED) Programs',
    provider: 'State of Missouri DED',
    fundingType: 'Grant',
    amountRange: 'State small business & regional growth programs',
    eligibility: 'Registered Missouri businesses in good standing.',
    summary:
      'Central Missouri state portal for small business capital access, regional economic incentives, and disaster/recovery assistance if your business ever needs emergency help.',
    applyUrl: 'https://ded.mo.gov/',
    reapplyCadence: 'Program-specific annual & emergency windows',
  },
];

export const MISSOURI_LAWYER_DIRECTORIES: MissouriLegalDirectory[] = [
  {
    id: 'mobar-search',
    name: 'The Missouri Bar — Official Lawyer Search',
    organization: 'The Missouri Bar',
    region: 'Statewide Missouri (Search by City, County, or ZIP)',
    specialty: 'Business Formation, LLCs, Contracts, E-Commerce, Trademarks & Tax Law',
    costType: 'Licensed Bar Directory',
    phone: '(573) 635-4128',
    websiteUrl: 'https://mobar.org/public/LawyerSearch.aspx',
    summary:
      'Official statewide directory of actively licensed Missouri attorneys. Filter by practice area and Missouri location to verify bar standing and contact a business attorney directly.',
  },
  {
    id: 'mobar-referral',
    name: 'Missouri Bar — Local Lawyer Referral Services',
    organization: 'BAMSL (St. Louis), KCMBA (Kansas City) & SMBA (Springfield)',
    region: 'St. Louis, Kansas City, Springfield & Surrounding Counties',
    specialty: 'Initial Reduced-Fee Consultations for Small Business Owners',
    costType: 'Bar Referral Service',
    phone: '(573) 635-4128',
    websiteUrl: 'https://mobar.org/site/content/For-the-Public/Lawyer_Referral_Services.aspx',
    summary:
      'Connects Missouri residents with vetted local bar association referral desks offering structured initial consultations for LLCs, vendor agreements, and retail compliance.',
  },
  {
    id: 'lsem-ced',
    name: 'Community Economic Development (CED) Small Business Program',
    organization: 'Legal Services of Eastern Missouri',
    region: 'Eastern Missouri / St. Louis Metro (21 Counties)',
    specialty: 'Free Transactional Legal Help for Qualifying Small Businesses',
    costType: 'Pro Bono / Law Clinic',
    phone: '(314) 534-4200',
    websiteUrl: 'https://lsem.org/',
    summary:
      'Provides free business formation, contract review, commercial licensing, and trademark guidance to income-eligible small business owners and neighborhood entrepreneurs.',
  },
  {
    id: 'umkc-clinic',
    name: 'Entrepreneurial Legal Services Clinic',
    organization: 'UMKC School of Law',
    region: 'Kansas City & Western Missouri',
    specialty: 'LLC Formation, Website Terms, Privacy Policies & Trademarks',
    costType: 'Pro Bono / Law Clinic',
    phone: '(816) 235-1644',
    websiteUrl: 'https://law.umkc.edu/clinics-and-experiential-learning/entrepreneurial-legal-services-clinic.html',
    summary:
      'Faculty-supervised law clinic assisting qualifying Missouri startups and online boutiques with entity registration, operating agreements, and intellectual property.',
  },
  {
    id: 'washu-clinic',
    name: 'Entrepreneurship & Intellectual Property Clinic',
    organization: 'Washington University School of Law',
    region: 'St. Louis & Statewide Missouri',
    specialty: 'Brand Trademarks, Copyrights, E-Commerce Terms & Corporate Law',
    costType: 'Pro Bono / Law Clinic',
    phone: '(314) 935-7238',
    websiteUrl: 'https://law.washu.edu/academics/clinical-education-program/entrepreneurship-intellectual-property-clinic/',
    summary:
      'Supports Missouri founders with protecting brand logos, crests, trade names (like The Lynelle Collection), supplier agreements, and online store policies.',
  },
  {
    id: 'score-missouri',
    name: 'SCORE Missouri Business & Compliance Mentors',
    organization: 'SCORE (SBA Resource Partner)',
    region: 'Statewide Missouri (Virtual & In-Person)',
    specialty: 'Free Business Licensing, Funding Strategy & Operations Mentorship',
    costType: 'Free Mentoring',
    phone: '(800) 634-0245',
    websiteUrl: 'https://www.score.org/',
    summary:
      'Matches you at zero cost with experienced retail and legal-compliance mentors to prepare your questions before meeting a Missouri attorney or lender.',
  },
];

export const SCHOOL_FOUNDATION_PROGRAMS = [
  {
    id: 'mo-deca',
    programName: 'Missouri DECA High School Retail & Marketing Partnership',
    organization: 'Missouri DECA (DESE Career & Technical Education)',
    studentLevel: 'High School (DECA / FBLA)' as const,
    region: 'Statewide Missouri High Schools & Career Centers',
    costToBusiness: '$0 to mentor or host projects · Optional paid internship',
    benefitSummary:
      'Partner with local high school marketing students on real packaging designs, seasonal merchandising, social outreach projects, or supervised part-time work-based learning.',
    actionSteps: [
      'Contact your nearest Missouri high school business/marketing teacher or district CTE coordinator.',
      'Offer a real S.S. Whitmins brand brief (e.g., holiday gift box styling or online boutique showcase).',
      'Enroll students who join paid roles into the Employee Portal with the Training & SOP Pass.',
    ],
    portalUrl: 'https://www.missourideca.org/',
  },
  {
    id: 'mo-fbla',
    programName: 'Missouri FBLA (Future Business Leaders of America)',
    organization: 'Missouri FBLA-PBL',
    studentLevel: 'High School (DECA / FBLA)' as const,
    region: 'Middle Schools, High Schools & Colleges across Missouri',
    costToBusiness: '$0 Guest Speaker / Project Judge · Scholarship Sponsor Optional',
    benefitSummary:
      'Mentor future entrepreneurs, judge regional student competitions, and build a community-rooted reputation for S.S. Whitmins Company while inspiring young founders.',
    actionSteps: [
      'Register as a Missouri FBLA local chapter community business advisor or virtual guest speaker.',
      'Share your founder story from "Our Life Story" to teach students resilience and family business ethics.',
      'Offer shadowing hours or youth holiday packing workshops under adult supervision.',
    ],
    portalUrl: 'https://missourifbla.org/',
  },
  {
    id: 'mo-cte-wbl',
    programName: 'Missouri CTE Work-Based Learning & Youth Apprenticeships',
    organization: 'Missouri Department of Elementary & Secondary Education (DESE)',
    studentLevel: 'State CTE Internship' as const,
    region: 'Statewide Missouri School Districts & Technical Centers',
    costToBusiness: 'State apprenticeship & workforce training grants may offset wages',
    benefitSummary:
      'Official state framework connecting Missouri small businesses with supervised Career & Technical Education high school juniors/seniors and technical college students.',
    actionSteps: [
      'Confirm Missouri workers compensation/minor labor guidelines (Missouri Youth Employment Law under age 16 work certificates).',
      'Assign each student to the "Training & SOP Pass" inside Owner Studio -> Team & Subscribers.',
      'Check Missouri Return Strong / Apprentice Missouri incentives for wage reimbursement grants.',
    ],
    portalUrl: 'https://dese.mo.gov/college-career-readiness/career-education',
  },
  {
    id: 'ja-missouri',
    programName: 'Junior Achievement Entrepreneurship & Student Store Program',
    organization: 'Junior Achievement of Greater St. Louis, Kansas City & Mid-Missouri',
    studentLevel: 'Youth Entrepreneurship' as const,
    region: 'St. Louis, Kansas City, Columbia & Statewide Virtual',
    costToBusiness: '$0 Volunteer Mentoring · Community Foundation Partnership',
    benefitSummary:
      'Guide high school teams as they launch mini-businesses (JA Company Program) or host a "Give Back to Youth" seasonal gift collection where a percentage of proceeds funds student startup kits.',
    actionSteps: [
      'Apply as a local Small Business Volunteer Mentor with your regional Missouri JA office.',
      'Use The Lynelle Collection USB Kit & Video Guide to demonstrate real e-commerce inventory and bookkeeping.',
      'Document every community workshop in Business Books & Owner Log for grant applications.',
    ],
    portalUrl: 'https://www.juniorachievement.org/',
  },
  {
    id: 'um-sbdc-students',
    programName: 'Missouri University Small Business Clinic & Student Fellows',
    organization: 'Missouri SBDC · MU / UMKC / Missouri State / WashU Business Programs',
    studentLevel: 'College & University' as const,
    region: 'Columbia, Kansas City, St. Louis, Springfield & Remote',
    costToBusiness: '$0 Free Student Consulting Cohort · Paid Internships Eligible for Work-Study',
    benefitSummary:
      'College business, finance, and marketing students work a full semester for free under faculty supervision on your business plan, wholesale margins, loan pitch deck, and grant writing.',
    actionSteps: [
      'Request an intake with your regional Missouri SBDC advisor and ask about University Student Consulting Teams.',
      'Export your Business Books CSV & Missouri Legal checklist status to give students clean baseline financials.',
      'Use their completed pitch deck when applying to MOBUCK$, AltCap, Justine PETERSEN, or Amber Grants.',
    ],
    portalUrl: 'https://sbdc.missouri.edu/',
  },
];

