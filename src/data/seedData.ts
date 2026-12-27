import type {
  BlogPost,
  CommunityEvent,
  KnowledgeNote,
  MembershipPlan,
  Product,
  RewardVoucher,
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_lynelle_collection_1798266588561.jpg';

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'candle-cedar',
    title: 'Cedar & Fig Stoneware Candle',
    subtitle: 'Hand-poured soy and beeswax blend · 65-hour burn',
    category: 'Home Fragrance',
    basePrice: 68,
    editionNote: 'Small Batch',
    image: '/src/assets/images/product_amber_candle_1798266586983.jpg',
    imageAlt: 'Deep forest-green matte stoneware candle beside a cedar sprig on travertine',
    description:
      'Poured in small runs into wheel-thrown stoneware that doubles as a keepsake vessel. Warm atlas cedar, crushed green fig leaf, and smoked vetiver settle into a calm evening burn.',
    materials: ['Organic soy-beeswax blend', 'Unbleached cotton wick', 'Matte stoneware vessel'],
    careNote: 'Trim wick to 1/4 inch before every lighting; burn 2–3 hours on the first session.',
    dimensions: '3.6 in diameter × 4.0 in height · 10.5 oz',
    variants: [
      { id: 'forest-cedar', name: 'Forest Glaze', swatchHex: '#1E3A2F', priceDelta: 0, stock: 18 },
      { id: 'oat-linen', name: 'Oat Matte', swatchHex: '#DDD7C8', priceDelta: 0, stock: 11 },
      { id: 'ember-bark', name: 'Smoked Bark', swatchHex: '#5D4533', priceDelta: 6, stock: 7 },
    ],
  },
  {
    id: 'linen-throw',
    title: 'Heirloom Belgian Linen Throw',
    subtitle: 'Heavyweight woven flax with hand-knotted fringe',
    category: 'Textiles',
    basePrice: 195,
    editionNote: 'Atelier Staple',
    image: '/src/assets/images/product_linen_throw_1798266587497.jpg',
    imageAlt: 'Folded oatmeal and muted sage heavyweight linen throw blanket with fringe',
    description:
      'Loomed from long-staple Belgian flax and garment-washed in soft rainwater for immediate drape. Designed to soften further across decades of reading chairs and guest beds.',
    materials: ['100% Belgian long-staple flax', 'Hand-knotted warp fringe', 'Low-impact botanical dyes'],
    careNote: 'Machine wash cold on gentle cycle; line dry in shade to preserve natural loft.',
    dimensions: '52 in × 72 in including fringe',
    variants: [
      { id: 'sage-stripe', name: 'Sage & Oatmeal', swatchHex: '#8E9B87', priceDelta: 0, stock: 9 },
      { id: 'natural-flax', name: 'Unbleached Flax', swatchHex: '#D9D0BE', priceDelta: 0, stock: 14 },
      { id: 'moss-check', name: 'Deep Moss', swatchHex: '#35493A', priceDelta: 15, stock: 5 },
    ],
  },
  {
    id: 'leather-tote',
    title: 'Saddle Leather Day Tote',
    subtitle: 'Vegetable-tanned full-grain hide with brass clasp',
    category: 'Leather Goods',
    basePrice: 340,
    editionNote: 'Layaway Favorite',
    image: '/src/assets/images/product_leather_tote_1798266590064.jpg',
    imageAlt: 'Structured cognac saddle leather tote bag with brushed antique brass turnlock',
    description:
      'Cut from single-tannery vegetable-tanned saddle hide and stitched by hand with waxed linen thread. Unlined interior with a suspended zip sleeve sized for notebooks or a 14-inch laptop.',
    materials: ['Full-grain vegetable-tanned leather', 'Solid brushed brass hardware', 'Waxed linen thread'],
    careNote: 'Condition twice yearly with neutral beeswax balm; store upright in its cotton dust bag.',
    dimensions: '15 in W × 11.5 in H × 5 in D · 9.5 in drop',
    variants: [
      { id: 'cognac', name: 'Cognac Saddle', swatchHex: '#8B542F', priceDelta: 0, stock: 6 },
      { id: 'espresso', name: 'Dark Espresso', swatchHex: '#3A2B22', priceDelta: 0, stock: 4 },
      { id: 'olive-hide', name: 'Field Olive', swatchHex: '#485240', priceDelta: 20, stock: 3 },
    ],
  },
  {
    id: 'tea-set',
    title: 'Speckled Stoneware Tea Service',
    subtitle: 'Wheel-thrown teapot and two handleless tasting cups',
    category: 'Tableware',
    basePrice: 148,
    editionNote: 'Kiln Release',
    image: '/src/assets/images/product_tea_set_1798266588367.jpg',
    imageAlt: 'Speckled ivory ceramic teapot and two matching teacups on walnut board',
    description:
      'Crafted from iron-rich stoneware clay with a satin mineral ivory glaze. Features an integrated ceramic strainer inside the spout and balanced thermal walls for loose-leaf oolong and herbal infusions.',
    materials: ['High-fire speckled stoneware', 'Lead-free mineral glaze', 'Hand-carved spout'],
    careNote: 'Dishwasher safe on gentle rack; hand wash recommended to protect the satin glaze.',
    dimensions: '24 oz teapot · two 6 oz tasting cups',
    variants: [
      { id: 'mineral-ivory', name: 'Mineral Ivory', swatchHex: '#E8E3D5', priceDelta: 0, stock: 12 },
      { id: 'stone-ash', name: 'Warm Ash', swatchHex: '#B6B0A3', priceDelta: 0, stock: 8 },
      { id: 'with-board', name: 'Ivory + Walnut Board', swatchHex: '#63462F', priceDelta: 38, stock: 5 },
    ],
  },
  {
    id: 'parfum-amber',
    title: 'Whitmins No. 04 Eau de Parfum',
    subtitle: 'Bergamot peel, sandalwood, and dry white amber',
    category: 'Apothecary',
    basePrice: 145,
    editionNote: 'Signature Scent',
    image: '/src/assets/images/product_parfum_bottle_1798266588977.jpg',
    imageAlt: 'Architectural clear glass perfume bottle with golden amber liquid and turned walnut cap',
    description:
      'Formulated at 22% oil concentration for quiet longevity. Opens crisp with cold-pressed Sicilian bergamot before resting into creamy sandalwood, iris root, and sunlit resin.',
    materials: ['22% botanical fragrance oil', 'Recyclable heavy flint glass', 'Turned American walnut cap'],
    careNote: 'Store away from direct midday sunlight; apply lightly to pulse points without rubbing.',
    dimensions: '50 ml or 100 ml atomizing flacon',
    variants: [
      { id: '50ml', name: '50 ml Flacon', swatchHex: '#C6923A', priceDelta: -45, stock: 22 },
      { id: '100ml', name: '100 ml Flacon', swatchHex: '#9E6E24', priceDelta: 0, stock: 14 },
      { id: 'discovery', name: '100 ml + Travel Spray', swatchHex: '#5C4422', priceDelta: 30, stock: 8 },
    ],
  },
  {
    id: 'evening-bundle',
    title: 'The Lynelle Housekeeping Set',
    subtitle: 'Curated vase, amber parfum, linen throw, and brass taper',
    category: 'Home Fragrance',
    basePrice: 410,
    editionNote: 'Save $48',
    image: HERO_IMAGE,
    imageAlt: 'Full curated Lynelle collection arranged on a honed travertine table in morning light',
    description:
      'Our complete housewarming curation bringing together signature scent, heirloom Belgian linen, sculpted ceramic form, and solid brass candlelight—wrapped in reusable ribboned cotton.',
    materials: ['Signature 50 ml parfum', 'Belgian linen throw', 'Hand-thrown ceramic & brass'],
    careNote: 'Eligible for 4-installment interest-free layaway with 25% deposit.',
    dimensions: '4-piece presentation box',
    variants: [
      { id: 'morning-linen', name: 'Morning Linen Edition', swatchHex: '#D8D2C5', priceDelta: 0, stock: 6 },
      { id: 'canopy-green', name: 'Canopy Edition', swatchHex: '#284034', priceDelta: 25, stock: 4 },
    ],
  },
  {
    id: 'cashmere-robe',
    title: 'Midnight Cashmere Lounge Robe',
    subtitle: '2-ply Mongolian cashmere & silk piping · Luxury Home Apparel',
    category: 'Luxury Apparel',
    basePrice: 365,
    editionNote: 'Boutique Apparel',
    image: '/src/assets/images/product_linen_throw_1798266587497.jpg',
    imageAlt: 'Folded luxury cashmere and natural woven home loungewear in serene tones',
    description:
      'Cut in an unhurried shawl-collar silhouette from Grade-A combed cashmere with champagne silk-satin piping and deep welt pockets. Arrives pressed in a navy S.S. Whitmins garment box.',
    materials: ['100% Grade-A Mongolian cashmere', 'Silk-satin contrast piping', 'Belted shawl collar'],
    careNote: 'Dry clean or cool hand wash flat with cashmere shampoo; optional monogramming at checkout.',
    dimensions: 'Unisex S/M & L/XL · 48 in full lounge length',
    variants: [
      { id: 'midnight-navy', name: 'Midnight Navy (S/M)', swatchHex: '#10233F', priceDelta: 0, stock: 8 },
      { id: 'champagne-oat', name: 'Champagne Oat (S/M)', swatchHex: '#DFC28B', priceDelta: 0, stock: 7 },
      { id: 'midnight-lxl', name: 'Midnight Navy (L/XL)', swatchHex: '#0A1628', priceDelta: 15, stock: 6 },
    ],
  },
  {
    id: 'sculpted-brass-decor',
    title: 'Honed Travertine & Brass Taper Duo',
    subtitle: 'Architectural tabletop candlesticks · Luxury Home Decor',
    category: 'Home Decor',
    basePrice: 138,
    editionNote: 'Decor Edition',
    image: HERO_IMAGE,
    imageAlt: 'Sculptural brass candlestick and stone vessel arrangement for luxury home decor',
    description:
      'Solid unlacquered brass stems weighted into honed Roman travertine plinths. Designed to anchor dining tables, mantels, and bedside vignettes with quiet architectural warmth.',
    materials: ['Honed Italian travertine stone', 'Solid brushed brass', 'Protective cork base'],
    careNote: 'Wipe stone with a dry cloth; polish brass lightly or let develop a rich antique patina.',
    dimensions: 'Pair: 7.5 in and 9.5 in height · Fits standard 7/8 in tapers',
    variants: [
      { id: 'brushed-gold', name: 'Brushed Champagne Brass', swatchHex: '#C9A96E', priceDelta: 0, stock: 10 },
      { id: 'bronze-stone', name: 'Burnished Bronze', swatchHex: '#63462F', priceDelta: 12, stock: 6 },
    ],
  },
  {
    id: 'lynelle-gift-hamper',
    title: 'The Lynelle Grand Gift Suite',
    subtitle: 'Ribboned navy keepsake box with handwritten note · Gift Shop',
    category: 'Gift Sets',
    basePrice: 285,
    editionNote: 'Gift Ready',
    image: '/src/assets/images/product_parfum_bottle_1798266588977.jpg',
    imageAlt: 'Luxury boutique gift set featuring golden amber parfum and artisan home treasures',
    description:
      'Our signature celebration box combining a 50 ml Whitmins No. 04 Eau de Parfum, Cedar & Fig Stoneware Candle, and heavyweight flax hand towel—finished with champagne satin ribbon and your personal calligraphy message.',
    materials: ['50 ml Eau de Parfum', '10.5 oz Stoneware Candle', 'Navy & Gold Presentation Box'],
    careNote: 'Includes complimentary signature gift wrapping and handwritten card message.',
    dimensions: '14 in × 11 in × 5 in keepsake presentation box',
    variants: [
      { id: 'anniversary', name: 'Anniversary Ribbon', swatchHex: '#C9A96E', priceDelta: 0, stock: 12 },
      { id: 'housewarming', name: 'Housewarming Ribbon', swatchHex: '#10233F', priceDelta: 0, stock: 10 },
    ],
  },
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'classic',
    name: 'Classic',
    monthlyPrice: 0,
    pointsMultiplier: 1,
    summary: 'Digital rewards card, birthday gift, and layaway access.',
    perks: [
      'Earn 10 points per $1 spent',
      'Digital S.S. Whitmins rewards card',
      'Free standard shipping on $175+',
      '1 entry in every seasonal giveaway',
    ],
  },
  {
    id: 'collector',
    name: 'Collector',
    monthlyPrice: 12,
    pointsMultiplier: 1.5,
    summary: 'Faster rewards, member previews, and workshop discounts.',
    perks: [
      'Earn 15 points per $1 spent (1.5×)',
      '48-hour early access to kiln releases',
      '15% off community workshops',
      '3 entries in every seasonal giveaway',
    ],
  },
  {
    id: 'patron',
    name: 'Patron',
    monthlyPrice: 29,
    pointsMultiplier: 2,
    summary: 'Double points, complimentary shipping, and private salons.',
    perks: [
      'Earn 20 points per $1 spent (2×)',
      'Complimentary shipping on every order',
      'Annual mini fragrance or candle gift',
      '5 entries in every seasonal giveaway',
    ],
  },
];

export const REWARD_VOUCHERS: RewardVoucher[] = [
  { id: 'voucher-10', label: '$10 House Credit', pointCost: 200, discountAmount: 10 },
  { id: 'voucher-25', label: '$25 Atelier Voucher', pointCost: 500, discountAmount: 25 },
  { id: 'voucher-60', label: '$60 Collector Credit', pointCost: 1100, discountAmount: 60 },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-caring-for-linen',
    authorId: 'staff-lynelle',
    authorName: 'S.S. Whitmins Editorial',
    title: 'How to Care for Heavyweight Belgian Flax So It Lasts Decades',
    category: 'Craft & Care',
    excerpt:
      'Why cool rainwater rinses, line-drying out of direct noon glare, and skipping synthetic softeners unlock linen’s finest drape.',
    body: `True Belgian flax arrives slightly crisp and rewards patience. Every wash releases trace pectin inside the hollow fiber, allowing the weave to settle into that unmistakable supple weight associated with heritage guest rooms.\n\nWe recommend washing in cool water with a spoonful of mild castile soap. Avoid optical brighteners and silicone fabric softeners, which coat the fibers and reduce breathability. Hang your throw across a clean wooden drying rack or line in dappled shade; if you prefer a relaxed finish, fold while slightly damp and press smooth with your palms.\n\nStored in breathable cotton rather than plastic bags, an heirloom throw comfortably passes from one household generation to the next.`,
    publishedAt: 'Dec 18, 2026',
    readTime: '4 min read',
  },
  {
    id: 'post-layaway-guide',
    authorId: 'staff-lynelle',
    authorName: 'Lynelle Whitmins',
    title: 'Collecting Slowly: Why We Brought Back Interest-Free Layaway',
    category: 'House Notes',
    excerpt:
      'Choosing fewer, better objects works best when payment feels unhurried. Here is how our 25% reservation plan works.',
    body: `Years ago, neighborhood department stores understood something modern retail forgot: saving steadily toward a piece you truly love deepens the pleasure of bringing it home.\n\nOur Layaway Program reserves your chosen piece immediately—including numbered stoneware and small-batch leather totes—with a 25% deposit. The remainder splits evenly across four interest-free installments. You can settle ahead of schedule at any time from your Account view, earn full rewards points upon completion, and ask our 24-hour concierge Lynelle whenever you want a quick schedule reminder.`,
    publishedAt: 'Dec 09, 2026',
    readTime: '3 min read',
  },
  {
    id: 'post-scent-layering',
    authorId: 'staff-lynelle',
    authorName: 'Claire Osei, Nose & Curator',
    title: 'Building a Quiet Evening Scent Profile for Winter Rooms',
    category: 'Fragrance',
    excerpt:
      'Balancing dry woods, green leaves, and unhurried burn times so fragrance frames a conversation instead of overpowering it.',
    body: `A room should never announce its perfume before the host offers a coat hook. When pairing Cedar & Fig stoneware candles with Whitmins No. 04 Eau de Parfum, anchor the space with dry woods first.\n\nLight the candle thirty minutes before guests arrive, trim the wick cleanly to a quarter inch, and extinguish before the wax pool reaches the very edge of the stoneware so the aroma stays bright and clean rather than smoky.`,
    publishedAt: 'Nov 27, 2026',
    readTime: '5 min read',
  },
];

export const SEED_EVENTS: CommunityEvent[] = [
  {
    id: 'evt-candle-workshop',
    authorId: 'staff-lynelle',
    title: 'Winter Botanical Candle Pouring Workshop',
    dateLabel: 'Jan 16, 2027',
    timeLabel: '2:00 PM – 4:00 PM',
    location: 'S.S. Whitmins Studio Room',
    category: 'Workshop',
    capacity: 18,
    description:
      'Blend cedar, bergamot, and dried sage oils with soy-beeswax into your own glazed stoneware vessel. All materials included.',
  },
  {
    id: 'evt-learning-circle',
    authorId: 'staff-lynelle',
    title: 'Community Learning Circle: Leather & Textile Mending',
    dateLabel: 'Jan 24, 2027',
    timeLabel: '6:00 PM – 7:30 PM',
    location: 'Virtual & Reading Room',
    category: 'Learning Circle',
    capacity: 40,
    description:
      'Bring a well-loved bag or linen napkin and learn saddle-stitch repairs, conditioning balms, and darning basics alongside our staff.',
  },
  {
    id: 'evt-spring-preview',
    authorId: 'staff-lynelle',
    title: 'Collector & Patron Spring Kiln Preview',
    dateLabel: 'Feb 07, 2027',
    timeLabel: '5:30 PM – 8:00 PM',
    location: 'Flagship Gallery',
    category: 'Member Preview',
    capacity: 30,
    description:
      'First look at upcoming stoneware tea sets and seasonal fragrance studies, with light herbal tea service and live Q&A.',
  },
  {
    id: 'evt-tea-salon',
    authorId: 'staff-lynelle',
    title: 'Afternoon Tea & Quiet Collecting Salon',
    dateLabel: 'Feb 20, 2027',
    timeLabel: '3:00 PM – 5:00 PM',
    location: 'Conservatory Parlor',
    category: 'Salon',
    capacity: 24,
    description:
      'An unhurried conversation on curating calm domestic spaces, featuring our stoneware makers and house curator.',
  },
];

export const SEED_KNOWLEDGE_NOTES: KnowledgeNote[] = [
  {
    id: 'kn-layaway-policy',
    ownerId: 'staff-lynelle',
    audience: 'both',
    topic: 'Layaway',
    title: '25% Deposit & 4-Installment Terms',
    content:
      'Any catalog item qualifies for interest-free layaway with 25% down and four equal installments. Full rewards points post when the final installment clears.',
    authorName: 'S.S. Whitmins Staff',
    approved: true,
  },
  {
    id: 'kn-care-leather',
    ownerId: 'staff-lynelle',
    audience: 'customer',
    topic: 'Leather Care',
    title: 'Conditioning Full-Grain Saddle Leather',
    content:
      'Wipe lightly with a dry cotton cloth, apply neutral beeswax balm every six months, and stuff the tote gently with tissue paper when storing.',
    authorName: 'Atelier Team',
    approved: true,
  },
  {
    id: 'kn-staff-greeting',
    ownerId: 'staff-lynelle',
    audience: 'employee',
    topic: 'Hospitality',
    title: 'Welcoming Guests to the Rewards Card',
    content:
      'Always invite first-time guests to activate their free Classic card for 250 welcome points and let them know opt-in deal alerts can be toggled off anytime.',
    authorName: 'Lynelle Whitmins',
    approved: true,
  },
  {
    id: 'kn-security-handling',
    ownerId: 'staff-lynelle',
    audience: 'employee',
    topic: 'Security',
    title: 'Protecting Member Accounts & Privacy',
    content:
      'Never ask customers for passwords. Direct members to Google-verified sign-in and keep all order, layaway, and newsletter records scoped to verified owners.',
    authorName: 'Operations Lead',
    approved: true,
  },
];

export const ACTIVE_GIVEAWAY = {
  id: 'giveaway-winter-2027',
  title: 'Winter Hearth Heirloom Bundle',
  prizeValue: 410,
  drawDate: 'February 28, 2027',
  image: HERO_IMAGE,
  description:
    'One verified member will receive the complete four-piece Lynelle Housekeeping Set—including our Belgian linen throw, signature parfum, stoneware vessel, and brass taper holder.',
};
